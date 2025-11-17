import React, { useState } from "react";

export default function DatasetSummary({ summary }) {
  const [activeTab, setActiveTab] = useState("overview");

  if (!summary) return null;

  const tabs = [
    { id: "overview", label: "Overview", icon: "📊" },
    { id: "columns", label: "Columns", icon: "📋" },
    { id: "statistics", label: "Statistics", icon: "📈" },
    { id: "preview", label: "Preview", icon: "👁️" },
  ];

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      {/* Tabs */}
      <div className="flex border-b border-gray-200 bg-gray-50">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 px-3 py-2 text-sm font-medium transition-colors ${
              activeTab === tab.id
                ? "bg-white text-indigo-600 border-b-2 border-indigo-600"
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
            }`}
          >
            <span className="mr-1 text-base">{tab.icon}</span>
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="p-4">
        {activeTab === "overview" && <OverviewTab summary={summary} />}
        {activeTab === "columns" && <ColumnsTab summary={summary} />}
        {activeTab === "statistics" && <StatisticsTab summary={summary} />}
        {activeTab === "preview" && <PreviewTab summary={summary} />}
      </div>
    </div>
  );
}

function OverviewTab({ summary }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <StatCard
        icon="📏"
        label="Total Rows"
        value={summary.rows?.toLocaleString() || "N/A"}
        color="blue"
      />
      <StatCard
        icon="📊"
        label="Total Columns"
        value={summary.columns?.length || "N/A"}
        color="purple"
      />
      <StatCard
        icon="🔄"
        label="Duplicates"
        value={summary.duplicates || 0}
        color={summary.duplicates > 0 ? "red" : "green"}
      />
    </div>
  );
}

function ColumnsTab({ summary }) {
  const columns = summary.columns || [];
  const dtypes = summary.dtypes || {};
  const missing = summary.missing || {};
  const nullRatio = summary.null_ratio || {};

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-200 bg-gray-50">
            <th className="text-left py-3 px-4 font-semibold text-gray-700">Column Name</th>
            <th className="text-left py-3 px-4 font-semibold text-gray-700">Data Type</th>
            <th className="text-left py-3 px-4 font-semibold text-gray-700">Missing Values</th>
            <th className="text-left py-3 px-4 font-semibold text-gray-700">Null Ratio</th>
          </tr>
        </thead>
        <tbody>
          {columns.map((col, idx) => (
            <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50">
              <td className="py-3 px-4 font-medium text-gray-900">{col}</td>
              <td className="py-3 px-4">
                <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs font-mono">
                  {dtypes[col] || "unknown"}
                </span>
              </td>
              <td className="py-3 px-4">
                <span
                  className={`px-2 py-1 rounded text-xs font-semibold ${
                    missing[col] > 0
                      ? "bg-red-100 text-red-800"
                      : "bg-green-100 text-green-800"
                  }`}
                >
                  {missing[col] || 0}
                </span>
              </td>
              <td className="py-3 px-4 text-gray-600">
                {((nullRatio[col] || 0) * 100).toFixed(1)}%
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function StatisticsTab({ summary }) {
  const numericSummary = summary.numeric_summary || {};

  if (Object.keys(numericSummary).length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <svg className="w-16 h-16 mx-auto mb-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
        <p className="font-medium">No numeric columns found</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {Object.entries(numericSummary).map(([column, stats]) => (
        <div key={column} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
          <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <span className="text-indigo-600">📊</span>
            {column}
          </h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {Object.entries(stats).map(([key, value]) => (
              <div key={key} className="bg-white rounded p-3 border border-gray-200">
                <div className="text-xs text-gray-500 uppercase tracking-wide mb-1">{key}</div>
                <div className="text-lg font-semibold text-gray-900">
                  {typeof value === "number" ? value.toLocaleString(undefined, { maximumFractionDigits: 2 }) : value}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function PreviewTab({ summary }) {
  const preview = summary.preview || [];

  if (preview.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <p>No preview data available</p>
      </div>
    );
  }

  const columns = Object.keys(preview[0] || {});

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="text-sm text-gray-600">
          Showing all {preview.length} rows
        </div>
      </div>
      <div className="overflow-x-auto max-h-[600px] overflow-y-auto border border-gray-200 rounded-lg">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-gray-50 z-10">
            <tr className="border-b-2 border-gray-300">
              {columns.map((col) => (
                <th key={col} className="text-left py-3 px-4 font-semibold text-gray-700 whitespace-nowrap">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {preview.map((row, idx) => (
              <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50">
                {columns.map((col) => (
                  <td key={col} className="py-2 px-4 text-gray-700 whitespace-nowrap">
                    {String(row[col] || "")}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, color }) {
  const colorClasses = {
    blue: "bg-blue-50 border-blue-200 text-blue-700",
    purple: "bg-purple-50 border-purple-200 text-purple-700",
    green: "bg-green-50 border-green-200 text-green-700",
    red: "bg-red-50 border-red-200 text-red-700",
  };

  return (
    <div className={`rounded-lg border-2 p-4 ${colorClasses[color] || colorClasses.blue}`}>
      <div className="flex items-center gap-3">
        <div className="text-3xl">{icon}</div>
        <div>
          <div className="text-sm font-medium opacity-80">{label}</div>
          <div className="text-2xl font-bold">{value}</div>
        </div>
      </div>
    </div>
  );
}