"use client";

import { formatTimestamp } from "@/lib/utils";
import type { LogEntry } from "@/types";

interface LogViewerProps {
  logs: LogEntry[];
  onClear: () => void;
}

export default function LogViewer({ logs, onClear }: LogViewerProps) {
  return (
    <div className="mb-8">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">Logs</h2>
        {logs.length > 0 && (
          <button
            onClick={onClear}
            className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 text-sm"
          >
            Clear Logs
          </button>
        )}
      </div>
      {logs.length === 0 ? (
        <p className="text-gray-600 dark:text-gray-400">No logs yet.</p>
      ) : (
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {logs
            .slice()
            .reverse()
            .map((log, index) => (
              <div
                key={index}
                className={`p-4 rounded-lg border ${
                  log.status === "success"
                    ? "bg-green-50 border-green-300 dark:bg-green-900 dark:border-green-700"
                    : "bg-red-50 border-red-300 dark:bg-red-900 dark:border-red-700"
                }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <span
                    className={`font-semibold ${
                      log.status === "success"
                        ? "text-green-800 dark:text-green-200"
                        : "text-red-800 dark:text-red-200"
                    }`}
                  >
                    {log.type === "create" ? "CREATE" : "GET"} - {log.status.toUpperCase()}
                  </span>
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    {formatTimestamp(log.timestamp)}
                  </span>
                </div>
                <p className="text-sm mb-1">
                  <strong>RP ID:</strong> {log.rpId}
                </p>
                <p className="text-sm mb-2">{log.message}</p>
                {log.details ? (
                  <details className="text-xs">
                    <summary className="cursor-pointer text-gray-700 dark:text-gray-300">
                      Details
                    </summary>
                    <pre className="mt-2 p-2 bg-gray-100 dark:bg-gray-800 rounded overflow-x-auto">
                      {JSON.stringify(log.details, null, 2)}
                    </pre>
                  </details>
                ) : null}
              </div>
            ))}
        </div>
      )}
    </div>
  );
}
