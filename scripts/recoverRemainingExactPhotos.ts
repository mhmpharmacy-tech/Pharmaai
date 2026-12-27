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

const GENERIC_TOKENS = new Set([
  'the', 'and', 'for', 'with', 'plus', 'tab', 'tablet', 'tablets', 'cap', 'capsule', 'capsules',
  'ml', 'mg', 'mcg', 'iu', 'sol', 'solution', 'oral', 'topical', 'shelf', 'drop', 'drops',
  'syrup', 'cream', 'gel', 'amp', 'inj', 'vial', 'susp', 'suspension', 'spray', 'shampoo',
  'oint', 'ointment', 'supp', 'softgel', 'powder', 'liquid', 'lotion', 'serum', 'sachet',
  'inf', 'bottle', 'plastic', 'glass', 'coated', 'film', 'delayed', 'extended', 'release',
  'multi', 'purpose', 'extra', 'care', 'oil', 'extract',
]);

function normalizeTokens(s: string): string[] {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .split(' ')
    .filter((t) => t.length >= 2 && !GENERIC_TOKENS.has(t));
}

function extractStrengthNumbers(s?: string): string[] {
  if (!s) return [];
  return [...s.toLowerCase().matchAll(/\d+(?:\.\d+)?/g)].map((m) => m[0]);
}

function extractVolumesMl(s: string): number[] {
  const volumes: number[] = [];
  const norm = s.toLowerCase().replace(/,/g, '');
  for (const m of norm.matchAll(/(\d+(?:\.\d+)?)\s*(?:ml|cc|میلی\s*لیتر|ميلي\s*ليتر|سی\s*سی)/g)) {
    volumes.push(Math.round(Number(m[1])));
  }
  for (const m of norm.matchAll(/(?:^|[^a-z0-9])(\d+(?:\.\d+)?)\s*(?:l|lit|liter|litre|لیتر)(?:$|[^a-z])/g)) {
    volumes.push(Math.round(Number(m[1]) * 1000));
  }
  // Ignore common concentration denominators like "5 mL" when paired with "mg/5ml"
  const filtered = volumes.filter((v) => v > 0);
  return [...new Set(filtered)];
}

function extractExplicitPackVolumeMl(s: string): number[] {
  // Remove strength denominators like "100mg/5ml", "250mg-5ml", "5 ml" immediately after "/"
  const stripped = s
    .toLowerCase()
    .replace(/,/g, '')
    .replace(/\d+(?:\.\d+)?\s*(?:mg|mcg|g|iu|meq)\s*(?:\/|-)\s*\d+(?:\.\d+)?\s*(?:ml|cc)/g, ' ')
    .replace(/\/\s*\d+(?:\.\d+)?\s*(?:ml|cc)/g, ' ');
  return extractVolumesMl(stripped);
}

const MAKER_STOPWORDS = new Set([
  'داروسازی', 'دارو', 'پخش', 'کارخانه', 'شرکت', 'لابراتوار', 'لابراتوارهای', 'تولید', 'گروه',
  'ایران', 'ایرانیان', 'صنایع', 'شیمیایی', 'دارویی', 'سهامی', 'عام', 'خاص', 'آرایشی', 'بهداشتی',
  'فرآورده', 'های', 'تزریقی', 'بازرگانی', 'گسترش', 'سلامت', 'درمان', 'طبیعی', 'گیاهی', 'پزشکی',
  'مکمل', 'غذایی', 'دانش', 'بنیان', 'توسعه', 'مجتمع', 'موسسه', 'مؤسسه', 'بین', 'المللی',
  'طبق', 'فهرست', 'منبع', 'لیبل', 'دارنده', 'پروانه', 'و', 'در', 'با', 'از', 'به',
]);

function extractMakerCoreTokens(maker?: string): string[] {
  if (!maker) return [];
  return normFa(maker)
    .replace(/[()\-–—/,.:;]+/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !MAKER_STOPWORDS.has(w));
}

function makersMatch(rowMaker?: string, candidateMaker?: string): boolean {
  const rToks = extractMakerCoreTokens(rowMaker);
  if (!rToks.length) return false;
  const cNorm = normFa(candidateMaker ?? '');
  const cToks = extractMakerCoreTokens(candidateMaker);
  if (!cToks.length) return false;
  // Require strict overlap on distinctive manufacturer tokens
  return rToks.every((t) => cToks.includes(t) || (t.length >= 4 && cNorm.includes(t)));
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
  if (/قطره/.test(f)) return /drop|قطره/.test(t) && !/syrup|شربت|tablet|قرص|capsule|کپسول|shampoo|شامپو|cream|کرم/.test(t);
  if (/شربت|مایع/.test(f)) return /syrup|liquid|elixir|suspension|شربت|مایع/.test(t) && !/drop|قطره|tablet|tab\b|قرص|capsule|cap\b|کپسول|spray|اسپری/.test(t);
  if (/قرص/.test(f)) return /\btab\b|\btablet\b|\btablets\b|[-_]tab[-_]|[-_]tablet|قرص/.test(t) && !/capsule|کپسول|syrup|شربت|drop|قطره|amp|آمپول|vial|ویال/.test(t);
  if (/کپسول/.test(f)) return /\bcap\b|\bcapsule\b|\bcapsules\b|softgel|[-_]cap[-_]|[-_]capsule|کپسول/.test(t) && !/tablet|قرص|syrup|شربت|drop|قطره|amp|آمپول/.test(t);
  if (/شامپو/.test(f)) return /shampoo|شامپو/.test(t);
  if (/کرم/.test(f)) return /cream|کرم/.test(t) && !/shampoo|شامپو|gel\b|ژل|lotion|لوسیون|ointment|پماد/.test(t);
  if (/پماد/.test(f)) return /oint|پماد/.test(t) && !/cream|کرم|gel\b|ژل|drop|قطره/.test(t);
  if (/ژل/.test(f)) return /\bgel\b|[-_]gel[-_]|[-_]gel$|ژل/.test(t) && !/softgel|cream|کرم|shampoo|شامپو/.test(t);
  if (/اسپری/.test(f)) return /spray|inhaler|اسپری/.test(t);
  if (/محلول/.test(f)) return /solution|\bsol\b|[-_]sol[-_]|liquid|lotion|محلول/.test(t);
  if (/سرم/.test(f)) return /serum|سرم/.test(t);
  if (/سوسپانسیون/.test(f)) return /susp|سوسپانسیون/.test(t) && !/tablet|قرص|capsule|کپسول/.test(t);
  if (/شیاف/.test(f)) return /supp|شیاف/.test(t);
  if (/آمپول/.test(f)) return /\bamp\b|ampoul|[-_]amp[-_]|آمپول/.test(t);
  if (/ویال/.test(f)) return /vial|ویال/.test(t);
  if (/ساشه/.test(f)) return /sachet|ساشه/.test(t);
  return true;
}

const KEY_VARIANT_MODIFIERS: ReadonlyArray<[string, RegExp]> = [
  ['forte', /\bforte?\b|فورته?|فورت/i],
  ['plus', /\bplus\b|پلاس/i],
  ['kids', /\b(kid|kids|child|children|pediatric|junior|baby|infant)\b|کودک|اطفال|نوزاد|بچه/i],
  ['extra', /\bextra\b|اکسترا/i],
  ['sr', /\b(sr|xr|er|mr|cr|dr|la|retard|sustained|extended|modified)\b|پیوسته|آهسته|تغییریافته/i],
  ['hct', /\bhct\b|hydrochlorothiazide|هیدروکلروتیازید/i],
  ['ultra', /\bultra\b|اولترا/i],
  ['max', /\bmax\b|مکس/i],
];

function extractModifiers(text: string): Set<string> {
  const normalized = normFa(text).replace(/[-_]+/g, ' ');
  const found = new Set<string>();
  for (const [key, re] of KEY_VARIANT_MODIFIERS) {
    if (re.test(normalized)) found.add(key);
  }
  return found;
}

function modifiersCompatible(rowText: string, candidateText: string): boolean {
  const a = extractModifiers(rowText);
  const b = extractModifiers(candidateText);
  for (const k of a) if (!b.has(k)) return false;
  for (const k of b) if (!a.has(k)) return false;
  return true;
}

function extractStrengthTokensWithUnits(s?: string): string[] {
  if (!s) return [];
  const norm = s.toLowerCase().replace(/,/g, '').replace(/\s+/g, ' ');
  return [...norm.matchAll(/(\d+(?:\.\d+)?)\s*(mg|mcg|g|iu|ml|%|u|meq)(?:\s*\/\s*(\d+(?:\.\d+)?)\s*(ml|l|g))?/g)]
    .map((m) => (m[3] && m[4] ? `${m[1]}${m[2]}/${m[3]}${m[4]}` : `${m[1]}${m[2]}`));
}

const EXTRA_MODIFIERS: ReadonlyArray<[string, RegExp]> = [
  ['delay', /\bdelay\b|وقفه\s*دهنده|تاخیری|تأخیری/i],
  ['vitA', /\bvitamin\s*a\b|ویتامین\s*آ\b|آ\s*و\s*د/i],
  ['vitD', /\bvitamin\s*d\b|ویتامین\s*(?:د|دی|d3?|d)/i],
  ['vitE', /\bvitamin\s*e\b|ویتامین\s*(?:ای|e)/i],
  ['vitC', /\bvitamin\s*c\b|ویتامین\s*(?:ث|سی|c)/i],
  ['vitB', /\bvitamin\s*b\b|ویتامین\s*(?:ب|بی|b\d+)/i],
];

function extraModifiersCompatible(rowText: string, candidateText: string): boolean {
  const aText = normFa(rowText).replace(/[-_]+/g, ' ');
  const bText = normFa(candidateText).replace(/[-_]+/g, ' ');
  for (const [, re] of EXTRA_MODIFIERS) {
    if (re.test(aText) !== re.test(bText)) return false;
  }
  return true;
}

function volumeCompatible(rowVolumeMl: number | undefined, candidateText: string): boolean {
  if (!rowVolumeMl) return true;
  const candVols = extractExplicitPackVolumeMl(candidateText);
  if (!candVols.length) return true;
  return candVols.includes(rowVolumeMl);
}

function scoreCandidateSlug(row: ObservedCatalogAddition, slug: string): number {
  const s = slug.toLowerCase();
  const brandTokens = normalizeTokens(row.brand);
  if (!brandTokens.length) return -1;

  // Reject if URL already looks like a totally different form
  if (!formKeywordMatch(row.form, s)) return -1;

  // Reject mismatched variant modifiers (e.g., Forte vs regular, Kids vs adult, HCT vs plain, delay, vitamin letter)
  const rowText = `${row.brand} ${row.brandFa} ${row.variant ?? ''} ${row.form}`;
  if (!modifiersCompatible(rowText, s)) return -1;
  if (!extraModifiersCompatible(rowText, s)) return -1;

  // Reject explicit conflicting pack volume in slug (e.g. 250 mL vs 500 mL or 1 L)
  if (!volumeCompatible(row.volumeMl, s)) return -1;

  // All primary brand tokens must appear in slug
  let matched = 0;
  for (const tok of brandTokens) {
    if (tok.length >= 3 && s.includes(tok)) matched++;
  }
  const required = brandTokens.filter((t) => t.length >= 3);
  if (!required.length) return -1;
  if (matched < required.length) return -1;

  // Avoid matching solely on a single ultra-generic word like "vitamin"
  if (required.length === 1 && required[0] === 'vitamin') return -1;

  let score = matched * 10;

  // Strength number check (if row specifies strength, prefer matching number)
  const sNums = extractStrengthNumbers(row.strength);
  for (const n of sNums) {
    const clean = n.replace('.', '-');
    if (new RegExp(`(^|[^0-9])${n.replace('.', '\\.')}([^0-9]|$)`).test(s) || s.includes(`-${clean}-`)) {
      score += 8;
    } else {
      // Reject mismatched strength on exact drug or photo items
      if (row.productType === 'دارو' || row.source === 'photo') return -1;
      score -= 4;
    }
  }

  // Volume match bonus
  if (row.volumeMl) {
    const slugVols = extractExplicitPackVolumeMl(s);
    if (slugVols.includes(row.volumeMl)) {
      score += 10;
    } else if (row.source === 'photo') {
      return -1;
    }
  }

  // Bonus if manufacturer token appears in slug
  for (const mt of extractMakerCoreTokens(row.labelCompany)) {
    if (mt.length >= 4 && s.includes(mt)) score += 3;
  }

  // Prefer shorter, cleaner slugs (avoid combo/different variants)
  score -= Math.floor(s.length / 40);
  return score;
}

async function main() {
  const missing = OBSERVED_CATALOG_ADDITIONS.filter((r) => !r.packagePhotoUrl);
  console.log(`Auditing ${missing.length} missing-photo entries...`);

  const dySitemaps = [
    'https://www.darooyab.ir/sitemap1.xml',
    'https://www.darooyab.ir/sitemap2.xml',
    'https://www.darooyab.ir/sitemap3.xml',
    'https://www.darooyab.ir/sitemap4.xml',
  ];
  console.log('Downloading darukade.com/sitemap.xml & darooyab.ir/sitemap1-4.xml...');
  const [dkRes, ...dyResList] = await Promise.all([
    fetch('https://darukade.com/sitemap.xml', { headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(45000) }),
    ...dySitemaps.map((url) =>
      fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(60000) }).catch(() => null),
    ),
  ]);
  const dkXml = await dkRes.text();
  const dyXmlParts = await Promise.all(dyResList.map((r) => (r && r.ok ? r.text() : Promise.resolve(''))));

  const dkProducts = [...dkXml.matchAll(/<loc>(https:\/\/darukade\.com\/products\/[^/]+\/([^<]+-(\d+)))<\/loc>/gi)]
    .map((m) => ({ url: decodeHtml(m[1]), slug: m[2], pid: m[3] }));

  const dySeen = new Set<string>();
  const dyProducts: Array<{ url: string; bid: string; slug: string }> = [];
  for (const xml of dyXmlParts) {
    for (const m of xml.matchAll(/<loc>(https:\/\/www\.darooyab\.ir\/B-(\d+)\/([^<]+))<\/loc>/gi)) {
      const url = decodeHtml(m[1]);
      if (dySeen.has(url)) continue;
      dySeen.add(url);
      dyProducts.push({ url, bid: m[2], slug: m[3] });
    }
  }

  console.log(`Indexed ${dkProducts.length} Darukade products & ${dyProducts.length} unique Darooyab products`);

  // Fast pre-filter index by 4-letter prefix token to avoid O(N*M) slowdown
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

  // Process all missing entries (including checking if Darukade missing entries have exact Darooyab matches)
  const targets = missing;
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

      // Score Darukade candidates (skip self URL)
      const rankedDk = [...dkCandidates]
        .filter((c) => c.url !== row.sourceUrl)
        .map((c) => ({ c, score: scoreCandidateSlug(row, c.slug) }))
        .filter((x) => x.score >= 10)
        .sort((a, b) => b.score - a.score)
        .slice(0, 5);

      // Score Darooyab candidates (skip self URL)
      const rankedDy = [...dyCandidates]
        .filter((c) => c.url !== row.sourceUrl)
        .map((c) => ({ c, score: scoreCandidateSlug(row, c.slug) }))
        .filter((x) => x.score >= 16)
        .sort((a, b) => b.score - a.score)
        .slice(0, 6);

      let found = false;

      const rowText = `${row.brand} ${row.brandFa} ${row.variant ?? ''} ${row.form}`;
      const rowStrengthUnits = extractStrengthTokensWithUnits(row.strength);

      // Try Darukade first for photo/supplement/OTC items
      for (const { c } of rankedDk) {
        try {
          const res = await fetch(c.url, { headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(10000) });
          if (!res.ok) continue;
          const html = await res.text();
          const meta = extractDarukadePhoto(html, c.pid);
          if (!meta) continue;
          const hay = normFa(`${meta.name} ${meta.brand} ${c.slug}`);
          // Double-check brand/name consistency
          const rowTok = normFa(row.brandFa.split(' ')[0]);
          const enTok = normalizeTokens(row.brand)[0] ?? '';
          if (rowTok.length >= 3 && !hay.includes(rowTok) && enTok.length >= 4 && !hay.includes(enTok)) {
            continue;
          }
          // Check form, variant modifiers, vitamin letters, and explicit pack volume against fetched page metadata
          if (!formKeywordMatch(row.form, `${meta.name} ${c.slug}`)) continue;
          if (!modifiersCompatible(rowText, `${meta.name} ${c.slug}`)) continue;
          if (!extraModifiersCompatible(rowText, `${meta.name} ${c.slug}`)) continue;
          if (!volumeCompatible(row.volumeMl, `${meta.name} ${c.slug}`)) continue;
          // Reject mismatched strength on drug/photo items
          if ((row.productType === 'دارو' || row.source === 'photo') && rowStrengthUnits.length) {
            const metaStrengths = extractStrengthNumbers(meta.name);
            const rowNums = extractStrengthNumbers(row.strength);
            if (rowNums.some((n) => !metaStrengths.includes(n))) continue;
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
            matchedMeta: `${meta.brand} | ${meta.name}`,
            via: 'darukade',
          });
          found = true;
          break;
        } catch {}
      }

      if (!found) {
        // Try Darooyab exact sister listings (only if exact manufacturer, form, modifiers, volume, and strength match!)
        for (const { c } of rankedDy) {
          try {
            const res = await fetch(c.url, { headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(10000) });
            if (!res.ok) continue;
            const html = await res.text();
            const meta = extractDarooyabPhoto(html);
            if (!meta) continue;

            // Verify form, variant modifiers, vitamin letters, and explicit pack volume against page title/metadata
            if (!formKeywordMatch(row.form, `${meta.en} ${meta.fa}`)) continue;
            if (!modifiersCompatible(rowText, `${meta.en} ${meta.fa} ${c.slug}`)) continue;
            if (!extraModifiersCompatible(rowText, `${meta.en} ${meta.fa} ${c.slug}`)) continue;
            if (!volumeCompatible(row.volumeMl, `${meta.en} ${meta.fa} ${c.slug}`)) continue;

            // Strict strength check so we never attach another strength's box
            const rowStrengths = extractStrengthNumbers(row.strength);
            const metaStrengths = extractStrengthNumbers(meta.en);
            if (rowStrengths.length && rowStrengths.some((n) => !metaStrengths.includes(n))) continue;

            if (row.labelCompany) {
              if (!makersMatch(row.labelCompany, meta.maker)) continue;
            } else {
              // Without manufacturer info on row, require Persian name stem match too
              const rowFaStem = normFa(row.brandFa.split(' ')[0]);
              if (rowFaStem.length >= 3 && !normFa(meta.fa).includes(rowFaStem)) continue;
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
