import {
  decryptWithKey,
  encryptWithKey,
  loadHexKeyFromEnv,
} from "@/utils/crypto/aes-gcm";

export function encryptSlackToken(plain: string): string {
  return encryptWithKey(plain, loadHexKeyFromEnv("SLACK_TOKEN_ENCRYPTION_KEY"));
}

export function decryptSlackToken(payload: string): string {
  return decryptWithKey(
    payload,
    loadHexKeyFromEnv("SLACK_TOKEN_ENCRYPTION_KEY"),
  );
}
