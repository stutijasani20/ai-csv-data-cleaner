import React from "react";

export default function IssuesDetected({ issues }) {
  if (!issues || Object.keys(issues).length === 0) {
    return (
      <div className="bg-green-50 border-2 border-green-200 rounded-xl p-6 text-center">
        <div className="flex justify-center mb-3">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        </div>
        <h3 className="text-xl font-bold text-green-800 mb-2">No Issues Detected!</h3>
        <p className="text-green-700">Your dataset appears to be clean and well-formatted.</p>
      </div>
    );
  }

  const issueCategories = [
    { key: "missing_values", label: "Missing Values", icon: "❌", color: "red" },
    { key: "duplicates", label: "Duplicate Records", icon: "🔄", color: "orange" },
    { key: "format_inconsistencies", label: "Format Inconsistencies", icon: "⚠️", color: "yellow" },
    { key: "invalid_formats", label: "Invalid Formats", icon: "🚫", color: "red" },
    { key: "potential_outliers", label: "Potential Outliers", icon: "📊", color: "purple" },
    { key: "whitespace_issues", label: "Whitespace Issues", icon: "␣", color: "blue" },
  ];

  const totalIssues = Object.values(issues).reduce((sum, arr) => sum + arr.length, 0);

  return (
    <div className="space-y-3">
      {/* Summary Card */}
      <div className="bg-gradient-to-r from-red-50 to-orange-50 border-2 border-red-200 rounded-lg p-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-red-500 rounded-full flex items-center justify-center flex-shrink-0">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">
              {totalIssues} Issue{totalIssues !== 1 ? "s" : ""} Detected
            </h3>
            <p className="text-sm text-gray-700">Review details and check AI suggestions</p>
          </div>
        </div>
      </div>

      {/* Issue Categories */}
      {issueCategories.map((category) => {
        const categoryIssues = issues[category.key];
        if (!categoryIssues || categoryIssues.length === 0) return null;

        return (
          <div key={category.key} className="bg-white rounded-lg border-2 border-gray-200 overflow-hidden">
            <div className={`bg-${category.color}-50 border-b-2 border-${category.color}-200 px-4 py-3`}>
              <h4 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <span className="text-xl">{category.icon}</span>
                {category.label}
                <span className={`ml-auto px-2 py-1 bg-${category.color}-500 text-white rounded-full text-xs font-semibold`}>
                  {categoryIssues.length}
                </span>
              </h4>
            </div>
            <div className="p-4 space-y-3">
              {categoryIssues.map((issue, idx) => (
                <IssueCard key={idx} issue={issue} category={category.key} />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function IssueCard({ issue, category }) {
  return (
    <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
      {category === "missing_values" && (
        <>
          <div className="font-semibold text-gray-900 mb-2">
            Column: <span className="font-mono bg-gray-200 px-2 py-1 rounded">{issue.column}</span>
          </div>
          <div className="text-sm text-gray-700 space-y-1">
            <div>Missing: <span className="font-semibold">{issue.count}</span> rows ({issue.percentage}%)</div>
            <div className="text-xs text-gray-600">
              Example rows: {issue.example_row_indices.join(", ")}
            </div>
          </div>
        </>
      )}

      {category === "duplicates" && (
        <>
          <div className="font-semibold text-gray-900 mb-2">
            Found {issue.count} duplicate row{issue.count !== 1 ? "s" : ""}
          </div>
          <div className="text-xs text-gray-600">
            Example duplicate rows: {issue.example_row_indices.join(", ")}
          </div>
        </>
      )}

      {category === "format_inconsistencies" && (
        <>
          <div className="font-semibold text-gray-900 mb-2">
            Column: <span className="font-mono bg-gray-200 px-2 py-1 rounded">{issue.column}</span>
          </div>
          <div className="text-sm text-gray-700 space-y-1">
            <div>Issue: <span className="font-semibold">{issue.issue_type.replace(/_/g, " ")}</span></div>
            {issue.format_count && <div>Different formats found: {issue.format_count}</div>}
            {issue.example_formats && (
              <div className="text-xs bg-white p-2 rounded border border-gray-200 mt-2">
                <div className="font-semibold mb-1">Example formats:</div>
                {issue.example_formats.map((fmt, i) => (
                  <div key={i} className="font-mono text-gray-600">{fmt}</div>
                ))}
              </div>
            )}
            {issue.example_values && (
              <div className="text-xs bg-white p-2 rounded border border-gray-200 mt-2">
                <div className="font-semibold mb-1">Example values:</div>
                {issue.example_values.slice(0, 3).map((val, i) => (
                  <div key={i} className="font-mono text-gray-600">{String(val)}</div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {category === "invalid_formats" && (
        <>
          <div className="font-semibold text-gray-900 mb-2">
            Column: <span className="font-mono bg-gray-200 px-2 py-1 rounded">{issue.column}</span>
          </div>
          <div className="text-sm text-gray-700 space-y-1">
            <div>Issue: <span className="font-semibold">{issue.issue_type.replace(/_/g, " ")}</span></div>
            <div>Invalid entries: {issue.count}</div>
            <div className="text-xs text-gray-600">
              Example rows: {issue.example_row_indices.join(", ")}
            </div>
            {issue.example_values && (
              <div className="text-xs bg-white p-2 rounded border border-gray-200 mt-2">
                <div className="font-semibold mb-1">Example invalid values:</div>
                {issue.example_values.map((val, i) => (
                  <div key={i} className="font-mono text-red-600">{String(val)}</div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {category === "potential_outliers" && (
        <>
          <div className="font-semibold text-gray-900 mb-2">
            Column: <span className="font-mono bg-gray-200 px-2 py-1 rounded">{issue.column}</span>
          </div>
          <div className="text-sm text-gray-700 space-y-1">
            <div>Outliers found: {issue.count}</div>
            <div className="text-xs">
              Expected range: {issue.lower_bound.toFixed(2)} to {issue.upper_bound.toFixed(2)}
            </div>
            <div className="text-xs text-gray-600">
              Example rows: {issue.example_row_indices.join(", ")}
            </div>
            {issue.example_values && (
              <div className="text-xs bg-white p-2 rounded border border-gray-200 mt-2">
                <div className="font-semibold mb-1">Example outlier values:</div>
                {issue.example_values.map((val, i) => (
                  <div key={i} className="font-mono text-purple-600">{val}</div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {category === "whitespace_issues" && (
        <>
          <div className="font-semibold text-gray-900 mb-2">
            Column: <span className="font-mono bg-gray-200 px-2 py-1 rounded">{issue.column}</span>
          </div>
          <div className="text-sm text-gray-700 space-y-1">
            <div>Rows with whitespace: {issue.count}</div>
            <div className="text-xs text-gray-600">
              Example rows: {issue.example_row_indices.join(", ")}
            </div>
            {issue.example_values && (
              <div className="text-xs bg-white p-2 rounded border border-gray-200 mt-2">
                <div className="font-semibold mb-1">Example values (showing whitespace):</div>
                {issue.example_values.slice(0, 3).map((val, i) => (
                  <div key={i} className="font-mono text-blue-600 bg-blue-50 px-1">"{String(val)}"</div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}