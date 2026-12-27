import fs from 'node:fs';
import path from 'node:path';
import { OBSERVED_CATALOG_ADDITIONS } from '../src/data/observedCatalogAdditions';

const ALLOWED_PHOTO_RE = /^https:\/\/statics\.darukade\.com\/Images\/Products\/\d+\.jpg$/;
const OUTPUT_PATH = path.resolve(process.cwd(), 'src/data/darukadeRecoveredPhotos.json');
const CONCURRENCY = 10;

const KNOWN_BROKEN_IDS = new Set(['library-darukade-21981']);

function extractCandidatePhotoUrl(html: string): string | null {
  const og1 = html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i)?.[1];
  if (og1 && ALLOWED_PHOTO_RE.test(og1.trim())) return og1.trim();

  const og2 = html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i)?.[1];
  if (og2 && ALLOWED_PHOTO_RE.test(og2.trim())) return og2.trim();

  const ldMatch = html.match(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/i)?.[1];
  if (ldMatch) {
    try {
      const parsed = JSON.parse(ldMatch) as { image?: string | string[] };
      const img = Array.isArray(parsed.image) ? parsed.image[0] : parsed.image;
      if (typeof img === 'string' && ALLOWED_PHOTO_RE.test(img.trim())) {
        return img.trim();
      }
    } catch {
      // Ignore malformed JSON-LD
    }
  }

  return null;
}

async function fetchProductPhoto(
  id: string,
  sourceUrl: string,
): Promise<{ id: string; url: string | null; reason?: string }> {
  const pid = sourceUrl.match(/-(\d+)(?:\?.*)?$/)?.[1];
  if (!pid) return { id, url: null, reason: 'no-product-id' };

  try {
    const res = await fetch(sourceUrl, {
      headers: { 'User-Agent': 'Mozilla/5.0' },
      signal: AbortSignal.timeout(12000),
    });
    if (!res.ok) return { id, url: null, reason: `page-${res.status}` };
    const html = await res.text();
    const photoUrl = extractCandidatePhotoUrl(html);
    if (!photoUrl) return { id, url: null, reason: 'no-og-image' };
    if (!photoUrl.includes(pid)) return { id, url: null, reason: 'id-mismatch' };

    const head = await fetch(photoUrl, {
      method: 'HEAD',
      signal: AbortSignal.timeout(10000),
    });
    if (!head.ok) return { id, url: null, reason: `image-${head.status}` };

    return { id, url: photoUrl };
  } catch (err) {
    return { id, url: null, reason: err instanceof Error ? err.name : 'error' };
  }
}

async function main() {
  const targets = OBSERVED_CATALOG_ADDITIONS.filter(
    (r) =>
      r.source === 'darukade' &&
      r.sourceUrl &&
      (!r.packagePhotoUrl || KNOWN_BROKEN_IDS.has(r.id)),
  );

  console.log(`Checking ${targets.length} Darukade product pages...`);

  const recovered = new Map<string, string>();
  const failures = new Map<string, number>();
  let index = 0;

  async function worker() {
    while (index < targets.length) {
      const current = targets[index++];
      const result = await fetchProductPhoto(current.id, current.sourceUrl!);
      if (result.url) {
        recovered.set(result.id, result.url);
      } else {
        const key = result.reason ?? 'unknown';
        failures.set(key, (failures.get(key) ?? 0) + 1);
      }
      if ((index % 50) === 0 || index === targets.length) {
        console.log(`Progress: ${index}/${targets.length} (found ${recovered.size})`);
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
