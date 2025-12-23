import { encode, decode } from "base64-arraybuffer";
import type { DomainConfig, DomainType } from "@/types";

// Get domain configuration based on hostname
export function getDomainConfig(hostname?: string): DomainConfig {
  const host = hostname || (typeof window !== "undefined" ? window.location.hostname : "");

  if (host.includes("ror1")) {
    return {
      type: "ror1",
      currentDomain: host,
      otherDomain: "ror2.kinmemodoki.net",
      primaryColor: "blue",
    };
  } else if (host.includes("ror2")) {
    return {
      type: "ror2",
      currentDomain: host,
      otherDomain: "ror1.kinmemodoki.net",
      primaryColor: "green",
    };
  }

  // Default for localhost development
  return {
    type: "ror1",
    currentDomain: host,
    otherDomain: "ror2.kinmemodoki.net",
    primaryColor: "blue",
  };
}

// Convert ArrayBuffer to base64 string
export function arrayBufferToBase64(buffer: ArrayBuffer): string {
  return encode(buffer);
}

// Convert base64 string to ArrayBuffer
export function base64ToArrayBuffer(base64: string): ArrayBuffer {
  return decode(base64);
}

// Generate random bytes for challenge or user ID
export function generateRandomBytes(length: number): Uint8Array {
  return crypto.getRandomValues(new Uint8Array(length));
}

// Convert Uint8Array to hex string
export function uint8ArrayToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

// Extract AAGUID from authenticator data
export function extractAAGUID(authenticatorData: ArrayBuffer): string {
  // Authenticator data structure:
  // - RP ID hash (32 bytes)
  // - Flags (1 byte)
  // - Sign count (4 bytes)
  // - Attested credential data (if present)
  //   - AAGUID (16 bytes)
  //   - ...

  const dataView = new Uint8Array(authenticatorData);

  // Check if attested credential data is present (AT flag, bit 6)
  const flags = dataView[32];
  const hasAttestedCredData = (flags & 0x40) !== 0;

  if (!hasAttestedCredData) {
    return "00000000-0000-0000-0000-000000000000";
  }

  // AAGUID starts at byte 37 (32 + 1 + 4)
  const aaguidBytes = dataView.slice(37, 53);

  // Convert to UUID format
  const hex = uint8ArrayToHex(aaguidBytes);
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`;
}

// Format timestamp for display
export function formatTimestamp(isoString: string): string {
  const date = new Date(isoString);
  return new Intl.DateTimeFormat("ja-JP", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(date);
}

// Get current timestamp in ISO format
export function getCurrentTimestamp(): string {
  return new Date().toISOString();
}
