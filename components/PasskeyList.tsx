"use client";

import { useEffect, useState } from "react";
import { getPasskeys, removePasskey } from "@/lib/storage";
import { formatTimestamp } from "@/lib/utils";
import type { PasskeyData } from "@/types";

interface PasskeyListProps {
  refreshTrigger?: number;
}

export default function PasskeyList({ refreshTrigger }: PasskeyListProps) {
  const [passkeys, setPasskeys] = useState<PasskeyData[]>([]);

  const loadPasskeys = () => {
    setPasskeys(getPasskeys());
  };

  useEffect(() => {
    loadPasskeys();
  }, [refreshTrigger]);

  const handleDelete = (credentialId: string) => {
    if (confirm("Are you sure you want to delete this passkey?")) {
      removePasskey(credentialId);
      loadPasskeys();
    }
  };

  return (
    <div className="mb-8">
      <h2 className="text-2xl font-bold mb-4">Passkey List</h2>
      {passkeys.length === 0 ? (
        <p className="text-gray-600 dark:text-gray-400">No passkeys registered yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg">
            <thead>
              <tr className="bg-gray-100 dark:bg-gray-700">
                <th className="px-4 py-2 text-left">Authenticator</th>
                <th className="px-4 py-2 text-left">RP ID</th>
                <th className="px-4 py-2 text-left">Display Name</th>
                <th className="px-4 py-2 text-left">Created</th>
                <th className="px-4 py-2 text-left">AAGUID</th>
                <th className="px-4 py-2 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {passkeys.map((passkey) => (
                <tr
                  key={passkey.id}
                  className="border-t border-gray-300 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-750"
                >
                  <td className="px-4 py-2">{passkey.authenticatorName}</td>
                  <td className="px-4 py-2 font-mono text-sm">{passkey.rpId}</td>
                  <td className="px-4 py-2">{passkey.displayName}</td>
                  <td className="px-4 py-2">{formatTimestamp(passkey.createdAt)}</td>
                  <td className="px-4 py-2 font-mono text-xs">{passkey.aaguid}</td>
                  <td className="px-4 py-2">
                    <button
                      onClick={() => handleDelete(passkey.id)}
                      className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 text-sm"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
