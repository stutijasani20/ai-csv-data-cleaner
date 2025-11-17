from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from server.utils.data_analyser import analyze_csv
from server.utils.ai_suggestions import suggest_cleaning
from server.utils.cleaner import apply_actions
import os
import uuid
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

app = FastAPI()

# Get CORS origins from environment variable
origins_str = os.getenv(
    "ALLOWED_ORIGINS",
    "http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000,http://127.0.0.1:3000"
)
origins = [origin.strip() for origin in origins_str.split(",")]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Get upload directory from environment variable
UPLOAD_DIR = os.getenv("UPLOAD_DIR", "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

# Get default model from environment variable
DEFAULT_MODEL = os.getenv("DEFAULT_MODEL", "llama-3.3-70b")

@app.post("/analyze/")
async def analyze(file: UploadFile = File(...), model: str = None):
    """
    Analyze CSV file and get AI cleaning suggestions.
    
    Args:
        file: CSV file to analyze
        model: AI model to use (llama-3.3-70b, llama-3.1-70b, mixtral-8x7b, llama-3.1-8b)
    """
    # Use default model if none specified
    if model is None:
        model = DEFAULT_MODEL
        
    if not file.filename.endswith(".csv"):
        raise HTTPException(status_code=400, detail="CSV only")
    file_id = str(uuid.uuid4())
    path = os.path.join(UPLOAD_DIR, f"{file_id}.csv")
    with open(path, "wb") as f:
        f.write(await file.read())
    summary = analyze_csv(path)
    suggestions = await suggest_cleaning(summary, model_name=model)
    return {"file_id": file_id, "summary": summary, "suggestions": suggestions}

@app.get("/models/")
async def get_models():
    """Get available AI models for suggestions."""
    from server.utils.ai_suggestions import AVAILABLE_MODELS
    return {
        "models": [
            {
                "id": key,
                "name": value,
                "description": get_model_description(key)
            }
            for key, value in AVAILABLE_MODELS.items()
        ],
        "default": DEFAULT_MODEL
    }

def get_model_description(model_id: str) -> str:
    descriptions = {
        "llama-3.3-70b": "Best for complex reasoning and detailed analysis (recommended)",
        "llama-3.1-70b": "Good balance of speed and quality",
        "mixtral-8x7b": "Fast and efficient for quick analysis",
        "llama-3.1-8b": "Fastest option for simple datasets"
    }
    return descriptions.get(model_id, "")

@app.post("/apply/")
async def apply(file_id: str, actions: dict):
    path = os.path.join(UPLOAD_DIR, f"{file_id}.csv")
    out_path = os.path.join(UPLOAD_DIR, f"{file_id}.cleaned.csv")
    apply_actions(path, out_path, actions)
    return {"cleaned_file": out_path}
