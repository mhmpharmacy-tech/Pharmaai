const normalize = (s:string) => s.normalize('NFKC').toLowerCase().trim().replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[\s\u200c]+/g,' ');
const groups = [
 ['tablet','قرص','قرص خوراکی'], ['capsule','کپسول'], ['oral syrup','شربت خوراکی','شربت'],
 ['oral suspension','سوسپانسیون خوراکی'], ['oral solution','محلول خوراکی'],
 ['ophthalmic drops','eye drops','قطره چشمی'], ['otic drops','ear drops','قطره گوشی'],
 ['nasal spray','اسپری بینی'], ['oral drops','قطره خوراکی'],
 ['extended release tablet','قرص آهسته رهش','قرص پیوسته رهش'], ['enteric coated tablet','قرص روکش روده ای','قرص انتریک کوتد','قرص انتریک کوتد (روکش دار روده ای)'],
 ['metered dose inhaler','اسپری استنشاقی دوزسنج','اسپری استنشاقی (mdi)'], ['dry powder inhaler','استنشاقی پودر خشک']
 ,['intravenous solution','محلول وریدی','محلول تزریقی وریدی'], ['intramuscular injection','تزریق عضلانی'],
 ['subcutaneous injection','تزریق زیرجلدی'], ['topical cream','کرم موضعی'],
 ['topical ointment','پماد موضعی'], ['topical gel','ژل موضعی'],
 ['ophthalmic ointment','پماد چشمی'], ['rectal suppository','شیاف مقعدی'],
 ['vaginal suppository','شیاف واژینال'], ['transdermal patch','چسب ترانس درمال'],
 ['chewable tablet','قرص جویدنی'], ['sublingual tablet','قرص زیرزبانی'],
 ['effervescent tablet','قرص جوشان'], ['orodispersible tablet','قرص بازشونده در دهان','قرص دهان بازشو']
 ,['extended release capsule','کپسول پیوسته رهش'], ['powder for oral suspension','برای تهیهٔ سوسپانسیون خوراکی','پودر برای سوسپانسیون خوراکی','پودر برای تهیه سوسپانسیون خوراکی'],
 ['shampoo','شامپو'], ['topical solution','محلول موضعی'], ['vaginal cream','کرم واژینال'],
 ['inhalation capsule','کپسول استنشاقی'], ['oral elixir','الگزیر'], ['mouthwash','دهان شویه'],
 ['vaginal tablet','قرص واژینال'], ['topical lotion','لوسیون موضعی'],
 ['vaginal gel','ژل واژینال'], ['inhalation powder','پودر استنشاقی'],
 ['nebulizer solution','محلول نبولایزر'], ['oral powder for solution','پودر برای تهیه محلول خوراکی'],
 ['topical spray','اسپری موضعی'], ['oral gel','ژل دهانی'], ['medicated chewing gum','آدامس دارویی'],
 ['modified release tablet','قرص رهش تغییریافته'], ['controlled release tablet','قرص کنترل رهش'],
 ['delayed release capsule','کپسول تأخیری رهش'],
 ['coated tablet','قرص روکش دار'],
 ['scored coated tablet','قرص روکش دار خط دار'],
 ['softgel capsule','سافت ژل','کپسول نرم'],
 ['single dose ophthalmic drops','قطره چشمی تک دوز'],
 ['intravenous infusion solution','محلول انفوزیون وریدی'],
 ['lyophilized powder for infusion','پودر لیوفیلیزه برای انفوزیون']
] as const;
const vocabulary = new Map<string,string>();
for (const group of groups) for (const alias of group) vocabulary.set(normalize(alias),group[0]);
export function equivalentDosageForm(a:string,b:string):boolean {
 const x=vocabulary.get(normalize(a)), y=vocabulary.get(normalize(b));
 return x !== undefined && x === y;
}

/** Inventory only: unknown forms require review, never automatic equivalence. */
export function auditDosageForms(values: readonly string[]): {known:number; unknown:number; unresolved: {form:string;count:number}[]} {
 const missing = new Map<string,number>();
 let known=0;
 for(const value of values) {
  const key=normalize(value);
  if(vocabulary.has(key)) known++;
  else missing.set(key,(missing.get(key)??0)+1);
 }
 return {known,unknown:values.length-known,unresolved:[...missing].map(([form,count])=>({form,count})).sort((a,b)=>b.count-a.count||a.form.localeCompare(b.form))};
}
