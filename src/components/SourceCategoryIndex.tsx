import { useMemo, useState } from 'react';
import { directoryAncestors, directoryCoverage, localDirectoryCount, OBSERVED_DIRECTORY_DATE,
  productsForDirectoryNode, SOURCE_CATEGORIES, type DirectorySource } from '../data/sourceCategoryCoverage';
import { normalizeSearchText } from '../utils/localDrugSearch';
import { formatPersianDigits as fa } from '../utils/pharmacyLogic';

const NAMES = { darooyab: 'دارویاب', darukade: 'داروکده' } as const;
const BATCH = 32;

export function SourceCategoryIndex({ onBack }: { onBack: () => void }) {
  const [source, setSource] = useState<DirectorySource>('darooyab');
  const [active, setActive] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [onlyWithLocal, setOnlyWithLocal] = useState(false);
  const [count, setCount] = useState(BATCH);
  const [productLimit, setProductLimit] = useState(BATCH);

  const nodes = SOURCE_CATEGORIES[source];
  const activeNode = nodes.find((row) => row.id === active);
  const parents = activeNode ? directoryAncestors(activeNode.id) : [];
  const summary = directoryCoverage(source);
  const activeProducts = activeNode ? productsForDirectoryNode(activeNode.id) : [];

  const results = useMemo(() => {
    const terms = normalizeSearchText(query).split(' ').filter(Boolean);
    return nodes.filter((n) => {
      if (onlyWithLocal && !localDirectoryCount(n.id)) return false;
      if (!terms.length) return n.parentId === active;
      const name = normalizeSearchText([n.label, n.labelEn, ...directoryAncestors(n.id).map((p) => p.label)].join(' '));
      return terms.every((part) => name.includes(part));
    });
  }, [nodes, active, onlyWithLocal, query]);

  const select = (id: string | null) => {
    setActive(id);
    setQuery('');
    setCount(BATCH);
    setProductLimit(BATCH);
  };

  return <section aria-label="دسته‌بندی دارویاب و داروکده" className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-xl font-extrabold text-slate-900">دسته‌بندی منابع</h1>
      <button type="button" onClick={onBack} className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-teal-800">
        بازگشت به محصولات
      </button>
    </div>
    <p className="mt-2 text-sm leading-6 text-slate-600">
      نمایهٔ عمومی منابع در {fa(OBSERVED_DIRECTORY_DATE)}. شمارش فقط برای مدخل‌های کتابخانه است؛ تعداد اقلام منبع، ثبت رسمی و موجودی بازار را نشان نمی‌دهد.
    </p>
    <div role="group" aria-label="منبع دسته‌ها" className="mt-4 flex gap-2">
      {(['darooyab', 'darukade'] as const).map((s) => <button key={s} type="button" aria-pressed={s === source}
        onClick={() => { setSource(s); setOnlyWithLocal(false); select(null); }}
        className={`rounded-lg border px-3 py-2 text-sm font-bold ${s === source ? 'bg-teal-700 text-white' : 'bg-white text-teal-800'}`}>
        {NAMES[s]}
      </button>)}
    </div>
    <p className="mt-3 text-xs leading-6 text-slate-700" data-testid="directory-coverage-summary">
      {fa(summary.entries)} ورودیِ دسته · {fa(summary.withLocal)} با مدخل محلی · {fa(summary.noLocal)} بدون مدخل محلی
      {' · '}{fa(summary.uniqueLocalReferences)} مدخل یکتا
    </p>
    <p className="text-xs leading-6 text-slate-500">یک مدخل ممکن است در چند شاخه دیده شود؛ شمارش شاخه‌ها را با هم جمع نکنید.</p>
    <div className="mt-3 flex flex-wrap items-center gap-3">
      <input type="search" aria-label="جست‌وجو در دسته‌های منبع" value={query} placeholder="جست‌وجوی عنوان دسته"
        onChange={(e) => { setQuery(e.target.value); setCount(BATCH); }}
        className="min-h-[42px] flex-1 rounded-lg border border-slate-300 px-3 text-sm" />
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={onlyWithLocal} onChange={(e) => { setOnlyWithLocal(e.target.checked); setCount(BATCH); }} />
        فقط دسته‌های دارای مدخل محلی
      </label>
    </div>
    {activeNode && <nav aria-label="مسیر دسته" className="mt-4 flex flex-wrap gap-2 text-xs">
      <button type="button" onClick={() => select(null)} className="text-teal-800 underline">{NAMES[source]}</button>
      {parents.map((p) => <button key={p.id} type="button" onClick={() => select(p.id)} className="text-teal-800 underline">{p.label}</button>)}
      <span className="font-bold">{activeNode.label}</span>
    </nav>}
    {activeNode && <section aria-label="اقلام دستهٔ انتخاب‌شده" className="mt-3 rounded-xl border border-slate-200 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-bold">{activeNode.label}: {fa(activeProducts.length)} مدخل محلی</h2>
        <a href={activeNode.url} target="_blank" rel="noopener noreferrer" className="text-xs text-teal-800 underline">صفحهٔ دسته در منبع</a>
      </div>
      {activeProducts.length === 0 ? <p className="mt-2 text-xs text-slate-600">این دسته در منبع وجود دارد؛ هنوز مدخل محلی ندارد.</p> :
        <ul className="mt-2 grid gap-2 sm:grid-cols-2" data-testid="directory-category-products">
          {activeProducts.slice(0, productLimit).map((p) => <li key={p.id} className="rounded-md bg-slate-50 p-2 text-xs leading-6">
            <a href={p.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-teal-800 underline">{p.title}</a>
            <p>{[p.form, p.strength, p.volumeMl ? fa(p.volumeMl) + ' میلی‌لیتر' : undefined, p.variant].filter(Boolean).join(' · ')}</p>
          </li>)}
        </ul>}
      {activeProducts.length > productLimit && <button type="button" onClick={() => setProductLimit((x) => x + BATCH)}
        className="mt-3 rounded-lg border px-3 py-2 text-xs">اقلام بیشتر</button>}
    </section>}
    {results.length === 0 && !activeNode && <p className="mt-4 text-sm text-slate-600">دسته‌ای با این فیلتر پیدا نشد.</p>}
    {results.length > 0 && <ul className="mt-4 grid gap-2 sm:grid-cols-2" data-testid="source-category-results">
      {results.slice(0, count).map((n) => <li key={n.id} className="flex items-start gap-2 rounded-lg border border-slate-200 p-2">
        <button type="button" onClick={() => select(n.id)} className="flex-1 text-start text-sm font-semibold text-slate-800">
          {n.label}
          <span className="mt-1 block text-xs font-normal text-slate-600">{fa(localDirectoryCount(n.id))} مدخل محلی</span>
        </button>
        <a href={n.url} target="_blank" rel="noopener noreferrer" className="text-xs text-teal-800 underline" aria-label={'منبع ' + n.label}>منبع</a>
      </li>)}
    </ul>}
    {results.length > count && <button type="button" onClick={() => setCount((x) => x + BATCH)}
      className="mt-3 rounded-lg border px-3 py-2 text-xs">دسته‌های بیشتر ({fa(results.length - count)})</button>}
  </section>;
}
