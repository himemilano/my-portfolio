// ============================================================
// 取り扱い物件データ（公開分）
// ------------------------------------------------------------
// 新しい物件を載せるときは、このファイルに1件追加するだけです。
// 写真は public/properties/ フォルダに置き、ファイル名を
// images に書いてください（例: "uji-house-1.jpg"）。
// 英語の項目（titleEn など）も埋めると、英語表示に切り替わります。
// 空のままにしておくと、サイトには「公開中の物件はありません」
// と表示されます。
//
//
// 高額物件はここには書きません。VIP案件は暗号化した別ファイル
// （src/data/properties-vip.json）に保管し、パスワードを入れた
// お客様だけがブラウザ上で解錠して見られる仕組みです。
// VIP案件の追加・パスワード変更は Muse に依頼してください。
// ============================================================

export interface Property {
id: string; // 物件を区別する名前（半角英数字）例: "uji-house-1"
title: string; // 例: "宇治市木幡 中古戸建"
titleEn?: string; // 例: "Detached House in Kohata, Uji"
price: string; // 例: "2,480万円"
priceEn?: string; // 例: "JPY 24,800,000"
location: string; // 例: "京都府宇治市木幡"
locationEn?: string; // 例: "Kohata, Uji, Kyoto"
layout: string; // 間取り 例: "3LDK"
area: string; // 例: "土地 152.3㎡ / 建物 98.5㎡"
areaEn?: string; // 例: "Land 152.3 sqm / Building 98.5 sqm"
status: "販売中" | "商談中" | "成約済み";
statusEn?: "For Sale" | "In Negotiation" | "Sold";
description: string; // 物件の説明（2〜3文）
descriptionEn?: string;
images: string[]; // public/properties/ 内の写真ファイル名
features?: string[]; // 例: ["駐車場2台", "南向き", "リフォーム済"]
featuresEn?: string[];
}

export const properties: Property[] = [
// 例（この形で追加します）:
// {
// id: "uji-house-1",
// title: "宇治市木幡 中古戸建",
// titleEn: "Detached House in Kohata, Uji",
// price: "2,480万円",
// priceEn: "JPY 24,800,000",
// location: "京都府宇治市木幡",
// locationEn: "Kohata, Uji, Kyoto",
// layout: "3LDK",
// area: "土地 152.3㎡ / 建物 98.5㎡",
// areaEn: "Land 152.3 sqm / Building 98.5 sqm",
// status: "販売中",
// statusEn: "For Sale",
// description: "落ち着いた住宅地の一戸建てです。……",
// descriptionEn: "A detached house in a quiet residential area...",
// images: ["uji-house-1-1.jpg", "uji-house-1-2.jpg"],
// features: ["駐車場2台", "南向き"],
// featuresEn: ["Parking for 2 cars", "South-facing"],
//},
];
