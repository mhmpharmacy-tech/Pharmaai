// Conservative equivalence: no salt, percentage, IU or combination conversions.
function parseMass(value: string): bigint | null {
  const s = value.normalize('NFKC').toLowerCase()
    .replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-1776))
    .replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632))
    .replace(/٫/g,'.').replace(/\s+/g,'')
    .replace(/میکروگرم|μg|µg/g,'mcg').replace(/میلیگرم/g,'mg').replace(/گرم/g,'g');
  const m = /^(\d{1,9})(?:\.(\d{1,6}))?(mcg|mg|g)$/.exec(s);
  if (!m) return null;
  const scale = m[3] === 'g' ? 1000000n : m[3] === 'mg' ? 1000n : 1n;
  const amount = BigInt(m[1]) * 1000000n + BigInt((m[2] ?? '').padEnd(6,'0'));
  return amount > 0n ? amount * scale : null;
}
export function equivalentStrength(a: string, b: string): boolean {
  const x = parseMass(a), y = parseMass(b);
  if (x !== null && y !== null) return x === y;
  const normalize = (s:string) => s.normalize('NFKC').trim().toLowerCase().replace(/\s+/g,'');
  return !!normalize(a) && normalize(a) === normalize(b);
}
