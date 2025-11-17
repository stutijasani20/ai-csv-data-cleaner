import pandas as pd

def apply_actions(in_path, out_path, actions):
    df = pd.read_csv(in_path)
    for a in actions:
        t = a.get("type")
        col = a.get("column")
        if t == "impute" and col in df.columns:
            strat = a.get("params", {}).get("strategy", "mean")
            if strat == "mean":
                df[col] = df[col].fillna(df[col].mean())
            elif strat == "median":
                df[col] = df[col].fillna(df[col].median())
            else:
                df[col] = df[col].fillna(df[col].mode().iloc[0])
        elif t == "drop_column" and col in df.columns:
            df.drop(columns=[col], inplace=True)
        elif t == "dedupe":
            df.drop_duplicates(inplace=True)
        elif t == "normalize" and col in df.columns:
            # basic trim & lower for strings
            df[col] = df[col].astype(str).str.strip().str.lower()
        # other actions...
    df.to_csv(out_path, index=False)
