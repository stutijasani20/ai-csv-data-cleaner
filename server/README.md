# Server - AI Data Cleaning API

FastAPI backend for the AI-powered CSV data cleaning application.

## 📁 Structure

```
server/
├── app.py                    # Main FastAPI application
├── utils/
│   ├── ai_suggestions.py    # AI-powered suggestion engine using Groq
│   ├── data_analyser.py     # CSV analysis and issue detection
│   └── cleaner.py           # Data cleaning operations
├── requirements.txt         # Python dependencies
├── .env.example            # Environment variables template
└── uploads/                # Temporary file storage (auto-created)
```

## 🔧 Setup

### 1. Create Virtual Environment

```bash
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

### 2. Install Dependencies

```bash
pip install -r requirements.txt
```

### 3. Configure Environment

The `.env` file is already created. Edit it and add your Groq API key:
```bash
nano .env  # or use your preferred editor
```

Update the following:
```env
GROQ_API_KEY=your_actual_groq_api_key_here
```

All environment variables are automatically loaded and used by the application:
- `GROQ_API_KEY` - Required for AI suggestions
- `HOST` - Server host (default: 0.0.0.0)
- `PORT` - Server port (default: 8000)
- `ALLOWED_ORIGINS` - CORS allowed origins (comma-separated)
- `UPLOAD_DIR` - Directory for uploaded files (default: uploads)
- `DEFAULT_MODEL` - Default AI model (default: llama-3.3-70b)

## 🚀 Running the Server

### Using Startup Script (Recommended)

**Linux/Mac:**
```bash
./start.sh
```

**Windows:**
```bash
start.bat
```

The script automatically loads environment variables from `.env` and starts the server.

### Manual Start

**Development Mode (with auto-reload):**
```bash
uvicorn app:app --reload --host 0.0.0.0 --port 8000
```

**Production Mode:**
```bash
uvicorn app:app --host 0.0.0.0 --port 8000 --workers 4
```

**Note:** When starting manually, ensure your virtual environment is activated and environment variables are set.

## 📡 API Documentation

Once the server is running, visit:
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

## 🔑 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `GROQ_API_KEY` | Your Groq API key (required) | - |
| `HOST` | Server host | 0.0.0.0 |
| `PORT` | Server port | 8000 |
| `ALLOWED_ORIGINS` | CORS allowed origins | localhost:5173,... |
| `UPLOAD_DIR` | Upload directory path | uploads |
| `DEFAULT_MODEL` | Default AI model | llama-3.3-70b |

## 🧩 Modules

### `app.py`
Main FastAPI application with endpoints:
- `POST /analyze/` - Analyze CSV and get suggestions
- `GET /models/` - Get available AI models
- `POST /apply/` - Apply cleaning actions

### `utils/ai_suggestions.py`
AI-powered suggestion engine:
- Integrates with Groq API
- Supports multiple LLM models
- Generates context-aware cleaning recommendations

### `utils/data_analyser.py`
Data analysis utilities:
- CSV parsing and validation
- Statistical analysis
- Issue detection (missing values, duplicates, anomalies)
- Sample data extraction

### `utils/cleaner.py`
Data cleaning operations:
- Imputation strategies (mean, median, mode)
- Duplicate removal
- Column dropping
- Data normalization

## 🤖 Supported AI Models

- **llama-3.3-70b** - Best for complex reasoning (recommended)
- **llama-3.1-70b** - Good balance of speed and quality
- **mixtral-8x7b** - Fast and efficient
- **llama-3.1-8b** - Fastest option

## 🔒 Security

- API keys are loaded from environment variables
- CORS is configured for specific origins
- File uploads are validated (CSV only)
- Temporary files use UUID naming

## 🐛 Debugging

Enable debug logging:
```bash
uvicorn app:app --reload --log-level debug
```

Check API health:
```bash
curl http://localhost:8000/docs
```