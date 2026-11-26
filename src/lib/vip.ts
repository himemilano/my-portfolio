// ============================================================
// VIP案件の解錠（ブラウザ側）
// ------------------------------------------------------------
// VIP物件データは AES-GCM で暗号化された JSON として保管され、
// お客様が入力したパスワードから鍵を作ってブラウザ内でのみ
// 復号します。パスワード自体はサイトのどこにも保存されません。
// 暗号化ファイルの作成は scripts/encrypt-vip.mjs で行います。
// ============================================================

import type { Property } from "../data/properties";

export interface EncryptedVipData {
  salt: string; // base64
  iv: string; // base64
  data: string; // base64 (AES-GCM ciphertext)
}

function base64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

export async function decryptVipProperties(
  encrypted: EncryptedVipData,
  password: string
): Promise<Property[]> {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    enc.encode(password),
    "PBKDF2",
    false,
    ["deriveKey"]
  );
  const key = await crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: base64ToBytes(encrypted.salt) as BufferSource,
      iterations: 150000,
      hash: "SHA-256",
    },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    false,
    ["decrypt"]
  );
  const plainBuffer = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: base64ToBytes(encrypted.iv) as BufferSource },
    key,
    base64ToBytes(encrypted.data) as BufferSource
  );
  const text = new TextDecoder().decode(plainBuffer);
  return JSON.parse(text) as Property[];
}
