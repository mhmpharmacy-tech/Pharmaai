import fs from 'node:fs';
import path from 'node:path';
import { OBSERVED_CATALOG_ADDITIONS, type ObservedCatalogAddition } from '../src/data/observedCatalogAdditions';
import { SOURCE_CATEGORIES, productsForDirectoryNode } from '../src/data/sourceCategoryCoverage';

const OUTPUT_PATH = path.resolve(process.cwd(), 'src/data/verifiedDarukadeExpansion.json');
const ALLOWED_PHOTO_RE = /^https:\/\/statics\.darukade\.com\/Images\/Products\/\d+\.jpg$/;
const CONCURRENCY = 8;
const MAX_PER_CATEGORY = 4;
const MAX_CATEGORIES = 60;

function decodeHtml(str: string): string {
  return str
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&apos;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

const FORM_RULES: Array<[RegExp, string]> = [
  [/کرم|cream/i, 'کرم'],
  [/سرم|serum/i, 'سرم'],
  [/ژل|gel/i, 'ژل'],
  [/فوم|foam/i, 'فوم'],
  [/لوسیون|lotion/i, 'لوسیون'],
  [/شامپو|shampoo/i, 'شامپو'],
  [/تونر|toner/i, 'تونر'],
  [/میسلار|micellar/i, 'میسلار واتر'],
  [/شیر پاک کن|cleansing milk/i, 'شیر پاک کن'],
  [/اسکراب|scrub/i, 'اسکراب'],
  [/ماسک|mask/i, 'ماسک'],
  [/روغن|oil/i, 'روغن'],
  [/بالم|balm/i, 'بالم'],
  [/اسپری|spray/i, 'اسپری'],
  [/صابون|soap/i, 'صابون'],
  [/پد|pad/i, 'پد'],
  [/محلول|solution/i, 'محلول'],
  [/قرص جوشان|effervescent/i, 'قرص جوشان'],
  [/قرص|tablet/i, 'قرص'],
  [/کپسول نرم|softgel/i, 'کپسول نرم'],
  [/کپسول|capsule/i, 'کپسول'],
  [/پودر|powder/i, 'پودر'],
  [/شربت|syrup/i, 'شربت'],
  [/قطره|drop/i, 'قطره'],
  [/ساشه|sachet/i, 'ساشه'],
  [/دستگاه|monitor|scale|thermometer/i, 'دستگاه'],
  [/جوراب|sock|stocking/i, 'جوراب طبی'],
  [/بالش|pillow/i, 'بالش طبی'],
  [/کمربند|belt|brace|support/i, 'ساپورت ارتوپدی'],
];

function inferForm(faName: string, slug: string): string {
  for (const [re, label] of FORM_RULES) {
    if (re.test(faName) || re.test(slug)) return label;
  }
  return 'فرآورده بهداشتی';
}

function inferSectionAndType(url: string): {
  directorySection: NonNullable<ObservedCatalogAddition['directorySection']>;
  productType: ObservedCatalogAddition['productType'];
} {
  if (url.includes('/medical-equipment-') || url.includes('/orthopedic-')) {
    return { directorySection: 'devices', productType: 'تجهیزات پزشکی' };
  }
  if (url.includes('/supplement-')) {
    if (/sport|protein|creatine|gainer|amino|bcaa|l-carnitine|glutamine|pre-workout|energy/i.test(url)) {
      return { directorySection: 'sports', productType: 'مکمل' };
    }
    return { directorySection: 'nutrition', productType: 'مکمل' };
  }
  if (url.includes('/kids-') || url.includes('/baby-') || url.includes('/mother-')) {
    return { directorySection: 'children', productType: 'بهداشتی' };
  }
  return { directorySection: 'care', productType: 'بهداشتی' };
}

async function main() {
  const existingProductIds = new Set<string>();
  const existingIds = new Set<string>();
  for (const r of OBSERVED_CATALOG_ADDITIONS) {
    existingIds.add(r.id);
    if (r.source === 'darukade' && r.sourceUrl) {
      const pid = r.sourceUrl.match(/-(\d+)(?:\/|\?|$)/)?.[1];
      if (pid) existingProductIds.add(pid);
    }
  }

  // Pick clean empty Darukade category pages without complex query filters.
  const emptyNodes = SOURCE_CATEGORIES.darukade.filter((n) => {
    if (productsForDirectoryNode(n.id).length > 0) return false;
    const u = new URL(n.url);
    return u.pathname.startsWith('/products/') && u.pathname.split('/').filter(Boolean).length === 2 && !u.search;
  });

  // Deduplicate by URL and cap at MAX_CATEGORIES for clean speed + size.
  const uniqueNodes = [] as typeof emptyNodes;
  const seenUrls = new Set<string>();
  for (const n of emptyNodes) {
    if (seenUrls.has(n.url)) continue;
    seenUrls.add(n.url);
    uniqueNodes.push(n);
    if (uniqueNodes.length >= MAX_CATEGORIES) break;
  }

  console.log(`Scanning ${uniqueNodes.length} empty Darukade category pages (out of ${emptyNodes.length} clean empty nodes)...`);

  const results: ObservedCatalogAddition[] = [];
  let idx = 0;

  async function worker() {
    while (idx < uniqueNodes.length) {
      const node = uniqueNodes[idx++];
      try {
        const res = await fetch(node.url, {
          headers: { 'User-Agent': 'Mozilla/5.0' },
          signal: AbortSignal.timeout(12000),
        });
        if (!res.ok) continue;
        const html = await res.text();
        const groupSlug = new URL(node.url).pathname.split('/').filter(Boolean)[1];
        const linkRe = new RegExp(`\\/products\\/${groupSlug}\\/[a-z0-9-]+-(\\d+)`, 'gi');
        const candidates: Array<{ path: string; pid: string }> = [];
        const seenPath = new Set<string>();
        for (const m of html.matchAll(linkRe)) {
          const p = m[0].replace(/\/$/, '');
          const pid = m[1];
          if (seenPath.has(p) || existingProductIds.has(pid)) continue;
          seenPath.add(p);
          candidates.push({ path: p, pid });
        }

        let added = 0;
        for (const c of candidates) {
          if (added >= MAX_PER_CATEGORY) break;
          const id = 'library-darukade-' + c.pid;
          if (existingIds.has(id) || existingProductIds.has(c.pid)) continue;

          const fullUrl = 'https://darukade.com' + c.path;
          const pRes = await fetch(fullUrl, {
            headers: { 'User-Agent': 'Mozilla/5.0' },
            signal: AbortSignal.timeout(12000),
          });
          if (!pRes.ok) continue;
          const pHtml = await pRes.text();

          const ldBlocks = [...pHtml.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]);
          let prodName = '';
          let prodBrand = '';
          let prodImg = '';
          for (const block of ldBlocks) {
            try {
              const json = JSON.parse(block.trim()) as {
                '@type'?: string;
                name?: string;
                brand?: string | { name?: string };
                image?: string | string[];
              };
              if (json['@type'] !== 'Product') continue;
              prodName = decodeHtml(String(json.name ?? ''));
              prodBrand = decodeHtml(typeof json.brand === 'string' ? json.brand : String(json.brand?.name ?? ''));
              const rawImg = Array.isArray(json.image) ? json.image[0] : json.image;
              if (typeof rawImg === 'string') prodImg = rawImg.trim();
            } catch {}
          }

          if (!prodName || !ALLOWED_PHOTO_RE.test(prodImg) || !prodImg.includes(c.pid)) continue;

          // Verify photo HTTP 200
          try {
            const head = await fetch(prodImg, { method: 'HEAD', signal: AbortSignal.timeout(8000) });
            if (!head.ok) continue;
          } catch {
            continue;
          }

          const { directorySection, productType } = inferSectionAndType(fullUrl);
          const slugPart = c.path.split('/').pop() ?? '';
          const form = inferForm(prodName, slugPart);
          const volMatch = slugPart.match(/(\d+(?:\.\d+)?)-ml\b/i) ?? prodName.match(/(\d+(?:\.\d+)?)\s*(?:میلی\s*لیتر|ml|mL)/);
          const volumeMl = volMatch ? Number(volMatch[1]) : undefined;
          const validVol = volumeMl && Number.isFinite(volumeMl) && volumeMl > 0 && volumeMl <= 5000 ? volumeMl : undefined;

          existingIds.add(id);
          existingProductIds.add(c.pid);
          results.push({
            id,
            source: 'darukade',
            sourceUrl: fullUrl,
            packagePhotoUrl: prodImg,
            productType,
            directorySection,
            publicListingNodes: [node.id],
            brand: prodBrand || slugPart.replace(/-\d+$/, '').replace(/-/g, ' ').slice(0, 48),
            brandFa: prodName,
            form,
            ...(validVol ? { volumeMl: validVol } : {}),
            variant: node.label,
          });
          added++;
        }
      } catch {}
      if (idx % 10 === 0 || idx === uniqueNodes.length) {
        console.log(`Progress: ${idx}/${uniqueNodes.length} categories (added ${results.length} items)`);
      }
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));

  results.sort((a, b) => a.id.localeCompare(b.id));
  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(results, null, 2) + '\n', 'utf8');

  console.log(JSON.stringify({ totalAdded: results.length, uniqueCategoriesFilled: new Set(results.flatMap((r) => r.publicListingNodes ?? [])).size, outputPath: OUTPUT_PATH }, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
