import os
import json
import pandas as pd
from groq import Groq
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Initialize Groq client with API key from environment
GROQ_API_KEY = os.getenv("GROQ_API_KEY")
if not GROQ_API_KEY:
    raise ValueError("GROQ_API_KEY environment variable is not set. Please add it to your .env file.")

groq_client = Groq(api_key=GROQ_API_KEY)

# -----------------------------------------------------------------
# 1️⃣  Enhanced LLM Prompt Template
# -----------------------------------------------------------------
LLM_PROMPT_TEMPLATE = """
You are an expert data cleaning assistant with deep knowledge of data quality, preprocessing, and ETL best practices.

Analyze the dataset summary below and provide comprehensive, actionable cleaning recommendations.

**Your Task:**
1. Identify data quality issues (missing values, duplicates, inconsistent formats, anomalies)
2. Reference SPECIFIC problematic records and row indices when explaining issues
3. Suggest specific cleaning actions with clear reasoning based on actual data examples
4. Prioritize suggestions by impact (critical issues first)
5. Provide concrete parameters for each action

**Available Action Types:**
- **convert**: Change data type or format (e.g., string to datetime, normalize case)
- **normalize**: Standardize format (e.g., phone numbers, emails, addresses)
- **impute**: Fill missing values (mean, median, mode, forward-fill, etc.)
- **drop**: Remove columns or rows (duplicates, irrelevant columns, outliers)
- **flag**: Mark suspicious data for review (outliers, invalid formats, duplicates)
- **dedupe**: Remove duplicate records
- **validate**: Check data against rules (email format, phone format, date ranges)
- **transform**: Apply transformations (trim whitespace, extract substrings, etc.)

**Output Format:**
Return ONLY a valid JSON array. Each object must have:
{{
  "type": "action_type",
  "column": "column_name",
  "reason": "Clear explanation referencing specific row indices and examples from the detected issues",
  "priority": "critical|high|medium|low",
  "affected_rows": [list of row indices if applicable],
  "params": {{
    // Action-specific parameters
  }}
}}

**Guidelines:**
- Reference specific row indices from the "issues" section when explaining problems
- Mention actual example values to make suggestions concrete
- Explain the business impact of each issue
- Suggest the most appropriate method for each problem
- Consider data relationships and dependencies
- Order suggestions by priority (critical first)

**Dataset Summary:**
```json
{summary}
```

**Detected Issues with Specific Examples:**
```json
{issues}
```

**Important:** 
- Use the "issues" section to provide specific, data-driven recommendations
- Reference actual row indices and example values in your reasoning
- Return ONLY the JSON array, no markdown formatting, no explanations outside the JSON.
"""

# -----------------------------------------------------------------
# 2️⃣  Model Configuration
# -----------------------------------------------------------------
AVAILABLE_MODELS = {
    "llama-3.3-70b": "llama-3.3-70b-versatile",      # Best for complex reasoning
    "llama-3.1-70b": "llama-3.1-70b-versatile",      # Good balance
    "mixtral-8x7b": "mixtral-8x7b-32768",            # Fast and efficient
    "llama-3.1-8b": "llama-3.1-8b-instant",          # Fastest
}

DEFAULT_MODEL = "llama-3.3-70b"

# -----------------------------------------------------------------
# 3️⃣  Enhanced Function to get AI-based cleaning suggestions
# -----------------------------------------------------------------
async def suggest_cleaning(summary: dict, model_name: str = None):
    """
    Uses Groq LLM to analyze dataset summary and return cleaning suggestions.
    
    Args:
        summary: Dataset summary dictionary
        model_name: Model to use (default: llama-3.3-70b)
    
    Returns:
        Dictionary with analysis results
    """
    try:
        # Select model
        selected_model = AVAILABLE_MODELS.get(model_name or DEFAULT_MODEL, AVAILABLE_MODELS[DEFAULT_MODEL])
        
        # Format the dataset summary and issues for the prompt
        formatted_summary = json.dumps(summary, indent=2)
        formatted_issues = json.dumps(summary.get("issues", {}), indent=2)
        prompt = LLM_PROMPT_TEMPLATE.format(summary=formatted_summary, issues=formatted_issues)

        print(f"🤖 Using model: {selected_model}")
        
        # Send request to Groq with optimized parameters
        completion = groq_client.chat.completions.create(
            model=selected_model,
            messages=[
                {
                    "role": "system",
                    "content": "You are a data cleaning expert. Always respond with valid JSON arrays only."
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            temperature=0.2,  # Lower temperature for more consistent output
            max_tokens=4000,
            top_p=0.9,
        )

        response_text = completion.choices[0].message.content.strip()
        print(f"📝 Raw response length: {len(response_text)} chars")

        # Try to parse as JSON
        try:
            # Remove markdown code blocks if present
            cleaned_text = response_text
            if "```" in response_text:
                # Extract content between code blocks
                import re
                json_match = re.search(r'```(?:json)?\s*\n?(.*?)\n?```', response_text, re.DOTALL)
                if json_match:
                    cleaned_text = json_match.group(1).strip()
                else:
                    # Try to remove all code block markers
                    cleaned_text = response_text.replace("```json", "").replace("```", "").strip()
            
            response_json = json.loads(cleaned_text)
            
            # Validate that it's a list
            if not isinstance(response_json, list):
                print("⚠️ Response is not a list, wrapping it")
                response_json = [response_json] if response_json else []
            
            # Validate each suggestion has required fields
            validated_suggestions = []
            for idx, suggestion in enumerate(response_json):
                if isinstance(suggestion, dict) and "type" in suggestion and "reason" in suggestion:
                    # Add default priority if missing
                    if "priority" not in suggestion:
                        suggestion["priority"] = "medium"
                    validated_suggestions.append(suggestion)
                else:
                    print(f"⚠️ Skipping invalid suggestion at index {idx}: {suggestion}")
            
            print(f"✅ Successfully parsed {len(validated_suggestions)} suggestions")
            return {"analysis": validated_suggestions}
                
        except json.JSONDecodeError as e:
            print(f"❌ JSON parsing failed: {e}")
            print(f"Response preview: {response_text[:500]}...")
            
            # Try fallback suggestions
            fallback = fallback_suggestions(summary)
            return {"analysis": fallback}

    except Exception as e:
        print(f"❌ Groq API failed: {str(e)}")
        return {"analysis": fallback_suggestions(summary)}

# -----------------------------------------------------------------
# 4️⃣  Enhanced Fallback logic (when AI fails)
# -----------------------------------------------------------------
def fallback_suggestions(summary: dict):
    """
    Enhanced rule-based fallback when AI is unavailable.
    """
    suggestions = []
    missing_data = summary.get("missing", {})
    dtypes = summary.get("dtypes", {})
    columns = summary.get("columns", [])
    
    # Check for missing values
    for col, miss in missing_data.items():
        if miss > 0:
            dtype = dtypes.get(col, "")
            if "int" in dtype or "float" in dtype:
                suggestions.append({
                    "type": "impute",
                    "column": col,
                    "reason": f"Found {miss} missing values in numeric column. Imputing with mean will preserve statistical properties.",
                    "priority": "high",
                    "params": {"strategy": "mean"}
                })
            else:
                suggestions.append({
                    "type": "impute",
                    "column": col,
                    "reason": f"Found {miss} missing values in categorical column. Using mode (most frequent value) for imputation.",
                    "priority": "high",
                    "params": {"strategy": "mode"}
                })

    # Check for duplicates
    if summary.get("duplicates", 0) > 0:
        suggestions.append({
            "type": "dedupe",
            "column": None,
            "reason": f"Found {summary['duplicates']} duplicate rows. Removing duplicates will improve data quality and reduce storage.",
            "priority": "critical",
            "params": {"keep": "first"}
        })
    
    # Check for potential date columns
    for col in columns:
        if any(keyword in col.lower() for keyword in ["date", "time", "timestamp", "created", "updated"]):
            if dtypes.get(col) == "object":
                suggestions.append({
                    "type": "convert",
                    "column": col,
                    "reason": f"Column '{col}' appears to be a date but is stored as text. Converting to datetime will enable time-based analysis.",
                    "priority": "medium",
                    "params": {"target_type": "datetime", "format": "infer"}
                })
    
    # Check for potential phone/email columns
    for col in columns:
        if "phone" in col.lower():
            suggestions.append({
                "type": "normalize",
                "column": col,
                "reason": f"Phone numbers in '{col}' have inconsistent formats. Normalizing will improve data consistency.",
                "priority": "medium",
                "params": {"format": "E.164", "pattern": "+1-XXX-XXX-XXXX"}
            })
        elif "email" in col.lower():
            suggestions.append({
                "type": "validate",
                "column": col,
                "reason": f"Email addresses in '{col}' should be validated for proper format.",
                "priority": "low",
                "params": {"pattern": "email", "action": "flag_invalid"}
            })

    return suggestions