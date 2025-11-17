import pandas as pd
import numpy as np
from datetime import datetime

def analyze_csv(path, nrows_preview=50):
    df = pd.read_csv(path)
    
    # Basic checks
    missing = df.isnull().sum().to_dict()
    dtypes = df.dtypes.apply(lambda x: str(x)).to_dict()
    duplicates = int(df.duplicated().sum())
    
    # Numeric summary
    numeric_summary = df.describe(include='number').to_dict()
    
    # Sample values for each column
    samples = {col: df[col].dropna().unique()[:5].tolist() for col in df.columns}
    
    # Null ratio
    null_ratio = (df.isnull().sum() / len(df)).to_dict()
    
    # ========== NEW: Detailed Issue Detection ==========
    issues = detect_data_issues(df)
    
    return {
        "rows": len(df),
        "columns": df.columns.tolist(),
        "dtypes": dtypes,
        "missing": missing,
        "null_ratio": null_ratio,
        "duplicates": duplicates,
        "numeric_summary": numeric_summary,
        "samples": samples,
        "preview": df.head(nrows_preview).to_dict(orient="records"),
        "issues": issues  # NEW: Detailed issues with specific records
    }


def detect_data_issues(df, max_examples=5):
    """
    Detect specific data quality issues and return examples of problematic records.
    
    Args:
        df: pandas DataFrame
        max_examples: Maximum number of example records to return per issue
    
    Returns:
        Dictionary containing categorized issues with specific record examples
    """
    issues = {
        "missing_values": [],
        "duplicates": [],
        "format_inconsistencies": [],
        "potential_outliers": [],
        "invalid_formats": [],
        "whitespace_issues": [],
    }
    
    # 1. Missing Values - Show which rows have missing data
    for col in df.columns:
        null_rows = df[df[col].isnull()]
        if len(null_rows) > 0:
            null_indices = null_rows.index.tolist()[:max_examples]
            issues["missing_values"].append({
                "column": col,
                "count": int(df[col].isnull().sum()),
                "percentage": round((df[col].isnull().sum() / len(df)) * 100, 2),
                "example_row_indices": null_indices,
                "example_rows": null_rows.head(max_examples).to_dict(orient="records")
            })
    
    # 2. Duplicate Rows - Show actual duplicate records
    if df.duplicated().sum() > 0:
        dup_rows = df[df.duplicated(keep=False)].sort_values(by=df.columns.tolist())
        dup_indices = df[df.duplicated()].index.tolist()[:max_examples]
        issues["duplicates"].append({
            "count": int(df.duplicated().sum()),
            "example_row_indices": dup_indices,
            "example_rows": df.loc[dup_indices].to_dict(orient="records")
        })
    
    # 3. Format Inconsistencies - Check for mixed formats in text columns
    for col in df.select_dtypes(include=['object']).columns:
        if df[col].isnull().all():
            continue
            
        # Check for email format inconsistencies
        if 'email' in col.lower():
            invalid_emails = df[~df[col].str.contains(r'^[\w\.-]+@[\w\.-]+\.\w+$', na=False, regex=True)]
            if len(invalid_emails) > 0:
                issues["invalid_formats"].append({
                    "column": col,
                    "issue_type": "invalid_email",
                    "count": len(invalid_emails),
                    "example_row_indices": invalid_emails.index.tolist()[:max_examples],
                    "example_values": invalid_emails[col].head(max_examples).tolist()
                })
        
        # Check for phone number format inconsistencies
        if 'phone' in col.lower():
            # Get unique formats
            formats = df[col].dropna().apply(lambda x: ''.join(['X' if c.isdigit() else c for c in str(x)])).unique()
            if len(formats) > 3:  # More than 3 different formats
                issues["format_inconsistencies"].append({
                    "column": col,
                    "issue_type": "inconsistent_phone_format",
                    "format_count": len(formats),
                    "example_formats": formats[:max_examples].tolist(),
                    "example_values": df[col].dropna().head(max_examples).tolist()
                })
        
        # Check for date-like columns stored as strings
        if any(keyword in col.lower() for keyword in ['date', 'time', 'created', 'updated']):
            if df[col].dtype == 'object':
                issues["format_inconsistencies"].append({
                    "column": col,
                    "issue_type": "date_as_string",
                    "count": len(df[col].dropna()),
                    "example_values": df[col].dropna().head(max_examples).tolist()
                })
        
        # Check for leading/trailing whitespace
        has_whitespace = df[col].dropna().apply(lambda x: str(x) != str(x).strip())
        if has_whitespace.sum() > 0:
            whitespace_rows = df[has_whitespace]
            issues["whitespace_issues"].append({
                "column": col,
                "count": int(has_whitespace.sum()),
                "example_row_indices": whitespace_rows.index.tolist()[:max_examples],
                "example_values": whitespace_rows[col].head(max_examples).tolist()
            })
    
    # 4. Potential Outliers in Numeric Columns
    for col in df.select_dtypes(include=['number']).columns:
        if df[col].isnull().all():
            continue
            
        Q1 = df[col].quantile(0.25)
        Q3 = df[col].quantile(0.75)
        IQR = Q3 - Q1
        lower_bound = Q1 - 3 * IQR
        upper_bound = Q3 + 3 * IQR
        
        outliers = df[(df[col] < lower_bound) | (df[col] > upper_bound)]
        if len(outliers) > 0:
            issues["potential_outliers"].append({
                "column": col,
                "count": len(outliers),
                "lower_bound": float(lower_bound),
                "upper_bound": float(upper_bound),
                "example_row_indices": outliers.index.tolist()[:max_examples],
                "example_values": outliers[col].head(max_examples).tolist(),
                "example_rows": outliers.head(max_examples).to_dict(orient="records")
            })
    
    # Remove empty issue categories
    issues = {k: v for k, v in issues.items() if v}
    
    return issues