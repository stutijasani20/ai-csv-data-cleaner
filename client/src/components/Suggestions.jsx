import React from "react";

export default function Suggestions({ data }) {
  if (!data) return null;

  // Parse the raw_text JSON string if it exists
  let suggestions = [];
  try {
    if (data.analysis?.raw_text) {
      // Try to parse the raw_text which might be a JSON string
      const rawText = data.analysis.raw_text.trim();
      // Remove markdown code blocks if present
      const cleanedText = rawText.replace(/^```json\s*\n?/i, '').replace(/\n?```\s*$/i, '');
      suggestions = JSON.parse(cleanedText);
    } else if (Array.isArray(data.analysis)) {
      suggestions = data.analysis;
    } else if (data.analysis && typeof data.analysis === 'object') {
      // If it's an object but not an array, wrap it
      suggestions = [data.analysis];
    }
  } catch (err) {
    console.error("Failed to parse suggestions:", err);
    console.error("Raw data:", data);
    return (
      <div className="text-red-600 bg-red-50 p-4 rounded-lg border border-red-200">
        <div className="font-semibold mb-2">Failed to parse AI suggestions</div>
        <div className="text-sm">
          {data.analysis?.raw_text ? (
            <pre className="text-xs overflow-auto max-h-40 bg-white p-2 rounded mt-2">
              {data.analysis.raw_text}
            </pre>
          ) : (
            <p>No suggestion data available</p>
          )}
        </div>
      </div>
    );
  }

  if (suggestions.length === 0) {
    return (
      <div className="text-gray-600 bg-gray-50 p-6 rounded-lg border border-gray-200 text-center">
        <svg className="w-12 h-12 mx-auto mb-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        <p className="font-medium">No cleaning suggestions available</p>
        <p className="text-sm mt-1">Your data looks clean!</p>
      </div>
    );
  }

  const getActionIcon = (type) => {
    switch (type) {
      case "convert":
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
          </svg>
        );
      case "normalize":
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        );
      case "drop":
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        );
      case "flag":
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9" />
          </svg>
        );
      default:
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        );
    }
  };

  const getActionColor = (type) => {
    switch (type) {
      case "convert":
        return "bg-blue-50 border-blue-200 text-blue-700";
      case "normalize":
        return "bg-purple-50 border-purple-200 text-purple-700";
      case "drop":
        return "bg-red-50 border-red-200 text-red-700";
      case "flag":
        return "bg-amber-50 border-amber-200 text-amber-700";
      default:
        return "bg-indigo-50 border-indigo-200 text-indigo-700";
    }
  };

  const getBadgeColor = (type) => {
    switch (type) {
      case "convert":
        return "bg-blue-100 text-blue-800";
      case "normalize":
        return "bg-purple-100 text-purple-800";
      case "drop":
      case "dedupe":
        return "bg-red-100 text-red-800";
      case "flag":
      case "validate":
        return "bg-amber-100 text-amber-800";
      case "impute":
        return "bg-green-100 text-green-800";
      case "transform":
        return "bg-cyan-100 text-cyan-800";
      default:
        return "bg-indigo-100 text-indigo-800";
    }
  };

  const getPriorityBadge = (priority) => {
    const colors = {
      critical: "bg-red-600 text-white",
      high: "bg-orange-500 text-white",
      medium: "bg-yellow-500 text-white",
      low: "bg-gray-400 text-white",
    };
    return colors[priority] || colors.medium;
  };

  return (
    <div className="space-y-3">
      {suggestions.map((suggestion, index) => (
        <div
          key={index}
          className={`p-4 rounded-lg border-2 transition-all hover:shadow-md ${getActionColor(suggestion.type)}`}
        >
          <div className="flex items-start gap-4">
            <div className={`p-2.5 rounded-lg ${getBadgeColor(suggestion.type)} flex-shrink-0`}>
              {getActionIcon(suggestion.type)}
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 mb-2 flex-wrap">
                <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wide ${getBadgeColor(suggestion.type)}`}>
                  {suggestion.type}
                </span>
                {suggestion.priority && (
                  <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${getPriorityBadge(suggestion.priority)}`}>
                    {suggestion.priority}
                  </span>
                )}
                {suggestion.column && (
                  <span className="px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700 font-mono">
                    {suggestion.column}
                  </span>
                )}
              </div>
              
              <p className="text-gray-800 font-medium mb-3 leading-relaxed">
                {suggestion.reason}
              </p>

              {suggestion.affected_rows && suggestion.affected_rows.length > 0 && (
                <div className="mb-3 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                  <div className="text-xs font-semibold text-amber-800 uppercase tracking-wide mb-1">
                    Affected Rows
                  </div>
                  <div className="text-sm text-amber-700">
                    Row indices: {suggestion.affected_rows.slice(0, 10).join(", ")}
                    {suggestion.affected_rows.length > 10 && ` ... and ${suggestion.affected_rows.length - 10} more`}
                  </div>
                </div>
              )}
              
              {suggestion.params && Object.keys(suggestion.params).length > 0 && (
                <div className="bg-white bg-opacity-60 rounded-lg p-3 border border-gray-200">
                  <div className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">
                    Parameters
                  </div>
                  <div className="space-y-1">
                    {Object.entries(suggestion.params).map(([key, value]) => (
                      <div key={key} className="flex items-start gap-2 text-sm">
                        <span className="font-medium text-gray-700 min-w-[80px]">{key}:</span>
                        <span className="text-gray-600 font-mono text-xs bg-gray-50 px-2 py-0.5 rounded">
                          {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}