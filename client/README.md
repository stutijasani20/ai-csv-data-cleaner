# Client - AI Data Cleaner Frontend

React-based frontend for the AI-powered CSV data cleaning application.

## 📁 Structure

```
client/
├── src/
│   ├── components/
│   │   ├── FileUpload.jsx          # Main upload interface
│   │   ├── DatasetSummary.jsx      # Dataset statistics display
│   │   ├── IssuesDetected.jsx      # Data quality issues display
│   │   ├── Suggestions.jsx         # AI suggestions display
│   │   └── CollapsibleSection.jsx  # Reusable collapsible container
│   ├── App.jsx                     # Main application component
│   ├── main.jsx                    # Application entry point
│   ├── index.css                   # Global styles with Tailwind
│   └── App.css                     # Component-specific styles
├── public/                         # Static assets
├── package.json                    # Dependencies and scripts
├── vite.config.js                  # Vite configuration
└── .env.example                    # Environment variables template
```

## 🔧 Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

The `.env` file is already created with default values:
```env
VITE_API_BASE_URL=http://localhost:8000
VITE_PORT=5173
```

You can edit it if you need to change the API URL or port:
```bash
nano .env  # or use your preferred editor
```

**Note:** All API calls now use the `VITE_API_BASE_URL` from the environment via `src/config.js`.

## 🚀 Running the Application

### Development Mode

```bash
npm run dev
```

The app will be available at http://localhost:5173

### Build for Production

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## 🎨 Tech Stack

- **React 19** - UI framework with latest features
- **Vite** - Lightning-fast build tool
- **Tailwind CSS v4** - Utility-first CSS framework
- **Axios** - Promise-based HTTP client
- **React Hot Toast** - Beautiful toast notifications

## 🧩 Components

### `FileUpload.jsx`
Main component handling:
- File drag-and-drop upload
- AI model selection
- Analysis triggering
- Results display coordination

### `DatasetSummary.jsx`
Displays:
- Row and column counts
- Data types
- Missing value statistics
- Sample data preview

### `IssuesDetected.jsx`
Shows detected issues:
- Missing values with examples
- Duplicate records
- Format inconsistencies
- Statistical anomalies

### `Suggestions.jsx`
Presents AI recommendations:
- Prioritized cleaning actions
- Detailed reasoning
- Specific parameters
- Impact assessment

### `CollapsibleSection.jsx`
Reusable UI component:
- Expandable/collapsible sections
- Smooth animations
- Customizable headers

## 🎨 Styling

The application uses **Tailwind CSS v4** for styling:

- Global styles in `index.css`
- Tailwind directives: `@import "tailwindcss";`
- Utility-first approach
- Custom color palette
- Responsive design

## 🔌 API Integration

The frontend uses a centralized configuration file (`src/config.js`) for all API endpoints:

```javascript
// src/config.js
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
export const DEFAULT_MODEL = 'llama-3.3-70b';

export const API_ENDPOINTS = {
  analyze: `${API_BASE_URL}/analyze/`,
  models: `${API_BASE_URL}/models/`,
  apply: `${API_BASE_URL}/apply/`,
};
```

All components import from this config file, making it easy to change the API URL in one place.

**API Endpoints:**
- `POST /analyze/` - Uploads CSV file and receives analysis results
- `GET /models/` - Fetches available AI models
- `POST /apply/` - Applies cleaning actions to dataset

## 🎯 Features

- **Drag & Drop Upload** - Intuitive file upload interface
- **Model Selection** - Choose from multiple AI models
- **Real-time Feedback** - Toast notifications for user actions
- **Responsive Design** - Works on desktop and mobile
- **Collapsible Sections** - Organized, scannable results
- **Error Handling** - Graceful error messages

## 🐛 Troubleshooting

### Port Already in Use

```bash
# Kill process on port 5173
lsof -ti:5173 | xargs kill -9

# Or use a different port
npm run dev -- --port 3000
```

### API Connection Issues

1. Ensure backend is running on http://localhost:8000
2. Check CORS settings in backend
3. Verify `VITE_API_BASE_URL` in `.env`

### Build Errors

```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

## 📦 Dependencies

### Production
- `react` & `react-dom` - UI framework
- `axios` - HTTP client
- `react-hot-toast` - Notifications
- `tailwindcss` - Styling
- `@tailwindcss/vite` - Tailwind Vite plugin

### Development
- `vite` - Build tool
- `@vitejs/plugin-react` - React plugin for Vite
- `eslint` - Code linting
- Various ESLint plugins for React

## 🚀 Performance

- **Vite HMR** - Instant hot module replacement
- **Code Splitting** - Optimized bundle sizes
- **Lazy Loading** - Components loaded on demand
- **Optimized Images** - Efficient asset handling

## 🔒 Security

- Environment variables for sensitive data
- Input validation on file uploads
- Secure API communication
- No sensitive data in client-side code