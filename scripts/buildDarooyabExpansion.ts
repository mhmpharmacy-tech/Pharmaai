import fs from 'node:fs';
import path from 'node:path';
import { OBSERVED_CATALOG_ADDITIONS, type ObservedCatalogAddition } from '../src/data/observedCatalogAdditions';
import { DAROOYAB_RECOGNITION_PRODUCTS } from '../src/data/darooyabRecognitionBatch';
import { DAROOYAB_PUBLIC_PRODUCT_FACTS } from '../src/data/darooyabPublicFacts';

const OUTPUT_PATH = path.resolve(process.cwd(), 'src/data/verifiedDarooyabExpansion.json');
const DAROOYAB_PHOTO_RE = /^https:\/\/www\.darooyab\.ir\/Content\/BrandMultimedia\/image\/[A-Za-z0-9._%()-]+\.(?:webp|jpg|jpeg|png)$/i;
const CONCURRENCY = 8;
const MAX_PER_GENERIC = 3;

// Essential high-frequency clinical generics focused on underrepresented Martindale groups.
const TARGET_GENERICS: Array<{ slug: string; ingredient: string; fallbackGroup?: number }> = [
  // dy-1: Analgesics, NSAIDs & Antipyretics
  { slug: 'Diclofenac', ingredient: 'Diclofenac' },
  { slug: 'Naproxen', ingredient: 'Naproxen' },
  { slug: 'Meloxicam', ingredient: 'Meloxicam' },
  { slug: 'Celecoxib', ingredient: 'Celecoxib' },
  { slug: 'Mefenamic-Acid', ingredient: 'Mefenamic Acid' },
  { slug: 'Indomethacin', ingredient: 'Indomethacin' },
  // dy-2: Anthelmintics
  { slug: 'Albendazole', ingredient: 'Albendazole' },
  { slug: 'Mebendazole', ingredient: 'Mebendazole' },
  { slug: 'Niclosamide', ingredient: 'Niclosamide' },
  // dy-6: Antiepileptics
  { slug: 'Gabapentin', ingredient: 'Gabapentin' },
  { slug: 'Pregabalin', ingredient: 'Pregabalin' },
  { slug: 'Levetiracetam', ingredient: 'Levetiracetam' },
  { slug: 'Lamotrigine', ingredient: 'Lamotrigine' },
  { slug: 'Carbamazepine', ingredient: 'Carbamazepine' },
  { slug: 'Topiramate', ingredient: 'Topiramate' },
  // dy-8: Antigout
  { slug: 'Colchicine', ingredient: 'Colchicine' },
  { slug: 'Febuxostat', ingredient: 'Febuxostat' },
  // dy-11: Antimigraine
  { slug: 'Sumatriptan', ingredient: 'Sumatriptan' },
  { slug: 'Rizatriptan', ingredient: 'Rizatriptan' },
  { slug: 'Zolmitriptan', ingredient: 'Zolmitriptan' },
  // dy-12: Antimuscarinics
  { slug: 'Hyoscine', ingredient: 'Hyoscine' },
  { slug: 'Oxybutynin', ingredient: 'Oxybutynin' },
  { slug: 'Tolterodine', ingredient: 'Tolterodine' },
  // dy-13: Antineoplastics
  { slug: 'Methotrexate', ingredient: 'Methotrexate' },
  { slug: 'Tamoxifen', ingredient: 'Tamoxifen' },
  { slug: 'Letrozole', ingredient: 'Letrozole' },
  { slug: 'Capecitabine', ingredient: 'Capecitabine' },
  // dy-14: Antiprotozoals
  { slug: 'Metronidazole', ingredient: 'Metronidazole' },
  { slug: 'Tinidazole', ingredient: 'Tinidazole' },
  // dy-15: Antivirals
  { slug: 'Acyclovir', ingredient: 'Acyclovir' },
  { slug: 'Valacyclovir', ingredient: 'Valacyclovir' },
  { slug: 'Oseltamivir', ingredient: 'Oseltamivir' },
  // dy-16: Sedatives, Hypnotics & Antipsychotics
  { slug: 'Quetiapine', ingredient: 'Quetiapine' },
  { slug: 'Risperidone', ingredient: 'Risperidone' },
  { slug: 'Olanzapine', ingredient: 'Olanzapine' },
  { slug: 'Zolpidem', ingredient: 'Zolpidem' },
  { slug: 'Alprazolam', ingredient: 'Alprazolam' },
  { slug: 'Clonazepam', ingredient: 'Clonazepam' },
  // dy-17: Blood products / Hematologics
  { slug: 'Ferrous-Sulfate', ingredient: 'Ferrous Sulfate' },
  { slug: 'Folic-Acid', ingredient: 'Folic Acid' },
  { slug: 'Tranexamic-Acid', ingredient: 'Tranexamic Acid' },
  // dy-21: Antidotes / Chelators
  { slug: 'Naloxone', ingredient: 'Naloxone' },
  { slug: 'Deferasirox', ingredient: 'Deferasirox' },
  // dy-24: Corticosteroids
  { slug: 'Prednisolone', ingredient: 'Prednisolone' },
  { slug: 'Dexamethasone', ingredient: 'Dexamethasone' },
  { slug: 'Betamethasone', ingredient: 'Betamethasone' },
  { slug: 'Hydrocortisone', ingredient: 'Hydrocortisone' },
  { slug: 'Mometasone', ingredient: 'Mometasone' },
  // dy-25: Cough suppressants, expectorants & decongestants
  { slug: 'Dextromethorphan', ingredient: 'Dextromethorphan' },
  { slug: 'Guaifenesin', ingredient: 'Guaifenesin' },
  { slug: 'Ambroxol', ingredient: 'Ambroxol' },
  { slug: 'Bromhexine', ingredient: 'Bromhexine' },
  { slug: 'Diphenhydramine', ingredient: 'Diphenhydramine' },
  // dy-28 / dy-55: Parkinson's / Dopaminergics
  { slug: 'Pramipexole', ingredient: 'Pramipexole' },
  { slug: 'Ropinirole', ingredient: 'Ropinirole' },
  { slug: 'Amantadine', ingredient: 'Amantadine' },
  // dy-34: Immunosuppressants
  { slug: 'Mycophenolate-Mofetil', ingredient: 'Mycophenolate Mofetil' },
  { slug: 'Tacrolimus', ingredient: 'Tacrolimus' },
  { slug: 'Cyclosporine', ingredient: 'Cyclosporine' },
  // dy-35: Local anesthetics
  { slug: 'Lidocaine', ingredient: 'Lidocaine' },
  // dy-36: Muscle relaxants
  { slug: 'Methocarbamol', ingredient: 'Methocarbamol' },
  { slug: 'Tizanidine', ingredient: 'Tizanidine' },
  { slug: 'Baclofen', ingredient: 'Baclofen' },
  // dy-39: Vitamins / Nutritional agents
  { slug: 'Cholecalciferol', ingredient: 'Cholecalciferol' },
  { slug: 'Vitamin-B12', ingredient: 'Vitamin B12' },
  // dy-46: Sex hormones
  { slug: 'Progesterone', ingredient: 'Progesterone' },
  { slug: 'Estradiol', ingredient: 'Estradiol' },
  { slug: 'Drospirenone', ingredient: 'Drospirenone' },
  // dy-54: Dementia
  { slug: 'Memantine', ingredient: 'Memantine' },
  { slug: 'Rivastigmine', ingredient: 'Rivastigmine' },
  { slug: 'Donepezil', ingredient: 'Donepezil' },
  // dy-52: Herbal
  { slug: 'Silymarin', ingredient: 'Silymarin' },
  { slug: 'Valerian', ingredient: 'Valerian' },
];

function decodeHtml(str: string): string {
  return str
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&apos;/gi, "'")
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const FORM_RULES: Array<[RegExp, string]> = [
  [/قرص\s*پیوسته\s*رهش|قرص\s*آهسته\s*رهش|\bSR\b|\bER\b|\bXR\b|\bCR\b/i, 'قرص پیوسته‌رهش'],
  [/قرص\s*جویدنی|chewable/i, 'قرص جویدنی'],
  [/قرص\s*زیر\s*زبانی|sublingual/i, 'قرص زیرزبانی'],
  [/قرص\s*جوشان|effervescent/i, 'قرص جوشان'],
  [/قرص\s*واژینال/i, 'قرص واژینال'],
  [/قرص|\btab(let)?\b/i, 'قرص'],
  [/کپسول\s*نرم|soft\s*gel/i, 'کپسول نرم'],
  [/کپسول|\bcap(sule)?\b/i, 'کپسول'],
  [/شربت|\bsyrup\b/i, 'شربت'],
  [/سوسپانسیون|\bsusp/i, 'سوسپانسیون خوراکی'],
  [/قطره\s*چشمی|ophthalmic/i, 'قطره چشمی'],
  [/قطره\s*گوشی|otic/i, 'قطره گوشی'],
  [/قطره|\bdrop/i, 'قطره'],
  [/اسپری\s*بینی|nasal\s*spray/i, 'اسپری بینی'],
  [/اسپری\s*استنشاقی|inhaler/i, 'اسپری استنشاقی'],
  [/اسپری|\bspray\b/i, 'اسپری'],
  [/پماد\s*چشمی/i, 'پماد چشمی'],
  [/پماد|\boint/i, 'پماد موضعی'],
  [/کرم\s*واژینال/i, 'کرم واژینال'],
  [/کرم|\bcream\b/i, 'کرم موضعی'],
  [/ژل\s*واژینال/i, 'ژل واژینال'],
  [/ژل|\bgel\b/i, 'ژل'],
  [/شیاف|\bsupp/i, 'شیاف'],
  [/آمپول|\bamp/i, 'آمپول'],
  [/ویال|\bvial/i, 'ویال تزریقی'],
  [/سرنگ\s*آماده|prefilled/i, 'سرنگ آماده تزریق'],
  [/ساشه|\bsachet/i, 'ساشه'],
  [/شامپو|\bshampoo/i, 'شامپو'],
  [/محلول\s*خوراکی|oral\s*solution/i, 'محلول خوراکی'],
  [/محلول\s*موضعی/i, 'محلول موضعی'],
  [/محلول\s*تزریقی|inj/i, 'محلول تزریقی'],
  [/پچ|برچسب\s*پوستی|\bpatch\b/i, 'برچسب پوستی'],
];

function inferForm(faText: string, enText: string): string | null {
  for (const [re, label] of FORM_RULES) {
    if (re.test(faText) || re.test(enText)) return label;
  }
  return null;
}

function extractStrength(enText: string): string | undefined {
  const m = enText.match(/(\d+(?:\.\d+)?(?:\s*\/\s*\d+(?:\.\d+)?)?\s*(?:mcg|mg|g|IU|U|%|mmol|mEq)(?:\s*\/\s*(?:\d+(?:\.\d+)?\s*)?(?:mL|ml|L|dose|5mL))?)/i);
  if (!m) return undefined;
  return m[1].replace(/\s+/g, ' ').replace(/\bml\b/gi, 'mL').trim();
}

function extractVolumeMl(faText: string, enText: string): number | undefined {
  const m = enText.match(/(\d+(?:\.\d+)?)\s*ml\b/i) ?? faText.match(/(\d+(?:\.\d+)?)\s*میلی\s*لیتر/);
  if (!m) return undefined;
  // Avoid confusing concentration "/5 mL" or "/1 mL" with pack volume unless standalone.
  const n = Number(m[1]);
  if (!Number.isFinite(n) || n <= 0 || n > 5000) return undefined;
  const idx = enText.toLowerCase().indexOf(m[0].toLowerCase());
  if (idx > 0 && enText[idx - 1] === '/') return undefined;
  return n;
}

function extractPhoto(html: string): string | null {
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
  return candidates[0] ?? null;
}

function parseMartindaleAndAhfs(html: string): { martindaleGroup?: number; ahfsNote?: string } {
  const blocks = [...html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]);
  let martindaleGroup: number | undefined;
  let ahfsNote: string | undefined;

  for (const block of blocks) {
    try {
      const json = JSON.parse(block.trim()) as {
        '@type'?: string;
        itemListElement?: Array<{ name?: string; item?: string }>;
      };
      if (json['@type'] !== 'BreadcrumbList' || !Array.isArray(json.itemListElement)) continue;
      for (const el of json.itemListElement) {
        const item = el.item ?? '';
        const mg = item.match(/\/DrugGroups\/(\d+)$/)?.[1];
        if (mg && !martindaleGroup) {
          const n = Number(mg);
          if (n >= 1 && n <= 62) martindaleGroup = n;
        }
      }
      if (json.itemListElement.some((el) => (el.item ?? '').includes('/ahfs/'))) {
        const path = json.itemListElement.map((el) => el.name?.trim()).filter(Boolean).join(' › ');
        if (path) ahfsNote = path;
      }
    } catch {
      // Ignore malformed LD block
    }
  }
  return { martindaleGroup, ahfsNote };
}

function toBrandTitle(rawEn: string): string {
  return rawEn
    .replace(/\b(?:TAB|TABLET|CAP|CAPSULE|AMP|SYRUP|SUSP|DROP|CREAM|OINT|GEL|SPRAY|SUPP|SOL|SOLUTION|VIAL|INJ|F\.C|FC|EC|SR|ER|XR|CR|ORAL|TOPICAL|OPHTHALMIC|NASAL|VAGINAL|VAG|PWD|POWDER|FOR|SACHET)\b.*$/i, '')
    .replace(/\d+(?:\.\d+)?\s*(?:mg|mcg|g|iu|u|%|ml)(?:\s*\/\s*\d*(?:\.\d+)?\s*(?:ml|l|dose))?.*$/i, '')
    .replace(/[-_,]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .map((w) => (w.length > 1 ? w[0].toUpperCase() + w.slice(1).toLowerCase() : w.toUpperCase()))
    .join(' ');
}

function cleanPersianBrand(faFull: string): string {
  return faFull
    .replace(/^(?:کپسول|قرص|شربت|سوسپانسیون|قطره|پماد|کرم|ژل|شیاف|آمپول|ویال|اسپری|ساشه|محلول|شامپو|برچسب|پودر|سرنگ آماده تزریق)\s+(?:پیوسته‌رهش|پیوسته رهش|آهسته رهش|جویدنی|زیرزبانی|زیر زبانی|جوشان|واژینال|چشمی|گوشی|بینی|استنشاقی|موضعی|خوراکی|تزریقی|پوشش دار|روکش دار)?\s*/i, '')
    .replace(/\s+\d+(?:\.\d+)?\s*(?:میلی\s*گرم|میکروگرم|گرم|درصد|واحد|میلی\s*لیتر|mg|mcg|g|IU|%|mL).*$/i, '')
    .replace(/\s+/g, ' ')
    .trim();
}

interface ExpansionRow extends ObservedCatalogAddition {
  ahfsClass?: string;
}

async function main() {
  const existingKeys = new Set<string>();
  const existingIds = new Set<string>();
  for (const r of OBSERVED_CATALOG_ADDITIONS) {
    existingIds.add(r.id);
    if (r.source === 'darooyab' && r.sourceUrl) {
      existingKeys.add(new URL(r.sourceUrl).pathname.split('/')[1]);
    }
  }
  for (const r of [...DAROOYAB_RECOGNITION_PRODUCTS, ...DAROOYAB_PUBLIC_PRODUCT_FACTS]) {
    existingKeys.add(new URL(r.sourceUrl).pathname.split('/')[1]);
  }

  console.log('Downloading Darooyab sitemap1.xml...');
  const smRes = await fetch('https://www.darooyab.ir/sitemap1.xml', {
    headers: { 'User-Agent': 'Mozilla/5.0' },
    signal: AbortSignal.timeout(30000),
  });
  const xml = await smRes.text();
  const genericUrls = new Map<string, string>();
  for (const m of xml.matchAll(/<loc>(https:\/\/www\.darooyab\.ir\/G-\d+\/([^<]+))<\/loc>/gi)) {
    genericUrls.set(m[2].toLowerCase(), decodeHtml(m[1]));
  }
  console.log(`Indexed ${genericUrls.size} generic pages from Darooyab sitemap1.xml`);

  const matchedGenerics: Array<{ ingredient: string; url: string }> = [];
  for (const t of TARGET_GENERICS) {
    const exact = genericUrls.get(t.slug.toLowerCase());
    if (exact) {
      matchedGenerics.push({ ingredient: t.ingredient, url: exact });
    } else {
      const hit = [...genericUrls.entries()].find(([k]) => k.startsWith(t.slug.toLowerCase()));
      if (hit) matchedGenerics.push({ ingredient: t.ingredient, url: hit[1] });
    }
  }
  console.log(`Matched ${matchedGenerics.length}/${TARGET_GENERICS.length} target generics`);

  const results: ExpansionRow[] = [];
  const seenKeys = new Set<string>(existingKeys);

  let gIdx = 0;
  async function worker() {
    while (gIdx < matchedGenerics.length) {
      const g = matchedGenerics[gIdx++];
      try {
        const res = await fetch(g.url, {
          headers: { 'User-Agent': 'Mozilla/5.0' },
          signal: AbortSignal.timeout(12000),
        });
        if (!res.ok) continue;
        const html = await res.text();
        const brandLinks = [...new Set([...html.matchAll(/href=["'](\/B-\d+\/[^"'#?]+)["']/gi)].map((m) => m[1]))];
        let added = 0;
        for (const rel of brandLinks) {
          if (added >= MAX_PER_GENERIC) break;
          const bKey = rel.split('/')[1];
          const numericId = bKey.replace(/^B-/, '');
          const id = 'library-darooyab-' + numericId;
          if (seenKeys.has(bKey) || existingIds.has(id)) continue;

          const fullUrl = 'https://www.darooyab.ir' + rel;
          const bRes = await fetch(fullUrl, {
            headers: { 'User-Agent': 'Mozilla/5.0' },
            signal: AbortSignal.timeout(12000),
          });
          if (!bRes.ok) continue;
          const bHtml = await bRes.text();

          const photoUrl = extractPhoto(bHtml);
          if (!photoUrl) continue; // Only include photo-verified real brand pages

          const metaDesc = decodeHtml(
            bHtml.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i)?.[1] ?? '',
          );
          const parts = metaDesc.split('|').map((s) => s.trim()).filter(Boolean);
          if (parts.length < 2) continue;

          const enFull = parts[0];
          const faFull = parts[1];
          const manufacturer = parts[2] || undefined;

          const form = inferForm(faFull, enFull);
          if (!form) continue;

          const { martindaleGroup, ahfsNote } = parseMartindaleAndAhfs(bHtml);
          if (!martindaleGroup) continue;

          // Verify photo HTTP 200 and image/* content-type
          try {
            const head = await fetch(photoUrl, { method: 'HEAD', signal: AbortSignal.timeout(8000) });
            if (!head.ok || !(head.headers.get('content-type') ?? '').startsWith('image/')) continue;
          } catch {
            continue;
          }

          const brand = toBrandTitle(enFull) || enFull.slice(0, 48).trim();
          const brandFa = cleanPersianBrand(faFull) || faFull;
          if (!brand || !brandFa) continue;

          const strength = extractStrength(enFull);
          const volumeMl = extractVolumeMl(faFull, enFull);

          const row: ExpansionRow = {
            id,
            source: 'darooyab',
            sourceUrl: fullUrl,
            packagePhotoUrl: photoUrl,
            productType: 'دارو',
            martindaleGroup,
            brand,
            brandFa,
            ingredient: g.ingredient,
            form,
            ...(strength ? { strength } : {}),
            ...(volumeMl ? { volumeMl } : {}),
            ...(manufacturer ? { labelCompany: manufacturer } : {}),
            ...(ahfsNote ? { reviewNote: `طبقه‌بندی AHFS دارویاب: ${ahfsNote}` } : {}),
          };

          seenKeys.add(bKey);
          existingIds.add(id);
          results.push(row);
          added++;
        }
      } catch {
        // Skip failed generic
      }
      if (gIdx % 10 === 0 || gIdx === matchedGenerics.length) {
        console.log(`Progress: ${gIdx}/${matchedGenerics.length} generics (added ${results.length} drugs)`);
      }
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));

  results.sort((a, b) => (a.martindaleGroup ?? 99) - (b.martindaleGroup ?? 99) || a.id.localeCompare(b.id));
  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(results, null, 2) + '\n', 'utf8');

  const byGroup: Record<number, number> = {};
  for (const r of results) {
    if (r.martindaleGroup) byGroup[r.martindaleGroup] = (byGroup[r.martindaleGroup] ?? 0) + 1;
  }
  console.log(JSON.stringify({ totalAdded: results.length, byGroup, outputPath: OUTPUT_PATH }, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
