import fs from 'node:fs';
import path from 'node:path';
import { OBSERVED_CATALOG_ADDITIONS } from '../src/data/observedCatalogAdditions';

const DAROOYAB_PHOTO_RE = /^https:\/\/www\.darooyab\.ir\/Content\/BrandMultimedia\/image\/[A-Za-z0-9._%()-]+\.(?:webp|jpg|jpeg|png)$/i;
const OUTPUT_PATH = path.resolve(process.cwd(), 'src/data/darooyabRecoveredPhotos.json');
const CONCURRENCY = 10;

function decodeHtmlEntities(value: string): string {
  return value
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&apos;/gi, "'");
}

function extractDarooyabCandidates(html: string): string[] {
  const rawMatches = [
    ...html.matchAll(/https?:\/\/(?:www\.)?darooyab\.ir\/Content\/BrandMultimedia\/image\/[^"'<>\\]+/gi),
    ...html.matchAll(/["'](\/Content\/BrandMultimedia\/image\/[^"'<>\\]+)["']/gi),
  ];

  const seen = new Set<string>();
  const candidates: string[] = [];

  for (const match of rawMatches) {
    const raw = decodeHtmlEntities((match[1] ?? match[0]).trim());
    if (!raw) continue;
    try {
      const resolved = new URL(raw, 'https://www.darooyab.ir');
      resolved.protocol = 'https:';
      resolved.hostname = 'www.darooyab.ir';
      const href = resolved.href;
      if (!DAROOYAB_PHOTO_RE.test(href)) continue;
      if (seen.has(href)) continue;
      seen.add(href);
      candidates.push(href);
    } catch {
      // Skip malformed URLs
    }
  }

  // Prefer front-of-pack photos (_f_) when multiple multimedia images exist.
  candidates.sort((a, b) => {
    const aFront = /_f[_\d.]/i.test(a) ? 0 : 1;
    const bFront = /_f[_\d.]/i.test(b) ? 0 : 1;
    return aFront - bFront;
  });

  return candidates;
}

async function fetchDarooyabPhoto(
  id: string,
  sourceUrl: string,
): Promise<{ id: string; url: string | null; reason?: string; extraSample?: string }> {
  try {
    const res = await fetch(sourceUrl, {
      headers: { 'User-Agent': 'Mozilla/5.0' },
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) return { id, url: null, reason: `page-${res.status}` };
    const html = await res.text();
    const candidates = extractDarooyabCandidates(html);
    if (!candidates.length) {
      const anyMultimedia = html.match(/BrandMultimedia\/[^"'<>\\]{0,80}/i)?.[0];
      return { id, url: null, reason: 'no-brand-multimedia-image', extraSample: anyMultimedia };
    }

    for (const candidate of candidates.slice(0, 4)) {
      try {
        const head = await fetch(candidate, {
          method: 'HEAD',
          signal: AbortSignal.timeout(10000),
        });
        const ct = head.headers.get('content-type') ?? '';
        if (head.ok && ct.startsWith('image/')) {
          return { id, url: candidate };
        }
      } catch {
        // Try next candidate
      }
    }

    return { id, url: null, reason: 'image-head-failed', extraSample: candidates[0] };
  } catch (err) {
    return { id, url: null, reason: err instanceof Error ? err.name : 'error' };
  }
}

async function main() {
  const existing: Record<string, string> = fs.existsSync(OUTPUT_PATH)
    ? JSON.parse(fs.readFileSync(OUTPUT_PATH, 'utf8'))
    : {};
  const recovered = new Map<string, string>(Object.entries(existing));

  const targets = OBSERVED_CATALOG_ADDITIONS.filter(
    (r) => r.source === 'darooyab' && r.sourceUrl && !r.packagePhotoUrl && !recovered.has(r.id),
  );

  console.log(`Existing recovered: ${recovered.size}. Checking remaining ${targets.length} Darooyab product pages...`);

  const failures = new Map<string, number>();
  const samples: string[] = [];
  let index = 0;

  async function worker() {
    while (index < targets.length) {
      const current = targets[index++];
      const result = await fetchDarooyabPhoto(current.id, current.sourceUrl!);
      if (result.url) {
        recovered.set(result.id, result.url);
      } else {
        const key = result.reason ?? 'unknown';
        failures.set(key, (failures.get(key) ?? 0) + 1);
        if (result.extraSample && samples.length < 15) {
          samples.push(result.extraSample);
        }
      }
      if ((index % 100) === 0 || index === targets.length) {
        console.log(`Progress: ${index}/${targets.length} (total found ${recovered.size})`);
      }
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));

  const sorted = Object.fromEntries(
    [...recovered.entries()].sort(([a], [b]) => a.localeCompare(b)),
  );
  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(sorted, null, 2) + '\n', 'utf8');

  console.log(
    JSON.stringify(
      {
        checked: targets.length,
        recovered: recovered.size,
        failures: Object.fromEntries(failures.entries()),
        extraSamples: samples,
        outputPath: OUTPUT_PATH,
      },
      null,
      2,
    ),
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
