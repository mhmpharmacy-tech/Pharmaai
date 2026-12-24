/** A source-hosted photo, without copying a binary or sending a referring URL. */
export function CataloguePackagePhoto({ name, url }: { name: string; url?: string }) {
  if (!url || !/^https:\/\/statics\.darukade\.com\/Images\/Products\/\d+\.jpg$/.test(url)) return null;
  return (
    <div className="mt-2">
      <a href={url} target="_blank" rel="noopener noreferrer" aria-label={`مشاهدهٔ عکس منبع ${name}`}>
        <img src={url} alt={`عکس بستهٔ ${name}`} loading="lazy" decoding="async" referrerPolicy="no-referrer"
          className="h-24 w-24 rounded-md border border-slate-100 object-contain" />
        <span className="text-xs text-teal-700 underline">عکس بسته در منبع</span>
      </a>
    </div>
  );
}
