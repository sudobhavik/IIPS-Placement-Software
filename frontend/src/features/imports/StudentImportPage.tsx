import { useState } from "react";
import { importStudents } from "../../api/imports";
import type { StudentImportReport, ImportJobErrorRead } from "../../api/types";
import { Alert } from "../../components/ui/Alert";

export function StudentImportPage() {
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [report, setReport] = useState<StudentImportReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showErrors, setShowErrors] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      setFile(selected);
      setReport(null);
      setError(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;
    setIsUploading(true);
    setError(null);
    try {
      const result = await importStudents(file);
      setReport(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Import failed");
    } finally {
      setIsUploading(false);
    }
  };

  const formatBytes = (bytes: number) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Student Import</h1>
        <p className="text-gray-500 mt-1">
          Upload an Excel file (.xlsx or .xls) to bulk import students
        </p>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Excel File
            </label>
            <div
              className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                file ? "border-green-400 bg-green-50" : "border-gray-300 hover:border-blue-400"
              }`}
            >
              <input
                type="file"
                id="excel_file"
                accept=".xlsx,.xls"
                onChange={handleFileChange}
                className="sr-only"
                disabled={isUploading}
              />
              <label htmlFor="excel_file" className="cursor-pointer">
                {file ? (
                  <div className="flex items-center justify-center gap-4">
                    <svg
                      className="w-10 h-10 text-green-500"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      />
                    </svg>
                    <div className="text-left">
                      <p className="font-medium text-gray-900">{file.name}</p>
                      <p className="text-sm text-gray-500">{formatBytes(file.size)}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setFile(null);
                        (document.getElementById("excel_file") as HTMLInputElement).value = "";
                      }}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      <svg
                        className="w-6 h-6"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M6 18L18 6M6 6l12 12"
                        />
                      </svg>
                    </button>
                  </div>
                ) : (
                  <div>
                    <svg
                      className="w-10 h-10 mx-auto text-gray-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                      />
                    </svg>
                    <p className="mt-2 text-gray-600">
                      Drag & drop an Excel file here, or click to browse
                    </p>
                    <p className="text-sm text-gray-400 mt-1">Supports .xlsx and .xls (max 10MB)</p>
                  </div>
                )}
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={!file || isUploading}
            className="w-full py-2.5 px-4 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isUploading ? "Importing..." : "Import Students"}
          </button>
        </form>

        {error && (
          <Alert variant="error" className="mt-4" onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        {report && (
          <div className="mt-6 space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 p-4 bg-gray-50 rounded-lg">
              <div>
                <p className="text-sm text-gray-500">Total Rows</p>
                <p className="text-2xl font-bold text-gray-900">{report.total_rows}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Imported</p>
                <p className="text-2xl font-bold text-green-600">{report.imported_rows}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Failed</p>
                <p className="text-2xl font-bold text-red-600">{report.failed_rows}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Warnings</p>
                <p className="text-2xl font-bold text-yellow-600">{report.warnings}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Placed Ignored</p>
                <p className="text-2xl font-bold text-gray-600">{report.placed_flag_ignored}</p>
              </div>
            </div>

            {report.errors.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Errors ({report.errors.length})
                  </h3>
                  <button
                    onClick={() => setShowErrors(!showErrors)}
                    className="text-sm text-blue-600 hover:text-blue-500 underline"
                  >
                    {showErrors ? "Hide" : "Show"} Errors
                  </button>
                </div>
                {showErrors && (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-gray-50 text-left text-gray-500">
                          <th className="px-4 py-2 font-medium">Row</th>
                          <th className="px-4 py-2 font-medium">Column</th>
                          <th className="px-4 py-2 font-medium">Message</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {report.errors.map((err: ImportJobErrorRead) => (
                          <tr key={err.id} className="hover:bg-gray-50">
                            <td className="px-4 py-2 text-gray-900">{err.row_number}</td>
                            <td className="px-4 py-2 text-gray-600">{err.column_name || "—"}</td>
                            <td className="px-4 py-2 text-red-600">{err.message}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
