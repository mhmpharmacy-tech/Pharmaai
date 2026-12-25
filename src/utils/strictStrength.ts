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
function parseConcentration(value: string): {mass: bigint; volume: bigint} | null {
  const s = value.normalize('NFKC').toLowerCase()
    .replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-1776))
    .replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632))
    .replace(/٫/g,'.').replace(/\s+/g,'').replace(/میلیلیتر/g,'ml');
  const m = /^([^/]+)\/(\d{1,9}(?:\.\d{1,6})?)?ml$/.exec(s);
  if (!m) return null;
  const mass = parseMass(m[1]);
  const [whole, fraction=''] = (m[2] ?? '1').split('.');
  const volume = BigInt(whole)*1000000n + BigInt(fraction.padEnd(6,'0'));
  return mass !== null && volume > 0n ? {mass,volume} : null;
}
export function equivalentStrength(a: string, b: string): boolean {
  const perActuation = (s:string) => {
    const m = /^([^/]+)\s*\/\s*(puff|actuation|dose)$/i.exec(s.normalize('NFKC').trim());
    if (!m) return null;
    const mass = parseMass(m[1]);
    return mass === null ? null : {mass, unit:m[2].toLowerCase()};
  };
  const pa = perActuation(a), pb = perActuation(b);
  if (pa || pb) return !!pa && !!pb && pa.unit === pb.unit && pa.mass === pb.mass;
  const ca = parseConcentration(a), cb = parseConcentration(b);
  if (ca || cb) return !!ca && !!cb && ca.mass * cb.volume === cb.mass * ca.volume;
  const x = parseMass(a), y = parseMass(b);
  if (x !== null || y !== null) return x !== null && y !== null && x === y;
  if (/^\s*0+(?:[.٫]0+)?\s*(?:mg|g|mcg)\s*$/i.test(a)) return false;
  // Unsupported syntax is not evidence of equivalent strength.
  const normalize = (s:string) => s.normalize('NFKC').trim().toLowerCase()
    .replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-1776))
    .replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632))
    .replace(/٫/g,'.').replace(/٪/g,'%').replace(/\s+/g,'');
  const na = normalize(a), nb = normalize(b);
  const scalar = /^(\d{1,9}(?:\.\d{1,6})?)(%|iu)$/;
  const ma = scalar.exec(na), mb = scalar.exec(nb);
  return !!ma && !!mb && Number(ma[1]) > 0 && ma[2] === mb[2] && Number(ma[1]) === Number(mb[1]);
}
