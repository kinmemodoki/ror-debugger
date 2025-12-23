"use client";

import { useState } from "react";
import DomainInfo from "@/components/DomainInfo";
import PasskeyActions from "@/components/PasskeyActions";
import PasskeyList from "@/components/PasskeyList";
import LogViewer from "@/components/LogViewer";
import type { LogEntry } from "@/types";

export default function Home() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleLog = (log: LogEntry) => {
    setLogs((prevLogs) => [...prevLogs, log]);
  };

  const handleClearLogs = () => {
    setLogs([]);
  };

  const handlePasskeyCreated = () => {
    // Trigger passkey list refresh
    setRefreshTrigger((prev) => prev + 1);
  };

  return (
    <main className="min-h-screen p-8 max-w-7xl mx-auto">
      <DomainInfo />
      <PasskeyActions onLog={handleLog} onPasskeyCreated={handlePasskeyCreated} />
      <PasskeyList refreshTrigger={refreshTrigger} />
      <LogViewer logs={logs} onClear={handleClearLogs} />
    </main>
  );
}
