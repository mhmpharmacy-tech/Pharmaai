import fs from 'node:fs';
import path from 'node:path';
import { OBSERVED_CATALOG_ADDITIONS, type ObservedCatalogAddition } from '../src/data/observedCatalogAdditions';

const OUTPUT_PATH = path.resolve(process.cwd(), 'src/data/crossSourceRecoveredPhotos.json');
const REPORT_PATH = path.resolve(process.cwd(), '.playwright-cli/photo-match-audit.json');

const DARUKADE_PHOTO_RE = /^https:\/\/statics\.darukade\.com\/Images\/Products\/\d+\.jpg$/;
const DAROOYAB_PHOTO_RE = /^https:\/\/www\.darooyab\.ir\/Content\/BrandMultimedia\/image\/[A-Za-z0-9._%()-]+\.(?:webp|jpg|jpeg|png)$/i;

const CONCURRENCY = 10;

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

function normalizeTokens(s: string): string[] {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .split(' ')
    .filter((t) => t.length >= 2 && !['the', 'and', 'for', 'with', 'plus', 'tab', 'tablet', 'cap', 'capsule', 'ml', 'mg', 'mcg', 'iu', 'sol', 'solution', 'oral', 'topical', 'shelf', 'drop', 'drops', 'syrup', 'cream', 'gel', 'amp', 'inj', 'vial', 'susp', 'suspension', 'spray', 'shampoo', 'oint', 'ointment', 'supp'].includes(t));
}

function extractStrengthNumbers(s?: string): string[] {
  if (!s) return [];
  return [...s.toLowerCase().matchAll(/\d+(?:\.\d+)?/g)].map((m) => m[0]);
}

function extractDarukadePhoto(html: string, pid: string): { url: string; name: string; brand: string } | null {
  const ldBlocks = [...html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]);
  for (const block of ldBlocks) {
    try {
      const json = JSON.parse(block.trim()) as {
        '@type'?: string;
        name?: string;
        brand?: string | { name?: string };
        image?: string | string[];
      };
      if (json['@type'] !== 'Product') continue;
      const rawImg = Array.isArray(json.image) ? json.image[0] : json.image;
      if (typeof rawImg === 'string' && DARUKADE_PHOTO_RE.test(rawImg.trim()) && rawImg.includes(pid)) {
        return {
          url: rawImg.trim(),
          name: decodeHtml(String(json.name ?? '')),
          brand: decodeHtml(typeof json.brand === 'string' ? json.brand : String(json.brand?.name ?? '')),
        };
      }
    } catch {}
  }
  const og = html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i)?.[1]?.trim();
  if (og && DARUKADE_PHOTO_RE.test(og) && og.includes(pid)) {
    const h1 = decodeHtml(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1]?.replace(/<[^>]+>/g, ' ') ?? '');
    return { url: og, name: h1, brand: '' };
  }
  return null;
}

function extractDarooyabPhoto(html: string): { url: string; en: string; fa: string; maker: string } | null {
  const rawMatches = [
    ...html.matchAll(/https?:\/\/(?:www\.)?darooyab\.ir\/Content\/BrandMultimedia\/image\/[^"'<>\\]+/gi),
    ...html.matchAll(/["'](\/Content\/BrandMultimedia\/image\/[^"'<>\\]+)["']/gi),
  ];
  const candidates: string[] = [];
  const seen = new Set<string>();
  for (const match of rawMatches) {
    const raw = decodeHtml(match[1] ?? match[0]);
    try {
      const u = new URL(raw, 'https://www.darooyab.ir');
      u.protocol = 'https:';
      u.hostname = 'www.darooyab.ir';
      if (DAROOYAB_PHOTO_RE.test(u.href) && !seen.has(u.href)) {
        seen.add(u.href);
        candidates.push(u.href);
      }
    } catch {}
  }
  candidates.sort((a, b) => (/_f[_\d.]/i.test(a) ? 0 : 1) - (/_f[_\d.]/i.test(b) ? 0 : 1));
  if (!candidates.length) return null;

  const metaDesc = decodeHtml(
    html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i)?.[1] ?? '',
  );
  const parts = metaDesc.split('|').map((s) => s.trim());
  return { url: candidates[0], en: parts[0] ?? '', fa: parts[1] ?? '', maker: parts[2] ?? '' };
}

function normFa(s: string): string {
  return s
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/\u200c/g, ' ')
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

function formKeywordMatch(rowForm: string, slugOrTitle: string): boolean {
  const f = normFa(rowForm);
  const t = normFa(slugOrTitle);
  if (/شربت|مایع/.test(f)) return /syrup|liquid|oral|elixir|شربت|مایع|محلول/.test(t);
  if (/قطره/.test(f)) return /drop|قطره/.test(t);
  if (/قرص/.test(f)) return /tab|tablet|قرص/.test(t);
  if (/کپسول/.test(f)) return /cap|capsule|softgel|کپسول/.test(t);
  if (/شامپو/.test(f)) return /shampoo|شامپو/.test(t);
  if (/کرم/.test(f)) return /cream|کرم/.test(t);
  if (/پماد/.test(f)) return /oint|پماد/.test(t);
  if (/ژل/.test(f)) return /gel|ژل/.test(t);
  if (/اسپری/.test(f)) return /spray|inhaler|اسپری/.test(t);
  if (/محلول/.test(f)) return /solution|sol|liquid|lotion|محلول/.test(t);
  if (/سرم/.test(f)) return /serum|سرم/.test(t);
  if (/سوسپانسیون/.test(f)) return /susp|سوسپانسیون/.test(t);
  if (/شیاف/.test(f)) return /supp|شیاف/.test(t);
  if (/آمپول/.test(f)) return /amp|آمپول/.test(t);
  if (/ویال/.test(f)) return /vial|ویال/.test(t);
  if (/ساشه/.test(f)) return /sachet|ساشه/.test(t);
  return true;
}

function scoreCandidateSlug(row: ObservedCatalogAddition, slug: string): number {
  const s = slug.toLowerCase();
  const brandTokens = normalizeTokens(row.brand);
  if (!brandTokens.length) return -1;

  // Reject if URL already looks like a totally different form
  if (!formKeywordMatch(row.form, s)) return -1;

  // All primary brand tokens must appear in slug
  let matched = 0;
  for (const tok of brandTokens) {
    if (tok.length >= 3 && s.includes(tok)) matched++;
  }
  const required = brandTokens.filter((t) => t.length >= 3);
  if (!required.length) return -1;
  if (matched < required.length) return -1;

  let score = matched * 10;

  // Strength number check (if row specifies strength, prefer matching number)
  const sNums = extractStrengthNumbers(row.strength);
  for (const n of sNums) {
    const clean = n.replace('.', '-');
    if (new RegExp(`(^|[^0-9])${n.replace('.', '\\.')}([^0-9]|$)`).test(s) || s.includes(`-${clean}-`)) {
      score += 8;
    } else {
      // Penalize mismatched strength on exact drug items
      if (row.productType === 'دارو') return -1;
      score -= 4;
    }
  }

  // Volume match bonus
  if (row.volumeMl) {
    if (new RegExp(`(^|[^0-9])${row.volumeMl}([^0-9]|$)`).test(s)) {
      score += 6;
    } else if (row.source === 'photo') {
      score -= 2;
    }
  }

  // Prefer shorter, cleaner slugs (avoid combo/different variants)
  score -= Math.floor(s.length / 40);
  return score;
}

async function main() {
  const missing = OBSERVED_CATALOG_ADDITIONS.filter((r) => !r.packagePhotoUrl);
  console.log(`Auditing ${missing.length} missing-photo entries...`);

  console.log('Downloading darukade.com/sitemap.xml & darooyab.ir/sitemap1.xml...');
  const [dkRes, dyRes] = await Promise.all([
    fetch('https://darukade.com/sitemap.xml', { headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(30000) }),
    fetch('https://www.darooyab.ir/sitemap1.xml', { headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(30000) }),
  ]);
  const [dkXml, dyXml] = await Promise.all([dkRes.text(), dyRes.text()]);

  const dkProducts = [...dkXml.matchAll(/<loc>(https:\/\/darukade\.com\/products\/[^/]+\/([^<]+-(\d+)))<\/loc>/gi)]
    .map((m) => ({ url: decodeHtml(m[1]), slug: m[2], pid: m[3] }));
  const dyProducts = [...dyXml.matchAll(/<loc>(https:\/\/www\.darooyab\.ir\/B-(\d+)\/([^<]+))<\/loc>/gi)]
    .map((m) => ({ url: decodeHtml(m[1]), bid: m[2], slug: m[3] }));

  console.log(`Indexed ${dkProducts.length} Darukade products & ${dyProducts.length} Darooyab products`);

  // Fast pre-filter index by 3-letter prefix token to avoid O(N*M) slowdown
  const dkByToken = new Map<string, typeof dkProducts>();
  const dyByToken = new Map<string, typeof dyProducts>();
  const addIdx = <T extends { slug: string }>(map: Map<string, T[]>, item: T) => {
    const words = item.slug.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length >= 4);
    const seen = new Set<string>();
    for (const w of words) {
      const key = w.slice(0, 4);
      if (seen.has(key)) continue;
      seen.add(key);
      const list = map.get(key) ?? [];
      list.push(item);
      map.set(key, list);
    }
  };
  for (const p of dkProducts) addIdx(dkByToken, p);
  for (const p of dyProducts) addIdx(dyByToken, p);

  const recovered: Record<string, string> = {};
  const audit: Array<{
    id: string;
    source: string;
    brand: string;
    brandFa: string;
    form: string;
    strength?: string;
    matchedUrl: string;
    matchedPhoto: string;
    matchedMeta: string;
    via: 'darukade' | 'darooyab';
  }> = [];

  // Process `photo` (43) + `darooyab` (480) entries (24 darukade are already verified NOImage)
  const targets = missing.filter((r) => r.source !== 'darukade');
  let index = 0;

  async function worker() {
    while (index < targets.length) {
      const row = targets[index++];
      const tokens = normalizeTokens(row.brand).filter((t) => t.length >= 4);
      if (!tokens.length) continue;

      // Pick the rarest prefix token for candidate lookup
      const dkCandidates = new Set<(typeof dkProducts)[number]>();
      const dyCandidates = new Set<(typeof dyProducts)[number]>();

      let bestDkList: typeof dkProducts | undefined;
      let bestDyList: typeof dyProducts | undefined;
      for (const t of tokens) {
        const key = t.slice(0, 4);
        const l1 = dkByToken.get(key);
        if (l1 && (!bestDkList || l1.length < bestDkList.length)) bestDkList = l1;
        const l2 = dyByToken.get(key);
        if (l2 && (!bestDyList || l2.length < bestDyList.length)) bestDyList = l2;
      }
      for (const p of bestDkList ?? []) dkCandidates.add(p);
      for (const p of bestDyList ?? []) dyCandidates.add(p);

      // Score Darukade candidates
      const rankedDk = [...dkCandidates]
        .map((c) => ({ c, score: scoreCandidateSlug(row, c.slug) }))
        .filter((x) => x.score >= 10)
        .sort((a, b) => b.score - a.score)
        .slice(0, 4);

      // Score Darooyab candidates (skip self URL)
      const rankedDy = [...dyCandidates]
        .filter((c) => c.url !== row.sourceUrl)
        .map((c) => ({ c, score: scoreCandidateSlug(row, c.slug) }))
        .filter((x) => x.score >= 16)
        .sort((a, b) => b.score - a.score)
        .slice(0, 3);

      let found = false;

      // Try Darukade first for photo/supplement/OTC items
      for (const { c } of rankedDk) {
        try {
          const res = await fetch(c.url, { headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(10000) });
          if (!res.ok) continue;
          const html = await res.text();
          const meta = extractDarukadePhoto(html, c.pid);
          if (!meta) continue;
          // Double-check brand/name consistency on `photo` items
          const hay = normFa(meta.name + ' ' + meta.brand + ' ' + c.slug);
          const rowTok = normFa(row.brandFa.split(' ')[0]);
          const enTok = normalizeTokens(row.brand)[0] ?? '';
          if (rowTok.length >= 3 && !hay.includes(rowTok) && enTok.length >= 4 && !hay.includes(enTok)) {
            continue;
          }
          const head = await fetch(meta.url, { method: 'HEAD', signal: AbortSignal.timeout(8000) });
          if (!head.ok) continue;
          recovered[row.id] = meta.url;
          audit.push({
            id: row.id,
            source: row.source,
            brand: row.brand,
            brandFa: row.brandFa,
            form: row.form,
            strength: row.strength,
            matchedUrl: c.url,
            matchedPhoto: meta.url,
            matchedMeta: `${meta.brand} | ${meta.name}`,
            via: 'darukade',
          });
          found = true;
          break;
        } catch {}
      }

      if (!found) {
        // Try Darooyab exact sister listings (only if exact manufacturer or Persian name matches!)
        for (const { c } of rankedDy) {
          try {
            const res = await fetch(c.url, { headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(10000) });
            if (!res.ok) continue;
            const html = await res.text();
            const meta = extractDarooyabPhoto(html);
            if (!meta) continue;

            // Strict manufacturer & strength check so we never attach another company's box
            const rowStrengths = extractStrengthNumbers(row.strength);
            const metaStrengths = extractStrengthNumbers(meta.en);
            if (rowStrengths.length && rowStrengths.some((n) => !metaStrengths.includes(n))) continue;

            if (row.labelCompany) {
              const makerToks = normFa(row.labelCompany).replace(/داروسازی|شرکت|لابراتوار|تولید|گروه|ایران/g, '').trim().split(' ').filter((w) => w.length >= 3);
              const metaMaker = normFa(meta.maker);
              if (makerToks.length && !makerToks.some((t) => metaMaker.includes(t))) continue;
            }

            const head = await fetch(meta.url, { method: 'HEAD', signal: AbortSignal.timeout(8000) });
            const ct = head.headers.get('content-type') ?? '';
            if (!head.ok || !ct.startsWith('image/')) continue;

            recovered[row.id] = meta.url;
            audit.push({
              id: row.id,
              source: row.source,
              brand: row.brand,
              brandFa: row.brandFa,
              form: row.form,
              strength: row.strength,
              matchedUrl: c.url,
              matchedPhoto: meta.url,
              matchedMeta: `${meta.en} | ${meta.fa} | ${meta.maker}`,
              via: 'darooyab',
            });
            found = true;
            break;
          } catch {}
        }
      }

      if ((index % 50) === 0 || index === targets.length) {
        console.log(`Progress: ${index}/${targets.length} (recovered ${Object.keys(recovered).length})`);
      }
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));

  const sorted = Object.fromEntries(Object.entries(recovered).sort(([a], [b]) => a.localeCompare(b)));
  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(sorted, null, 2) + '\n', 'utf8');
  fs.mkdirSync(path.dirname(REPORT_PATH), { recursive: true });
  fs.writeFileSync(REPORT_PATH, JSON.stringify(audit, null, 2) + '\n', 'utf8');

  const bySource: Record<string, number> = {};
  const byVia: Record<string, number> = {};
  for (const a of audit) {
    bySource[a.source] = (bySource[a.source] ?? 0) + 1;
    byVia[a.via] = (byVia[a.via] ?? 0) + 1;
  }
  console.log(JSON.stringify({ checked: targets.length, recovered: Object.keys(sorted).length, bySource, byVia, outputPath: OUTPUT_PATH }, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
