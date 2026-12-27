import { useState } from 'react';

import { isSafeCataloguePhotoUrl } from '../utils/cataloguePhotoSources';

/** A source-hosted photo from an authorized public source, without copying a binary or sending a referring URL. */
export function CataloguePackagePhoto({ name, url }: { name: string; url?: string }) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  if (!url || !isSafeCataloguePhotoUrl(url)) return null;
  return (
    <div className="mt-2">
      <a href={url} target="_blank" rel="noopener noreferrer" aria-label={`مشاهدهٔ عکس منبع ${name}`}>
        {failedUrl === url ? (
          <div className="flex h-24 w-24 items-center justify-center rounded-md border border-dashed border-slate-200 bg-slate-50 p-1.5 text-center text-[10px] leading-4 text-slate-500">
            عکس در دسترس نیست
          </div>
        ) : (
          <img src={url} alt={`عکس بستهٔ ${name}`} loading="lazy" decoding="async" referrerPolicy="no-referrer"
            onError={() => setFailedUrl(url)}
            className="h-24 w-24 rounded-md border border-slate-100 object-contain" />
        )}
        <span className="text-xs text-teal-700 underline">عکس بسته در منبع</span>
      </a>
    </div>
  );
}
