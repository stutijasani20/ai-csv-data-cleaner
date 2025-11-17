import React, { useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import Suggestions from "./Suggestions";
import DatasetSummary from "./DatasetSummary";
import IssuesDetected from "./IssuesDetected";
import CollapsibleSection from "./CollapsibleSection";
import { API_ENDPOINTS, DEFAULT_MODEL } from "../config";

export default function FileUpload() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [selectedModel, setSelectedModel] = useState(DEFAULT_MODEL);
  const [dragActive, setDragActive] = useState(false);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      if (!selectedFile.name.endsWith(".csv")) {
        toast.error("Please select a CSV file only");
        return;
      }
      setFile(selectedFile);
      setError("");
      setResult(null);
      toast.success(`File "${selectedFile.name}" selected successfully`);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile.name.endsWith(".csv")) {
        setFile(droppedFile);
        setError("");
        setResult(null);
        toast.success(`File "${droppedFile.name}" dropped successfully`);
      } else {
        setError("Please upload a CSV file only.");
        toast.error("Please upload a CSV file only");
      }
    }
  };

  const upload = async () => {
    if (!file) {
      setError("Please choose a CSV file first.");
      toast.error("Please choose a CSV file first");
      return;
    }

    setLoading(true);
    setError("");
    
    const loadingToast = toast.loading("Analyzing your dataset...");

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await axios.post(
        `${API_ENDPOINTS.analyze}?model=${selectedModel}`,
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        }
      );

      setResult(res.data);
      toast.success("Analysis completed successfully!", { id: loadingToast });
    } catch (err) {
      console.error("Upload error:", err);
      const errorMessage = err.response?.data?.detail ||
          "Upload failed — please check the server or console for details.";
      setError(errorMessage);
      toast.error(errorMessage, { id: loadingToast });
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setFile(null);
    setResult(null);
    setError("");
    toast.success("Ready for new analysis");
  };

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-teal-400 to-cyan-500 rounded-2xl mb-6 shadow-lg">
            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h1 className="text-5xl font-bold bg-gradient-to-r from-teal-600 to-cyan-600 bg-clip-text text-transparent mb-4">
            AI Data Cleaning Assistant
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Upload your messy CSV data and let AI identify issues, anomalies, and suggest intelligent cleaning steps automatically
          </p>
        </div>

        {/* Upload Card */}
        {!result && (
          <div className="bg-white rounded-3xl shadow-xl border border-gray-200 overflow-hidden mb-8">
            <div className="p-8 md:p-12">
              {/* Drag & Drop Area */}
              <div
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                className={`relative border-3 border-dashed rounded-2xl p-12 text-center transition-all ${
                  dragActive
                    ? "border-teal-400 bg-teal-50"
                    : file
                    ? "border-emerald-400 bg-emerald-50"
                    : "border-slate-300 bg-slate-50 hover:border-teal-300 hover:bg-teal-50"
                }`}
              >
                <input
                  type="file"
                  accept=".csv"
                  onChange={handleFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  id="file-upload"
                />

                {!file ? (
                  <div className="space-y-4">
                    <div className="flex justify-center">
                      <div className="w-24 h-24 bg-gradient-to-br from-teal-100 to-cyan-100 rounded-full flex items-center justify-center">
                        <svg className="w-12 h-12 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                        </svg>
                      </div>
                    </div>
                    <div>
                      <p className="text-xl font-semibold text-gray-700 mb-2">
                        Drop your CSV file here
                      </p>
                      <p className="text-gray-500">
                        or{" "}
                        <label htmlFor="file-upload" className="text-teal-600 hover:text-teal-700 font-medium cursor-pointer underline">
                          browse files
                        </label>
                      </p>
                    </div>
                    <p className="text-sm text-gray-400">
                      Supports CSV files up to 50MB
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex justify-center">
                      <div className="w-24 h-24 bg-gradient-to-br from-emerald-100 to-teal-100 rounded-full flex items-center justify-center">
                        <svg className="w-12 h-12 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                    </div>
                    <div>
                      <p className="text-xl font-semibold text-gray-700 mb-1">
                        {file.name}
                      </p>
                      <p className="text-sm text-gray-500">
                        {(file.size / 1024).toFixed(2)} KB
                      </p>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        const fileName = file.name;
                        setFile(null);
                        toast.success(`"${fileName}" removed`);
                      }}
                      className="text-sm text-rose-600 hover:text-rose-700 font-medium"
                    >
                      Remove file
                    </button>
                  </div>
                )}
              </div>

              {/* Model Selection */}
              <div className="mt-8">
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  🤖 AI Model Selection
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {[
                    { value: "llama-3.3-70b", label: "Llama 3.3 70B", desc: "Best Quality", recommended: true },
                    { value: "llama-3.1-70b", label: "Llama 3.1 70B", desc: "Balanced" },
                    { value: "mixtral-8x7b", label: "Mixtral 8x7B", desc: "Fast" },
                    { value: "llama-3.1-8b", label: "Llama 3.1 8B", desc: "Fastest" },
                  ].map((model) => (
                    <button
                      key={model.value}
                      onClick={() => setSelectedModel(model.value)}
                      className={`relative p-4 rounded-xl border-2 text-left transition-all ${
                        selectedModel === model.value
                          ? "border-teal-400 bg-teal-50 shadow-md"
                          : "border-slate-200 bg-white hover:border-teal-200 hover:bg-slate-50"
                      }`}
                    >
                      {model.recommended && (
                        <span className="absolute -top-2 -right-2 px-2 py-1 bg-gradient-to-r from-teal-500 to-cyan-500 text-white text-xs font-bold rounded-full shadow-lg">
                          Recommended
                        </span>
                      )}
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                            selectedModel === model.value
                              ? "border-teal-500 bg-teal-500"
                              : "border-slate-300"
                          }`}
                        >
                          {selectedModel === model.value && (
                            <div className="w-2 h-2 bg-white rounded-full"></div>
                          )}
                        </div>
                        <div className="flex-1">
                          <div className="font-semibold text-gray-900">{model.label}</div>
                          <div className="text-sm text-gray-500">{model.desc}</div>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Error Message */}
              {error && (
                <div className="mt-6 p-4 bg-rose-50 border-l-4 border-rose-400 rounded-lg">
                  <div className="flex items-center gap-3">
                    <svg className="w-5 h-5 text-rose-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <p className="text-rose-700 font-medium">{error}</p>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-4 mt-8">
                <button
                  onClick={upload}
                  disabled={loading || !file}
                  className={`flex-1 py-4 px-6 rounded-xl font-semibold text-white transition-all transform ${
                    loading || !file
                      ? "bg-slate-300 cursor-not-allowed"
                      : "bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 shadow-lg hover:shadow-xl hover:scale-105"
                  }`}
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-3">
                      <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Analyzing...
                    </span>
                  ) : (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                      </svg>
                      Analyze & Get Suggestions
                    </span>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="bg-white rounded-3xl shadow-xl border border-gray-200 p-12 text-center">
            <div className="flex flex-col items-center gap-6">
              <div className="relative">
                <div className="w-24 h-24 border-8 border-slate-200 border-t-teal-500 rounded-full animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <svg className="w-10 h-10 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                </div>
              </div>
              <div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Analyzing Your Dataset</h3>
                <p className="text-gray-600">AI is examining your data for quality issues and anomalies...</p>
              </div>
            </div>
          </div>
        )}

        {/* Results */}
        {result && !loading && (
          <div className="space-y-6">
            {/* Success Header with Reset */}
            <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-2xl p-4 border border-emerald-200">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-emerald-500 rounded-full flex items-center justify-center flex-shrink-0">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">Analysis Complete!</h3>
                    <p className="text-sm text-gray-600">Dataset analyzed successfully</p>
                  </div>
                </div>
                <button
                  onClick={reset}
                  className="px-4 py-2 bg-white hover:bg-slate-50 border-2 border-slate-300 rounded-lg font-semibold text-slate-700 transition-all shadow-sm hover:shadow text-sm"
                >
                  <span className="flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    New Analysis
                  </span>
                </button>
              </div>
            </div>

            {/* Collapsible Sections */}
            <CollapsibleSection
              title="AI Cleaning Suggestions"
              icon={
                <svg className="w-6 h-6 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              }
              defaultOpen={true}
              badge={result.suggestions?.analysis?.length || 0}
            >
              {result.suggestions && <Suggestions data={result.suggestions} />}
            </CollapsibleSection>

            {result.summary?.issues && Object.keys(result.summary.issues).length > 0 && (
              <CollapsibleSection
                title="Detected Issues"
                icon={
                  <svg className="w-6 h-6 text-rose-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                }
                defaultOpen={false}
                badge={Object.values(result.summary.issues).reduce((sum, arr) => sum + arr.length, 0)}
              >
                <IssuesDetected issues={result.summary.issues} />
              </CollapsibleSection>
            )}

            <CollapsibleSection
              title="Dataset Summary"
              icon={
                <svg className="w-6 h-6 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              }
              defaultOpen={false}
            >
              <DatasetSummary summary={result.summary} />
            </CollapsibleSection>
          </div>
        )}
      </div>
    </div>
  );
}