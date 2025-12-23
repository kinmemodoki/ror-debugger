import type { AAGUIDEntry } from "@/types";

// Cache for AAGUID data
let aaguidDataCache: Record<string, AAGUIDEntry> | null = null;

// GitHub raw URL for AAGUID data (using aaguid.json instead of combined_aaguid.json)
const AAGUID_DATA_URL =
  "https://raw.githubusercontent.com/passkeydeveloper/passkey-authenticator-aaguids/main/aaguid.json";

// Load AAGUID data dynamically from GitHub
async function loadAAGUIDData(): Promise<Record<string, AAGUIDEntry>> {
  if (aaguidDataCache) {
    return aaguidDataCache;
  }

  try {
    const response = await fetch(AAGUID_DATA_URL);
    if (!response.ok) {
      throw new Error("Failed to load AAGUID data from GitHub");
    }
    const data = await response.json();

    // Check if the data has been retired (replaced with empty object)
    if (Object.keys(data).length === 0) {
      console.warn(
        "AAGUID data has been retired. Please check https://github.com/passkeydeveloper/passkey-authenticator-aaguids"
      );
      return {};
    }

    aaguidDataCache = data as Record<string, AAGUIDEntry>;
    return aaguidDataCache;
  } catch (error) {
    console.error("Failed to load AAGUID data:", error);
    return {};
  }
}

// Get authenticator name from AAGUID
export async function getAuthenticatorName(aaguid: string): Promise<string> {
  // Normalize AAGUID to lowercase
  const normalizedAAGUID = aaguid.toLowerCase();

  // Load AAGUID data
  const aaguidData = await loadAAGUIDData();

  // Check if AAGUID exists in the database
  const entry = aaguidData[normalizedAAGUID];

  if (entry && entry.name) {
    return entry.name;
  }

  // Fallback: Detect OS from User Agent
  return detectOSFromUA();
}

// Detect operating system from User Agent
function detectOSFromUA(): string {
  if (typeof window === "undefined") {
    return "Unknown";
  }

  const ua = navigator.userAgent;

  if (ua.includes("Mac OS X") || ua.includes("Macintosh")) {
    return "macOS";
  } else if (ua.includes("Windows")) {
    return "Windows";
  } else if (ua.includes("Android")) {
    return "Android";
  } else if (ua.includes("iPhone") || ua.includes("iPad") || ua.includes("iPod")) {
    return "iOS";
  } else if (ua.includes("Linux")) {
    return "Linux";
  } else if (ua.includes("CrOS")) {
    return "ChromeOS";
  }

  return "Unknown";
}

// Get authenticator icon (light or dark theme)
export async function getAuthenticatorIcon(
  aaguid: string,
  theme: "light" | "dark" = "light"
): Promise<string | undefined> {
  const normalizedAAGUID = aaguid.toLowerCase();
  const aaguidData = await loadAAGUIDData();
  const entry = aaguidData[normalizedAAGUID];

  if (!entry) {
    return undefined;
  }

  return theme === "light" ? entry.icon_light : entry.icon_dark;
}
