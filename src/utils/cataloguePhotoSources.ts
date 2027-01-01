/** Reviewed external URLs are explicit, not a new wildcard domain permission. */
const ALLOWED_PHOTO_PATTERNS = [
  /^https:\/\/statics\.darukade\.com\/Images\/Products\/\d+\.jpg$/,
  /^https:\/\/www\.darooyab\.ir\/Content\/BrandMultimedia\/image\/[A-Za-z0-9._%()-]+\.(?:webp|jpg|jpeg|png)$/i,
];
const EXACT_EXTERNAL_PACKAGE_PHOTOS = new Map<string, string>([
  [
    "https://www.tosandarou.com/wp-content/uploads/2026/08/Brimonidin-1-464x1024.png",
    "06260783900636"
  ],
  [
    "https://www.darooyab.ir/Content/BrandMultimedia/image/4e7c1366-5019-439b-8824-37eb43d431a6_metronid_33_11zon.webp",
    "06260349410470"
  ],
  [
    "https://www.darooyab.ir/Content/BrandMultimedia/image/a91cacc7-f67e-4c56-bbb5-fc0d900dfc3d_ibop_28_11zon.webp",
    "06260349400150"
  ],
  [
    "https://www.darooyab.ir/Content/BrandMultimedia/image/00d055ae-04b2-4b45-bd64-75f7d0d1349e_aceta_2_11zon.webp",
    "06260349410159"
  ],
  ["https://anoushapharma.com/wp-content/uploads/2025/10/azpin250-1.webp", "06260713900552"],
  ["https://anoushapharma.com/wp-content/uploads/2025/10/azpin500-1.webp", "06260713900569"],
  ["https://hannanpharm.com/wp-content/uploads/2021/04/3.jpg", "06260597600289"],
  ["https://safamed.ir/wp-content/uploads/2024/02/DSCF7247_1-copy1-1.jpg", "04710636640186"],
  ["https://exir.co.ir/wp-content/uploads/2025/04/ONDANSETRON-SYRUP.jpg", "06260153098550"],
  ["https://www.jaber-pharma.com/fa-IR/DouranPortal/5206/15479/Modules/Media/Download/1c1622e7-6123-4c93-962d-21d08f2a6f5d", "06260155763425"],
  ["https://www.darooyab.ir/Content/BrandMultimedia/image/793eab06-5df5-4579-afe1-6593574452d6_hydrocor2_26_11zon.webp", "06260349400099"],
  ["https://www.darooyab.ir/Content/BrandMultimedia/image/a77e9bc8-437a-486a-8ddb-a2e1495328ce_hemodia2.webp", "06260349400136"],
  ["https://www.darooyab.ir/Content/BrandMultimedia/image/0aa4d929-8a22-46e9-8cd1-6c59f35b98b6_hemodia1.webp", "06260349400129"],
  ["https://www.darooyab.ir/Content/BrandMultimedia/image/c0c99777-9d4a-4ccd-bec0-64337956dc79_hemodia_25_11zon.webp", "06260349400143"],
  ["https://exir.co.ir/wp-content/uploads/2025/05/Indomethacin-25-exir.jpg", "06260153031625"],
  ["https://www.darooyab.ir/Content/BrandMultimedia/image/f142cd56-069a-4ed6-93e8-dfff2107d08f_gelycine.webp", "06260156850018"],
  ["https://www.darooyab.ir/Content/BrandMultimedia/image/9dac19b7-7804-4ed5-bd3a-2dfe9db7bd0d_sodim-7.5_26_11zon.webp", "06260156850575"],
  ["https://www.darooyab.ir/Content/BrandMultimedia/image/2dc9741a-dae4-4d5a-8e52-a8e68c6f2240_4798%20-%20Magnum%20-%20Benfozin_24_11zon.webp", "06269470803694"],
  ["https://alborzdarouco.com/wp-content/uploads/2025/09/679412688-Alborz-darou-349-copy-scaled.jpg", "06260152420215"],
  ["https://www.darooyab.ir/Content/BrandMultimedia/image/ed0f4fb1-7f9a-4fc5-b914-20921683eef5_i%20uric.webp", "06268055703886"],
  ["https://www.darooyab.ir/Content/BrandMultimedia/image/1ca694b6-b996-4507-856c-3a9239bd4519_5378%20-%20MyVitamins%20-%20Coconut%20Collagen_51_11zon.webp", "06269470802451"],
  ["https://www.darooyab.ir/Content/BrandMultimedia/image/ee8a776c-ea6a-4bc5-ba69-31342579e1aa_4662%20-%20Magnum%20-%20L%20Carnitine_8_11zon.webp", "06269470801751"],
  ["https://www.darooyab.ir/Content/BrandMultimedia/image/f0488df3-e92b-4f5e-a5ca-10239b35ab1b_3910%20-%20Magnum%20-%20Chrom%20200_1_11zon.webp", "06269470804813"],
  ["https://alborzdarouco.com/wp-content/uploads/2025/09/Alborz-darou-343-copy-2-2048x2048.jpg", "06260152420222"],
  ["https://ofoghdarou.com/_m/fccb5aec87a50cc0.webp", "06269470803472"],
  ["https://ofoghdarou.com/_m/13ef76fdcbfd0dc2.webp", "06269470802567"],
  ["https://ofoghdarou.com/_m/aa1944e4cc5ecfb1-480.webp", "06269470803779"],
  ["https://ofoghdarou.com/_m/8bb2ce7a340a4dc0.webp", "06269470803793"],
  ["https://ofoghdarou.com/_m/3dfecaac3fc95459.webp", "06269470803816"],
  ["https://hakimtejarat.com/fa/wp-content/uploads/2023/06/H.T.S-CynaCare-30-Caps.jpg", "06263543700057"],
  ["https://hakimtejarat.com/fa/wp-content/uploads/2020/01/LiverAid.jpg", "06263543700026"],
  ["https://hakimtejarat.com/fa/wp-content/uploads/2023/06/Hakim-Tejarat-Sahand-Donna-Care-30-Capsules.jpg", "06263543700194"],
  ["https://ofoghdarou.com/_m/85cc16ca22d4263d-1193.webp", "06269470800389"],
  ["https://ofoghdarou.com/_m/c300d2d0a432b156-1193.webp", "06269470800396"],
  ["https://hakimtejarat.com/fa/wp-content/uploads/2023/06/Hakim-Tejarat-Sahand-Anty-Dia-30-Caps.jpg", "06263543700064"],
  ["https://www.darooyab.ir/Content/BrandMultimedia/image/b18346d4-5ea5-4dde-b08c-288c69c8cd52_omper20_47_11zon.webp", "06260094353053"],
  ["https://morvabon.com/wp-content/uploads/2026/08/%D8%A2%D9%81%DB%8C%D8%B3-%D8%A8%D9%84%DB%8C%DA%86%DB%8C%D9%86%DA%AF-%D9%BE%D8%B1%D9%88-%D9%85%D8%B1%D9%88%D8%A7%D8%A8%D9%86-Morva-Bleach-Office-Pro-Morvabon-scaled.webp", "06269533000916"]
]);

export function isSafeCataloguePhotoUrl(url?: string): boolean {
  return Boolean(url && (ALLOWED_PHOTO_PATTERNS.some(pattern => pattern.test(url)) || EXACT_EXTERNAL_PACKAGE_PHOTOS.has(url)));
}

export function isVerifiedCataloguePhotoUrl(url?: string, gtin?: string): boolean {
  return Boolean(url && (/^https:\/\/statics\.darukade\.com\/Images\/Products\/\d+\.jpg$/.test(url) || (!!gtin && EXACT_EXTERNAL_PACKAGE_PHOTOS.get(url) === gtin)));
}
