"use client";

import { useEffect, useState } from "react";
import { getDomainConfig } from "@/lib/utils";
import { createPasskey, getPasskey, isWebAuthnSupported } from "@/lib/webauthn";
import type { DomainConfig, LogEntry } from "@/types";

interface PasskeyActionsProps {
  onLog: (log: LogEntry) => void;
  onPasskeyCreated: () => void;
}

export default function PasskeyActions({ onLog, onPasskeyCreated }: PasskeyActionsProps) {
  const [domainConfig, setDomainConfig] = useState<DomainConfig | null>(null);
  const [isSupported, setIsSupported] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setDomainConfig(getDomainConfig());
    setIsSupported(isWebAuthnSupported());
  }, []);

  if (!domainConfig) {
    return null;
  }

  if (!isSupported) {
    return (
      <div className="mb-8 p-4 bg-red-100 text-red-800 rounded-lg">
        <p className="font-semibold">WebAuthn is not supported in this browser</p>
      </div>
    );
  }

  const handleCreateCurrent = async () => {
    setLoading(true);
    const result = await createPasskey(domainConfig.currentDomain);
    onLog(result.log);
    if (result.success) {
      onPasskeyCreated();
    }
    setLoading(false);
  };

  const handleCreateOther = async () => {
    setLoading(true);
    const result = await createPasskey(domainConfig.otherDomain);
    onLog(result.log);
    if (result.success) {
      onPasskeyCreated();
    }
    setLoading(false);
  };

  const handleGetCurrent = async () => {
    setLoading(true);
    const result = await getPasskey(domainConfig.currentDomain);
    onLog(result.log);
    setLoading(false);
  };

  const handleGetOther = async () => {
    setLoading(true);
    const result = await getPasskey(domainConfig.otherDomain);
    onLog(result.log);
    setLoading(false);
  };

  const buttonClass = `px-6 py-3 rounded-lg font-semibold transition-colors ${
    loading
      ? "bg-gray-300 text-gray-600 cursor-not-allowed"
      : "bg-blue-600 text-white hover:bg-blue-700"
  }`;

  return (
    <div className="mb-8">
      <h2 className="text-2xl font-bold mb-4">Passkey Operations</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <button
          onClick={handleCreateCurrent}
          disabled={loading}
          className={buttonClass}
        >
          Create Passkey (Current Domain)
        </button>
        <button
          onClick={handleCreateOther}
          disabled={loading}
          className={buttonClass}
        >
          Create Passkey ({domainConfig.otherDomain})
        </button>
        <button
          onClick={handleGetCurrent}
          disabled={loading}
          className={buttonClass}
        >
          Get Passkey (Current Domain)
        </button>
        <button
          onClick={handleGetOther}
          disabled={loading}
          className={buttonClass}
        >
          Get Passkey ({domainConfig.otherDomain})
        </button>
      </div>
    </div>
  );
}
