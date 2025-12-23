import {
  generateRandomBytes,
  arrayBufferToBase64,
  extractAAGUID,
  getCurrentTimestamp,
} from "./utils";
import { getAuthenticatorName } from "./aaguid";
import { addPasskey } from "./storage";
import type { PasskeyData, LogEntry } from "@/types";

// Create passkey (registration)
export async function createPasskey(
  rpId: string,
  rpName: string = "ROR Debugger"
): Promise<{ success: boolean; log: LogEntry }> {
  const startTime = getCurrentTimestamp();

  try {
    // Generate random challenge and user ID
    const challenge = generateRandomBytes(32) as Uint8Array;
    const userId = generateRandomBytes(16) as Uint8Array;

    // Create credentials
    const credential = (await navigator.credentials.create({
      publicKey: {
        challenge: challenge.buffer as ArrayBuffer,
        rp: {
          name: rpName,
          id: rpId,
        },
        user: {
          id: userId.buffer as ArrayBuffer,
          name: `user@${rpId}`,
          displayName: `User on ${rpId}`,
        },
        pubKeyCredParams: [
          { alg: -7, type: "public-key" }, // ES256
          { alg: -257, type: "public-key" }, // RS256
        ],
        authenticatorSelection: {
          userVerification: "preferred",
          residentKey: "preferred",
        },
        timeout: 60000,
        attestation: "direct",
      },
    })) as PublicKeyCredential | null;

    if (!credential) {
      return {
        success: false,
        log: {
          timestamp: startTime,
          type: "create",
          rpId,
          status: "error",
          message: "Credential creation was cancelled or failed",
        },
      };
    }

    // Extract credential data
    const response = credential.response as AuthenticatorAttestationResponse;
    const credentialId = arrayBufferToBase64(credential.rawId);

    // Extract AAGUID from authenticator data
    const authenticatorData = response.getAuthenticatorData();
    const aaguid = extractAAGUID(authenticatorData);

    // Get authenticator name
    const authenticatorName = await getAuthenticatorName(aaguid);

    // Save passkey data to cookie
    const passkeyData: PasskeyData = {
      id: credentialId,
      rpId,
      displayName: `User on ${rpId}`,
      aaguid,
      authenticatorName,
      createdAt: getCurrentTimestamp(),
    };

    addPasskey(passkeyData);

    return {
      success: true,
      log: {
        timestamp: startTime,
        type: "create",
        rpId,
        status: "success",
        message: `Passkey created successfully with ${authenticatorName}`,
        details: {
          credentialId,
          aaguid,
          authenticatorName,
        },
      },
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);

    return {
      success: false,
      log: {
        timestamp: startTime,
        type: "create",
        rpId,
        status: "error",
        message: `Failed to create passkey: ${errorMessage}`,
        details: error,
      },
    };
  }
}

// Get passkey (authentication)
export async function getPasskey(
  rpId: string
): Promise<{ success: boolean; log: LogEntry }> {
  const startTime = getCurrentTimestamp();

  try {
    // Generate random challenge
    const challenge = generateRandomBytes(32) as Uint8Array;

    // Get credentials
    const credential = (await navigator.credentials.get({
      publicKey: {
        challenge: challenge.buffer as ArrayBuffer,
        rpId,
        userVerification: "preferred",
        timeout: 60000,
      },
    })) as PublicKeyCredential | null;

    if (!credential) {
      return {
        success: false,
        log: {
          timestamp: startTime,
          type: "get",
          rpId,
          status: "error",
          message: "Authentication was cancelled or failed",
        },
      };
    }

    // Extract credential data
    const credentialId = arrayBufferToBase64(credential.rawId);

    return {
      success: true,
      log: {
        timestamp: startTime,
        type: "get",
        rpId,
        status: "success",
        message: `Authentication successful`,
        details: {
          credentialId,
        },
      },
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);

    return {
      success: false,
      log: {
        timestamp: startTime,
        type: "get",
        rpId,
        status: "error",
        message: `Failed to authenticate: ${errorMessage}`,
        details: error,
      },
    };
  }
}

// Check if WebAuthn is supported
export function isWebAuthnSupported(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.PublicKeyCredential !== "undefined"
  );
}
