const normalize = (s:string) => s.normalize('NFKC').toLowerCase().trim().replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[\s\u200c]+/g,' ');
const groups = [
 ['tablet','قرص'], ['capsule','کپسول'], ['oral syrup','شربت خوراکی','شربت'],
 ['oral suspension','سوسپانسیون خوراکی'], ['oral solution','محلول خوراکی'],
 ['ophthalmic drops','eye drops','قطره چشمی'], ['otic drops','ear drops','قطره گوشی'],
 ['nasal spray','اسپری بینی'], ['oral drops','قطره خوراکی'],
 ['extended release tablet','قرص آهسته رهش'], ['enteric coated tablet','قرص روکش روده ای'],
 ['metered dose inhaler','اسپری استنشاقی دوزسنج'], ['dry powder inhaler','استنشاقی پودر خشک']
] as const;
const vocabulary = new Map<string,string>();
for (const group of groups) for (const alias of group) vocabulary.set(normalize(alias),group[0]);
export function equivalentDosageForm(a:string,b:string):boolean {
 const x=vocabulary.get(normalize(a)), y=vocabulary.get(normalize(b));
 return x !== undefined && x === y;
}
