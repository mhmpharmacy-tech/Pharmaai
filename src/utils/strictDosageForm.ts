const normalize = (s:string) => s.normalize('NFKC').toLowerCase().trim().replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[\s\u200c]+/g,' ');
const groups = [
 ['chewable lozenge'],
 ['lozenge','قرص مکیدنی'],
 ['acidic hemodialysis concentrate','محلول غلیظ همودیالیز اسیدی'],
 ['sterile non-injectable irrigation solution','محلول استریل شستشو (غیر قابل تزریق)'],
 ['oral powder sachet for mixing with water'],
 ['oral psyllium seed and dextrose sachet'],
 ['solution for injection (route unspecified)'],
 ['spray solution (route unspecified)'],
 ['oral spray (route unspecified)'],
 ['anorectal ointment (route unspecified)'],
 ['topical liquid (presentation unspecified)'],
 ['rectal ointment'],
 ['medicated shampoo lotion'],
 ['anorectal topical ointment'],
 ['inhalation vapor drops'],
 ['vaginal irrigation solution'],
 ['topical gel cream'],
 ['suspension for injection (route unspecified)'],
 ['tablet','قرص','قرص خوراکی'], ['capsule','oral capsule','کپسول','کپسول خوراکی'], ['hemodialysis concentrate','محلول غلیظ همودیالیز'], ['oral syrup','syrup','شربت خوراکی','شربت'],
 ['oral suspension','سوسپانسیون خوراکی'], ['oral solution','محلول خوراکی'],
 ['ophthalmic drops','eye drops','قطره چشمی','قطره چشمی استریل'], ['otic drops','ear drops','قطره گوشی'],
 ['nasal spray','اسپری بینی'], ['oral drops','قطره خوراکی'],
 ['extended release tablet','قرص آهسته رهش','قرص پیوسته رهش','قرص آهسته رهش (extended-release)'], ['enteric coated tablet','قرص روکش روده ای','قرص انتریک کوتد','قرص انتریک کوتد (روکش دار روده ای)'],
 ['metered dose inhaler','اسپری استنشاقی دوزسنج','اسپری استنشاقی (mdi)'], ['dry powder inhaler','استنشاقی پودر خشک','اسپری پودری استنشاقی (توربوهالر)']
 ,['intravenous solution','محلول وریدی','محلول تزریقی وریدی'], ['intramuscular injection','تزریق عضلانی'],
 ['subcutaneous injection','تزریق زیرجلدی'], ['topical cream','کرم موضعی'],
 ['topical ointment','پماد موضعی','پماد موضعی پوستی'], ['topical gel','ژل موضعی'],
 ['ophthalmic ointment','پماد چشمی'], ['rectal suppository','شیاف مقعدی'],
 ['vaginal suppository','شیاف واژینال'], ['transdermal patch','چسب ترانس درمال'],
 ['chewable tablet','قرص جویدنی'], ['sublingual tablet','قرص زیرزبانی'],
 ['effervescent tablet','قرص جوشان'], ['orodispersible tablet','قرص بازشونده در دهان','قرص دهان بازشو']
 ,['extended release capsule','کپسول پیوسته رهش','کپسول آهسته رهش'], ['powder for oral suspension','برای تهیهٔ سوسپانسیون خوراکی','پودر برای سوسپانسیون خوراکی','پودر برای تهیه سوسپانسیون خوراکی'],
 ['shampoo','شامپو'], ['topical solution','محلول موضعی'], ['vaginal cream','کرم واژینال'],
 ['inhalation capsule','کپسول استنشاقی','کپسول استنشاقی پودری (dpi)'], ['oral elixir','الگزیر','الگزیر خوراکی'], ['mouthwash','دهان شویه'],
 ['vaginal tablet','قرص واژینال'], ['topical lotion','لوسیون موضعی'], ['vaginal solution','محلول واژینال'],
 ['vaginal gel','ژل واژینال'], ['inhalation powder','پودر استنشاقی'],
 ['nebulizer solution','محلول نبولایزر'], ['oral powder for solution','پودر برای تهیه محلول خوراکی'],
 ['topical spray','اسپری موضعی'], ['oral gel','ژل دهانی'], ['medicated chewing gum','آدامس دارویی'],
 ['modified release tablet','قرص رهش تغییریافته'], ['controlled release tablet','قرص کنترل رهش'],
 ['delayed release capsule','کپسول تأخیری رهش','کپسول تاخیری رهش'],
 ['coated tablet','قرص روکش دار'],
 ['scored coated tablet','قرص روکش دار خط دار'],
 ['softgel capsule','سافت ژل','کپسول نرم','کپسول نرم ژلاتینی','کپسول نرم ژلاتینی (پرل)'],
 ['single dose ophthalmic drops','قطره چشمی تک دوز'],
 ['intravenous infusion solution','محلول انفوزیون وریدی','محلول استریل انفوزیون وریدی'],
 ['lyophilized powder for infusion','پودر لیوفیلیزه برای انفوزیون'],
 ['inhalation solution','محلول استنشاقی'],
 ['scrub solution','محلول اسکراب'],
 ['oral suspension drops','قطره خوراکی سوسپانسیون'],
 ['extended release pellet capsule','کپسول پلت پیوسته رهش'],
 ['enteric coated capsule','کپسول انتریک کوتد'],
 ['enteric coated granule capsule','کپسول حاوی گرانول های انتریک کوتد'],
 ['scored tablet','قرص خط دار'],
 ['micronized capsule','کپسول میکرونیزه'],
 ['deep intramuscular suspension injection','آمپول سوسپانسیون تزریقی عضلانی عمقی'],
 ['intravenous emulsion','ویال تزریقی (امولسیون داخل وریدی)'],
 ['herbal oral syrup','شربت گیاهی'],
 ['herbal oral solution','محلول خوراکی گیاهی'],
 ['oral or vaginal softgel capsule'],
 ['oral delayed release granules'],
 ['oromucosal spray'],
 ['intravenous powder for solution'],
 ['intravenous concentrate for infusion'],
 ['intravenous or intramuscular powder for injection'],
 ['intravenous or subcutaneous solution'],
 ['subcutaneous solution in prefilled syringe'],
 ['subcutaneous solution in prefilled pen'],
 ['dispersible tablet'],
 ['intravenous injection or infusion solution'],
 ['intravenous or intramuscular solution'],
 ['intramuscular solution'],
 ['deep intramuscular solution'],
 ['slow intravenous or intramuscular or subcutaneous solution'],
 ['intravenous or intramuscular or subcutaneous solution'],
 ['subcutaneous solution'],
 ['subcutaneous powder for solution'],
 ['tablet for oral suspension'],
 ['intramuscular solution in prefilled syringe'],
 ['nasal drops'],
 ['topical foam'],
 ['topical suspension'],
 ['sublingual softgel capsule'],
 ['intravenous or subcutaneous solution in prefilled syringe'],
 ['subcutaneous suspension in vial'],
 ['subcutaneous suspension in prefilled pen'],
 ['rectal or vaginal suppository'],
 ['multiroute contrast injection solution'],
 ['intramuscular emulsion'],
 ['intramuscular or subcutaneous solution'],
 ['intravenous or subcutaneous solution in vial'],
 ['intramuscular powder for solution'],
 ['parenteral diluent solution'],
 ['local or regional anesthetic injection solution']
] as const;
const vocabulary = new Map<string,string>();
for (const group of groups) for (const alias of group) vocabulary.set(normalize(alias),group[0]);
/** Physical-only and conflicting presentations are never strict equivalents, even to themselves. */
export function isNonMatchingDosageForm(form:string):boolean {
 return form.endsWith('(route unspecified)') || form.endsWith('(presentation unspecified)');
}
export function equivalentDosageForm(a:string,b:string):boolean {
 const x=vocabulary.get(normalize(a)), y=vocabulary.get(normalize(b));
 return x !== undefined && x === y && !isNonMatchingDosageForm(x);
}

/** Reviewed descriptions that are categorized but not safe for strict presentation equivalence.
 * Raw labels are retained. No strength/route is inferred from a family or multi-form monograph. */
type ReviewKind = 'multiple' | 'underspecified';
const reviewGroups: readonly [ReviewKind, string, readonly string[]][] = [
  ['underspecified','oral powder preparation method not stated',['ساشه پودر خوراکی']],
  ['multiple','chewable and lozenge descriptors require product-specific review',['قرص جویدنی مکیدنی']],
  ['underspecified','spray route missing',['spray']],
  ['underspecified','sachet contents and preparation unspecified',['ساشه']],
  [
    "underspecified",
    "topical cream label does not identify site or formulation details",
    ["کرم"]
  ],
  [
    "multiple",
    "topical cream and gel are both listed; presentation needs review",
    ["کرم ژل موضعی"]
  ],
  [
    "multiple",
    "shampoo and lotion labels require product-specific review",
    ["شامپو (لوسیون)"]
  ],
  [
    "underspecified",
    "retail label lacks a validated clinical presentation mapping",
    ["ژل مو", "پماد رکتال", "لوسیون", "قطره بخور", "اسپری دهانی"]
  ],
  [
    "underspecified",
    "injection; route or physical form missing",
    [
      "آمپول",
      "آمپول تزریقی",
      "ویال تزریقی",
      "محلول تزریقی",
      "پودر تزریقی",
      "سوسپانسیون تزریقی",
      "ویال تزریقی وریدی",
      "سرنگ آماده تزریق زیرجلدی",
      "سرنگ ازپیش پر شده تزریقی",
      "سرنگ پیش پر شده تزریقی زیرجلدی",
      "قلم تزریقی زیرجلدی از پیش پرشده",
      "قلم تزریقی زیرجلدی (انسولین پایه طولانی اثر)",
      "قلم تزریقی زیرجلدی (سریع الاثر وعده غذا)"
    ]
  ],
  [
    "underspecified",
    "infusion; route or container/physical form distinction",
    [
      "بطری انفوزیون",
      "کیسه انفوزیون",
      "محلول انفوزیون"
    ]
  ],
  [
    "underspecified",
    "inhalation or spray; device or route missing",
    [
      "اسپری استنشاقی",
      "اسپری",
      "اسپری استنشاقی بینی",
      "محلول برای اسپری"
    ]
  ],
  [
    "underspecified",
    "suppository; route missing",
    [
      "شیاف"
    ]
  ],
  [
    "underspecified",
    "topical or mucosal; route or physical form missing",
    [
      "فرآورده موضعی",
      "پماد",
      "ژل"
    ]
  ],
  [
    "underspecified",
    "oral or sachet; preparation or physical form missing",
    [
      "ساشه گرانول",
      "فرآورده خوراکی مایع",
      "پودر ساشه خوراکی"
    ]
  ],
  [
    "underspecified",
    "tablet; embedded age, regimen, pack, ingredient or strength annotation needs separation",
    [
      "قرص (مصرف هفتگی!)",
      "قرص (هفته ای یک بار)",
      "قرص بزرگسالان",
      "قرص خوراکی (داروی تحت کنترل)",
      "قرص روکش دار (۵۰۰/۱۲۵)",
      "قرص روکش دار (اتیل سوکسینات)",
      "قرص روکش دار (بسته ۲۱ عددی)",
      "قرص روکش دار (بسته ۶ عددی)"
    ]
  ],
  [
    "multiple",
    "oral solid and/or oral liquid presentations",
    [
      "کپسول / قرص",
      "قرص / شربت",
      "قرص / کپسول",
      "قرص روکش دار / کپسول آهسته رهش",
      "قرص ساده / آهسته رهش",
      "سوسپانسیون خوراکی / قرص جویدنی",
      "شربت / قرص مکیدنی",
      "قرص / پرل زیرزبانی",
      "قرص / ساشه",
      "قرص / قرص بازشونده در دهان (odt)",
      "قرص تارتارات / سوکسینات آهسته رهش",
      "قرص حل شونده / روکش دار",
      "قرص خوراکی / بازشونده در دهان",
      "قرص روکش دار / شربت",
      "قرص روکش دار / کپسول",
      "کپسول / شربت",
      "کپسول / قرص انتریک کوتد",
      "کپسول نرم ژلاتینی / قرص",
      "کپسول نرم ژلاتینی / محلول خوراکی"
    ]
  ],
  [
    "multiple",
    "oral and injectable presentations",
    [
      "قرص / آمپول تزریقی",
      "قرص / آمپول",
      "آمپول عضلانی / قرص زیرزبانی و خوراکی",
      "قرص / شربت / آمپول",
      "قرص خوراکی / محلول تزریقی",
      "کپسول / پودر سوسپانسیون / ویال تزریقی",
      "ویال تزریقی وریدی (یا کپسول خوراکی برای کولیت)"
    ]
  ],
  [
    "multiple",
    "injectable routes, physical forms or containers",
    [
      "ویال پودر تزریقی (iv/im)",
      "سرنگ ازپیش پر شده / ویال تزریقی",
      "قلم / ویال تزریقی زیرجلدی",
      "محلول تزریقی (وریدی / زیرجلدی)",
      "محلول تزریقی / انفوزیون وریدی",
      "ویال یا قلم تزریقی (سوسپانسیون کدر)",
      "ویال یا قلم تزریقی (محلول شفاف)"
    ]
  ],
  [
    "multiple",
    "inhalation, nasal or ophthalmic devices/presentations",
    [
      "اسپری استنشاقی (mdi / دیسکوس)",
      "اسپری استنشاقی / اسپری بینی",
      "قطره / اسپری بینی ضداحتقان",
      "قطره چشمی (بطری یا تک دوز بدون نگهدارنده)"
    ]
  ],
  [
    "multiple",
    "topical preparations or routes",
    [
      "پماد / کرم موضعی",
      "ژل / کرم موضعی",
      "شامپو / کرم موضعی (فرم خوراکی پرخطر کبدی)",
      "شامپو / لوسیون موضعی",
      "کرم / پماد / لوسیون موضعی",
      "کرم / ژل موضعی",
      "کرم موضعی (گال) / شامپو یا لوسیون (شپش سر)",
      "کرم موضعی و واژینال / قرص واژینال",
      "محلول / دهان شویه موضعی",
      "محلول / فوم موضعی پوست سر",
      "محلول موضعی / اسکراب پوستی"
    ]
  ],
  [
    "multiple",
    "different administration routes",
    [
      "کپسول نرم خوراکی یا واژینال",
      "آمپول / ویال / ژل موضعی",
      "اسپری بینی / کرم و پماد موضعی",
      "قرص / قرص زیرزبانی / اسپری بینی",
      "قرص انتریک کوتد / شیاف",
      "قطره / سوسپانسیون خوراکی / کرم و پماد موضعی",
      "کپسول / برچسب پوستی",
      "کپسول / ژل موضعی",
      "کپسول / شیاف",
      "کپسول نرم خوراکی/واژینال یا شیاف",
      "ویال تزریقی زیرجلدی / اسپری بینی"
    ]
  ]
];
const reviewVocabulary = new Map<string,{kind:ReviewKind; reason:string}>();
for (const [kind,reason,labels] of reviewGroups) {
  for(const label of labels) {
    const key = normalize(label);
    if (vocabulary.has(key) || reviewVocabulary.has(key)) throw new Error('Duplicate dosage form classification: '+label);
    reviewVocabulary.set(key,{kind,reason});
  }
}
export type DosageFormClassification =
  | {kind:'exact'; canonical:string}
  | {kind:ReviewKind; reason:string}
  | {kind:'unclassified'; reason:string};
export function classifyDosageForm(label:string):DosageFormClassification {
  const key=normalize(label);
  const canonical=vocabulary.get(key);
  if (canonical) return {kind:'exact',canonical};
  return reviewVocabulary.get(key) ?? {kind:'unclassified',reason:'New label requires review'};
}
/** Classification completeness is distinct from strict presentation coverage. */
export function auditDosageForms(values: readonly string[]) {
  const counts = new Map<string,{form:string;count:number;kind:ReviewKind|'unclassified';reason:string}>();
  let known=0, multiple=0, underspecified=0, unclassified=0;
  for(const value of values) {
    const key=normalize(value);
    const c=classifyDosageForm(value);
    if(c.kind==='exact') {known++;continue;}
    if(c.kind==='multiple') multiple++;
    else if(c.kind==='underspecified') underspecified++;
    else unclassified++;
    const previous=counts.get(key);
    counts.set(key,{form:key,count:(previous?.count??0)+1,kind:c.kind,reason:c.reason});
  }
  return {total:values.length, classified:values.length-unclassified, unclassified,
    known,unknown:values.length-known,multiple,underspecified,
    unresolved:[...counts.values()].sort((a,b)=>b.count-a.count||a.form.localeCompare(b.form))};
}
