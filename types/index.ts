// Passkey data stored in cookies
export interface PasskeyData {
  id: string; // Credential ID (base64)
  rpId: string; // RP ID used for registration
  displayName: string; // User display name
  aaguid: string; // AAGUID from authenticator
  authenticatorName: string; // Human-readable authenticator name
  createdAt: string; // ISO timestamp
}

// Log entry for WebAuthn operations
export interface LogEntry {
  timestamp: string; // ISO timestamp
  type: "create" | "get"; // Operation type
  rpId: string; // RP ID used
  status: "success" | "error"; // Result status
  message: string; // Details or error message
  details?: unknown; // Optional additional data
}

// AAGUID mapping data structure
export interface AAGUIDEntry {
  aaguid: string;
  name: string;
  icon_light?: string;
  icon_dark?: string;
}

// Domain configuration
export type DomainType = "ror1" | "ror2";

export interface DomainConfig {
  type: DomainType;
  currentDomain: string;
  otherDomain: string;
  primaryColor: string;
}
