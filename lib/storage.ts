import Cookies from "js-cookie";
import type { PasskeyData } from "@/types";

const COOKIE_NAME = "passkeys";
const COOKIE_DOMAIN = ".kinmemodoki.net";
const COOKIE_EXPIRES = 365; // days

// Get all passkeys from cookie
export function getPasskeys(): PasskeyData[] {
  try {
    const cookieValue = Cookies.get(COOKIE_NAME);
    if (!cookieValue) {
      return [];
    }
    return JSON.parse(cookieValue) as PasskeyData[];
  } catch (error) {
    console.error("Failed to parse passkeys cookie:", error);
    return [];
  }
}

// Save passkeys to cookie
export function savePasskeys(passkeys: PasskeyData[]): void {
  try {
    const cookieOptions: Cookies.CookieAttributes = {
      expires: COOKIE_EXPIRES,
      sameSite: "lax",
      secure: true,
    };

    // Only set domain if not localhost
    if (typeof window !== "undefined" && !window.location.hostname.includes("localhost")) {
      cookieOptions.domain = COOKIE_DOMAIN;
    }

    Cookies.set(COOKIE_NAME, JSON.stringify(passkeys), cookieOptions);
  } catch (error) {
    console.error("Failed to save passkeys cookie:", error);
  }
}

// Add a new passkey
export function addPasskey(passkey: PasskeyData): void {
  const passkeys = getPasskeys();

  // Check if passkey already exists (by credential ID)
  const existingIndex = passkeys.findIndex((p) => p.id === passkey.id);

  if (existingIndex >= 0) {
    // Update existing passkey
    passkeys[existingIndex] = passkey;
  } else {
    // Add new passkey
    passkeys.push(passkey);
  }

  savePasskeys(passkeys);
}

// Remove a passkey by ID
export function removePasskey(credentialId: string): void {
  const passkeys = getPasskeys();
  const filteredPasskeys = passkeys.filter((p) => p.id !== credentialId);
  savePasskeys(filteredPasskeys);
}

// Clear all passkeys
export function clearPasskeys(): void {
  Cookies.remove(COOKIE_NAME, { domain: COOKIE_DOMAIN });
  Cookies.remove(COOKIE_NAME); // Also remove without domain for localhost
}

// Get passkeys for a specific RP ID
export function getPasskeysByRpId(rpId: string): PasskeyData[] {
  const passkeys = getPasskeys();
  return passkeys.filter((p) => p.rpId === rpId);
}
