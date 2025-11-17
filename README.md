# 🧹 AI-Powered CSV Data Cleaner

An intelligent data cleaning application that uses AI to analyze CSV files, detect data quality issues, and provide actionable cleaning suggestions. Built with React, FastAPI, and powered by Groq's LLM models.

## ✨ Features

- **📊 Intelligent Data Analysis**: Automatically detects data quality issues including:
  - Missing values and null patterns
  - Duplicate records
  - Data type inconsistencies
  - Format anomalies
  - Outliers and statistical anomalies
  
- **🤖 AI-Powered Suggestions**: Leverages advanced LLM models to provide:
  - Specific cleaning recommendations
  - Prioritized action items
  - Detailed reasoning for each suggestion
  - Multiple model options (Llama 3.3, Llama 3.1, Mixtral)

- **🔧 Automated Cleaning Actions**: Supports various cleaning operations:
  - Data type conversion and normalization
  - Missing value imputation (mean, median, mode)
  - Duplicate removal
  - Column dropping
  - Format standardization

- **💡 Interactive UI**: Modern, responsive interface with:
  - Drag-and-drop file upload
  - Real-time analysis feedback
  - Collapsible sections for better organization
  - Toast notifications for user feedback

## 🏗️ Project Structure

```
task1/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/    # React components
│   │   │   ├── FileUpload.jsx
│   │   │   ├── DatasetSummary.jsx
│   │   │   ├── IssuesDetected.jsx
│   │   │   ├── Suggestions.jsx
│   │   │   └── CollapsibleSection.jsx
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── server/                # FastAPI backend
│   ├── utils/
│   │   ├── ai_suggestions.py    # AI-powered suggestion engine
│   │   ├── data_analyser.py     # CSV analysis and issue detection
│   │   └── cleaner.py           # Data cleaning operations
│   ├── app.py                   # FastAPI application
│   └── requirements.txt
│
└── README.md
```

## 🚀 Quick Start

### Prerequisites

- **Node.js** (v18 or higher)
- **Python** (v3.10 or higher)
- **Groq API Key** - Get one from [Groq Console](https://console.groq.com/)

### TL;DR - Fast Setup

```bash
# 1. Setup Backend
cd server
python3 -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
# Edit server/.env and add your GROQ_API_KEY
./start.sh  # Windows: start.bat

# 2. Setup Frontend (in a new terminal)
cd client
npm install
npm run dev

# 3. Open http://localhost:5173 in your browser
```

## 📋 Detailed Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd task1
```

#### 2. Backend Setup

```bash
# Create and activate virtual environment
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
cd server
pip install -r requirements.txt

# Environment file is already created (.env)
# Edit .env and add your Groq API key if needed
nano .env  # or use your preferred editor
```

**The `.env` file contains:**
```env
GROQ_API_KEY=your_groq_api_key_here  # Replace with your actual key
HOST=0.0.0.0
PORT=8000
ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000,http://127.0.0.1:3000
UPLOAD_DIR=uploads
DEFAULT_MODEL=llama-3.3-70b
```

**Note:** All these environment variables are now used in the code. The application will read from the `.env` file automatically.

#### 3. Frontend Setup

```bash
# Navigate to client directory
cd ../client

# Install dependencies
npm install

# Environment file is already created (.env)
# You can modify it if needed
```

**The `.env` file contains:**
```env
VITE_API_BASE_URL=http://localhost:8000
VITE_PORT=5173
```

**Note:** The frontend now uses these environment variables via `src/config.js` for all API calls.

## 🎯 Running the Application

**Important:** You need to run both backend and frontend servers simultaneously in separate terminals.

### Terminal 1: Start Backend Server

**Option 1: Using the startup script (recommended)**
```bash
# Navigate to server directory
cd server

# Activate virtual environment
source venv/bin/activate  # Windows: venv\Scripts\activate

# Run startup script
./start.sh  # Linux/Mac
# OR
start.bat   # Windows
```

**Option 2: Manual start**
```bash
# Navigate to server directory (with venv activated)
cd server
uvicorn app:app --reload --host 0.0.0.0 --port 8000
```

✅ Backend API will be available at `http://localhost:8000`

### Terminal 2: Start Frontend Server

Open a **new terminal** window and run:

```bash
# Navigate to client directory
cd client

# Start the Vite development server
npm run dev
```

✅ Frontend application will be available at `http://localhost:5173`

### Access the Application

Once both servers are running, open your browser and navigate to:
- **Frontend UI**: http://localhost:5173
- **Backend API Docs**: http://localhost:8000/docs

**Note:** Both servers must be running for the application to function properly. The frontend communicates with the backend API to analyze CSV files.

## 📖 Usage

1. **Upload CSV File**: Drag and drop or click to select a CSV file
2. **Select AI Model**: Choose from available models (default: Llama 3.3 70B)
3. **Analyze**: Click "Analyze Dataset" to start the analysis
4. **Review Results**: 
   - View dataset summary statistics
   - Check detected issues with specific examples
   - Review AI-generated cleaning suggestions
5. **Apply Cleaning**: (Feature in development)

## 🔌 API Endpoints

### `POST /analyze/`
Analyze a CSV file and get AI cleaning suggestions.

**Parameters:**
- `file`: CSV file (multipart/form-data)
- `model`: AI model name (optional, default: llama-3.3-70b)

**Response:**
```json
{
  "file_id": "uuid",
  "summary": {
    "rows": 1000,
    "columns": ["col1", "col2"],
    "dtypes": {...},
    "missing": {...},
    "issues": {...}
  },
  "suggestions": [...]
}
```

### `GET /models/`
Get available AI models.

**Response:**
```json
{
  "models": [
    {
      "id": "llama-3.3-70b",
      "name": "Llama 3.3 70B",
      "description": "Best for complex reasoning..."
    }
  ],
  "default": "llama-3.3-70b"
}
```

### `POST /apply/`
Apply cleaning actions to a dataset.

**Parameters:**
- `file_id`: File identifier from analysis
- `actions`: Array of cleaning actions

## 🤖 Available AI Models

| Model | Description | Best For |
|-------|-------------|----------|
| **Llama 3.3 70B** | Most capable, detailed analysis | Complex datasets, comprehensive cleaning |
| **Llama 3.1 70B** | Balanced performance | General purpose analysis |
| **Mixtral 8x7B** | Fast and efficient | Quick analysis, simple datasets |
| **Llama 3.1 8B** | Fastest option | Simple datasets, rapid iteration |

## 🛠️ Technology Stack

### Frontend
- **React 19** - UI framework
- **Vite** - Build tool and dev server
- **Tailwind CSS v4** - Styling
- **Axios** - HTTP client
- **React Hot Toast** - Notifications

### Backend
- **FastAPI** - Web framework
- **Pandas** - Data manipulation
- **NumPy** - Numerical operations
- **Groq** - LLM API client
- **Uvicorn** - ASGI server

## 📝 Development

### Code Structure

- **Frontend Components**:
  - `FileUpload`: Main upload interface with model selection
  - `DatasetSummary`: Display dataset statistics
  - `IssuesDetected`: Show detected data quality issues
  - `Suggestions`: Display AI-generated cleaning recommendations
  - `CollapsibleSection`: Reusable collapsible container

- **Backend Utilities**:
  - `data_analyser.py`: CSV analysis and issue detection
  - `ai_suggestions.py`: AI-powered suggestion generation
  - `cleaner.py`: Data cleaning operations

### Adding New Cleaning Actions

1. Update `ai_suggestions.py` to include new action type in prompt
2. Implement action logic in `cleaner.py`
3. Update frontend to display new action type

## 🔒 Security Notes

- Never commit `.env` files with actual API keys
- Use `.env.example` as a template
- Keep your Groq API key secure
- Uploaded files are stored temporarily in the `uploads/` directory

## 🐛 Troubleshooting

### Backend Issues

**CORS Errors:**
- Ensure frontend URL is in `ALLOWED_ORIGINS` in `.env`
- Check that backend is running on the correct port

**API Key Errors:**
- Verify your Groq API key is valid
- Check `.env` file is properly configured

### Frontend Issues

**Connection Refused:**
- Ensure backend server is running
- Check `VITE_API_BASE_URL` matches backend URL

