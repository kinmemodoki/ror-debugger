"use client";

import { useEffect, useState } from "react";
import { getDomainConfig } from "@/lib/utils";
import type { DomainConfig } from "@/types";

export default function DomainInfo() {
  const [domainConfig, setDomainConfig] = useState<DomainConfig | null>(null);

  useEffect(() => {
    setDomainConfig(getDomainConfig());
  }, []);

  if (!domainConfig) {
    return null;
  }

  const colorClass =
    domainConfig.primaryColor === "blue"
      ? "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
      : "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";

  return (
    <div className="mb-8">
      <h1 className="text-4xl font-bold mb-4">ror-debugger</h1>
      <div className={`inline-block px-4 py-2 rounded-lg ${colorClass}`}>
        <p className="text-lg font-semibold">
          Current Domain: {domainConfig.currentDomain}
        </p>
      </div>
      <div className="mt-4">
        <a
          href={`https://${domainConfig.otherDomain}`}
          className="text-blue-600 hover:text-blue-800 underline"
        >
          → Go to {domainConfig.otherDomain}
        </a>
      </div>
    </div>
  );
}
