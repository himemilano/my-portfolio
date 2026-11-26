// ============================================================
// VIP案件データの暗号化スクリプト
// ------------------------------------------------------------
// 使い方:
//   VIP_PASSWORD='お客様用パスワード' node scripts/encrypt-vip.mjs vip-source.json
//
// vip-source.json は Property の配列（src/data/properties.ts と同じ形）。
// 出力された JSON を src/data/properties-vip.json に上書きすると、
// サイト上でそのパスワードで解錠できるようになります。
// パスワードはこのスクリプトにもリポジトリにも保存されません。
// ============================================================

import { webcrypto as crypto } from "node:crypto";
import { readFileSync } from "node:fs";

const password = process.env.VIP_PASSWORD;
const sourcePath = process.argv[2];

if (!password) {
  console.error("環境変数 VIP_PASSWORD を設定してください。");
  process.exit(1);
}
if (!sourcePath) {
  console.error("暗号化する JSON ファイルのパスを指定してください。");
  process.exit(1);
}

const items = JSON.parse(readFileSync(sourcePath, "utf8"));
if (!Array.isArray(items)) {
  console.error("JSON は物件の配列である必要があります。");
  process.exit(1);
}

const enc = new TextEncoder();
const salt = crypto.getRandomValues(new Uint8Array(16));
const iv = crypto.getRandomValues(new Uint8Array(12));

const keyMaterial = await crypto.subtle.importKey(
  "raw",
  enc.encode(password),
  "PBKDF2",
  false,
  ["deriveKey"]
);
const key = await crypto.subtle.deriveKey(
  { name: "PBKDF2", salt, iterations: 150000, hash: "SHA-256" },
  keyMaterial,
  { name: "AES-GCM", length: 256 },
  false,
  ["encrypt"]
);
const cipherBuffer = await crypto.subtle.encrypt(
  { name: "AES-GCM", iv },
  key,
  enc.encode(JSON.stringify(items))
);

const toB64 = (bytes) => Buffer.from(bytes).toString("base64");
console.log(
  JSON.stringify(
    { salt: toB64(salt), iv: toB64(iv), data: toB64(new Uint8Array(cipherBuffer)) },
    null,
    2
  )
);
