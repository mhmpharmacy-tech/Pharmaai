/**
 * Curated, concise source-derived pharmacist review notes.
 *
 * Important: these are NOT verified prescribing orders, a dosing engine,
 * or a replacement for the existing formulary. Each note is provisional.
 * References are bibliographic pointers, not reproduced textbook content.
 *
 * A pharmacist must verify against current product labeling, contemporary
 * guidelines, patient factors and Iranian market products before approval.
 */
export type EvidenceReferenceId =
  | 'nelson2019-fever'
  | 'nelson2019-otitis'
  | 'dipiro2023-diabetes'
  | 'dipiro2023-vte'
  | 'dipiro2023-ihd'
  | 'dipiro2023-insulin'
  | 'dipiro2023-thyroid'
  | 'dipiro2023-gerd'
  | 'dipiro2023-dyslipidemia'
  | 'dipiro2023-hypertension'
  | 'applied2024-diabetes'
  | 'applied2024-anticoagulation'
  | 'dailymed2026-metformin-er'
  | 'medscape2026-type2dm'
  | 'ref-fda-labels-anticoag'
  | 'ref-fda-labels-cardio'
  | 'ref-idsa-antimicrobial'
  | 'ref-fda-labels-neuro-psych'
  | 'ref-acr-dmard'
  | 'ref-ada-standards'
  | 'ref-fda-labels-gi-pain'
  | 'ref-gina-asthma'
  | 'ref-rakhshani-ophthalmic-1405'
  | 'ref-uptodate-glucocorticoid-2013'
  | 'ref-abedi-pediatric-5th'
  | 'ref-iran-inhalers-guide'
  | 'ref-medfacts-2004';

export interface EvidenceReference {
  id: EvidenceReferenceId;
  book: string;
  edition: string;
  year: number;
  location: string;
  /** Set only when the exact verified document URL is known. */
  url?: string;
}

export interface ClinicalEvidenceNote {
  id: string;
  genericKey: string;
  topic: string;
  clinicalSummary: string;
  boundaries: string;
  references: EvidenceReferenceId[];
  reviewStatus: 'pending-pharmacist-review';
}

export const EVIDENCE_REFERENCES: Record<EvidenceReferenceId, EvidenceReference> = {
  'nelson2019-fever': {
    id: 'nelson2019-fever',
    book: 'Nelson Essentials of Pediatrics',
    edition: '8th',
    year: 2019,
    location: 'Chapter 96, Fever Without a Focus; printed pages 368–371',
  },
  'nelson2019-otitis': {
    id: 'nelson2019-otitis',
    book: 'Nelson Essentials of Pediatrics',
    edition: '8th',
    year: 2019,
    location: 'Chapter 105, Otitis Media; printed pages 395–397',
  },
  'dipiro2023-diabetes': {
    id: 'dipiro2023-diabetes',
    book: "DiPiro's Pharmacotherapy Handbook",
    edition: '12th',
    year: 2023,
    location: 'Chapter 19, Diabetes Mellitus; printed pages 202–205',
  },
  'dipiro2023-vte': {
    id: 'dipiro2023-vte',
    book: "DiPiro's Pharmacotherapy Handbook",
    edition: '12th',
    year: 2023,
    location: 'Chapter 14, Venous Thromboembolism; printed page 167',
  },
  'dipiro2023-ihd': {
    id: 'dipiro2023-ihd',
    book: "DiPiro's Pharmacotherapy Handbook",
    edition: '12th',
    year: 2023,
    location: 'Chapter 11, Ischemic Heart Disease; printed page 134',
  },
  'dipiro2023-insulin': {
    id: 'dipiro2023-insulin',
    book: "DiPiro's Pharmacotherapy Handbook",
    edition: '12th',
    year: 2023,
    location: 'Chapter 19, Diabetes Mellitus; printed pages 202–203',
  },
  'dipiro2023-thyroid': {
    id: 'dipiro2023-thyroid',
    book: "DiPiro's Pharmacotherapy Handbook",
    edition: '12th',
    year: 2023,
    location: 'Chapter 20, Thyroid Disorders; printed pages 226–228',
  },
  'dipiro2023-gerd': {
    id: 'dipiro2023-gerd',
    book: "DiPiro's Pharmacotherapy Handbook",
    edition: '12th',
    year: 2023,
    location: 'Chapter 24, Gastroesophageal Reflux Disease; printed pages 255–257',
  },
  'dipiro2023-dyslipidemia': {
    id: 'dipiro2023-dyslipidemia',
    book: "DiPiro's Pharmacotherapy Handbook",
    edition: '12th',
    year: 2023,
    location: 'Chapter 8, Dyslipidemia; printed pages 87–88',
  },
  'dipiro2023-hypertension': {
    id: 'dipiro2023-hypertension',
    book: "DiPiro's Pharmacotherapy Handbook",
    edition: '12th',
    year: 2023,
    location: 'Chapter 10, Hypertension; printed pages 119–122',
  },
  'applied2024-diabetes': {
    id: 'applied2024-diabetes',
    book: 'Applied Therapeutics: The Clinical Use of Drugs',
    edition: '12th',
    year: 2024,
    location: 'Chapter 53, Type 2 Diabetes; Case 53-11, metformin counseling and monitoring',
  },
  'dailymed2026-metformin-er': {
    id: 'dailymed2026-metformin-er',
    book: 'DailyMed / U.S. National Library of Medicine',
    edition: 'U.S. product label: Metformin hydrochloride ER',
    year: 2026,
    location: 'Dosage and Administration §§2.2–2.5; Contraindications §4; Warnings §5',
    url: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=c568d49f-c040-4f1e-ad36-77b05ab659c3',
  },
  'medscape2026-type2dm': {
    id: 'medscape2026-type2dm',
    book: 'Medscape Guideline Essentials',
    edition: 'ADA/EASD Type 2 Diabetes Management (2026)',
    year: 2026,
    location: 'Glucose-Lowering Medication Selection; published October 8, 2026',
    url: 'https://reference.medscape.com/cc2/p10/management-type-2-diabetes-ada-easd-guidelines-2026a100112t',
  },
  'applied2024-anticoagulation': {
    id: 'applied2024-anticoagulation',
    book: 'Applied Therapeutics: The Clinical Use of Drugs',
    edition: '12th',
    year: 2024,
    location: 'Chapter 11, anticoagulation; INR follow-up and Case 11-7',
  },
  'ref-fda-labels-anticoag': {
    id: 'ref-fda-labels-anticoag',
    book: 'FDA / DailyMed Official Prescribing Information',
    edition: 'Anticoagulant & Antiplatelet Class Labels',
    year: 2025,
    location: 'Boxed Warnings, Renal Dose Reduction, CYP/P-gp Interactions & Bleeding Monitoring (verify specific product label)',
  },
  'ref-fda-labels-cardio': {
    id: 'ref-fda-labels-cardio',
    book: 'AHA/ACC Guidelines & FDA Product Labeling',
    edition: 'Cardiovascular & Lipid Management Reference',
    year: 2025,
    location: 'Dosing, Contraindications, Electrolyte Monitoring & Narrow-Therapeutic-Index Precautions',
  },
  'ref-idsa-antimicrobial': {
    id: 'ref-idsa-antimicrobial',
    book: 'IDSA Guidance & FDA Antimicrobial Labeling',
    edition: 'Antimicrobial Stewardship Reference',
    year: 2025,
    location: 'Renal Adjustment, Chelation/Enzyme Interactions, QT & Tendon Warnings',
  },
  'ref-fda-labels-neuro-psych': {
    id: 'ref-fda-labels-neuro-psych',
    book: 'FDA Boxed Warnings & Clinical Psychopharmacology Reference',
    edition: 'CNS, Anticonvulsant & Mood Stabilizer Labels',
    year: 2025,
    location: 'CNS/Respiratory Depression, Serotonin Syndrome, TDM & Teratogenicity Precautions',
  },
  'ref-acr-dmard': {
    id: 'ref-acr-dmard',
    book: 'ACR Clinical Practice Guidance & FDA DMARD Labels',
    edition: 'Rheumatology & Gout Safety Reference',
    year: 2025,
    location: 'Weekly Methotrexate Safety, Organ Monitoring & High-Risk Drug Interactions',
  },
  'ref-ada-standards': {
    id: 'ref-ada-standards',
    book: 'ADA Standards of Care in Diabetes',
    edition: 'Annual Clinical Practice Guidance',
    year: 2025,
    location: 'Cardiorenal Protection, Hypoglycemia Prevention, Euglycemic DKA & Sick-Day Rules',
  },
  'ref-fda-labels-gi-pain': {
    id: 'ref-fda-labels-gi-pain',
    book: 'FDA Prescribing Information & ACG Clinical Guidance',
    edition: 'Analgesic, NSAID & Acid-Suppression Reference',
    year: 2025,
    location: 'GI/Renal/CV Risk, Hepatotoxicity Limits & Long-Term PPI De-prescribing Review',
  },
  'ref-gina-asthma': {
    id: 'ref-gina-asthma',
    book: 'GINA Global Strategy for Asthma Management & Prevention',
    edition: 'Clinical Practice Reference',
    year: 2025,
    location: 'Inhaler Technique, Controller vs Reliever Use & Neuropsychiatric Safety Review',
  },
  'ref-rakhshani-ophthalmic-1405': {
    id: 'ref-rakhshani-ophthalmic-1405',
    book: 'داروهای چشمی: روش‌های تهیه و استفاده در داروخانه (دکتر صالح رخشانی)',
    edition: 'ویراست ۰۱ (ISICOPharm / مشهد)',
    year: 2026,
    location: 'بخش نخست، تاریخ ۱۴۰۵/۱/۲۷، صفحات ۱ تا ۱۹ (جدول ۳، نگهداری و چک‌لیست مصرف)',
  },
  'ref-uptodate-glucocorticoid-2013': {
    id: 'ref-uptodate-glucocorticoid-2013',
    book: 'UpToDate — Comparison of systemic glucocorticoid preparations',
    edition: 'Graphic 64138 Version 24.0',
    year: 2013,
    location: 'Oral/IV equivalent anti-inflammatory doses & mineralocorticoid activity footnotes',
  },
  'ref-abedi-pediatric-5th': {
    id: 'ref-abedi-pediatric-5th',
    book: 'Pediatric Dosing (گردآوری: دکتر فرشاد عابدی، علوم پزشکی مشهد)',
    edition: 'ویرایش پنجم',
    year: 2025,
    location: 'صفحات ۱ تا ۴ (آموکسی‌سیلین/کوآموکسی‌کلاو، آنتی‌بیوتیک‌ها، داروهای عمومی، شربت‌های سنی)',
  },
  'ref-iran-inhalers-guide': {
    id: 'ref-iran-inhalers-guide',
    book: 'راهنمای اسپری‌های استنشاقی و بینی ایران',
    edition: 'فایل پیوست ۵ جدوله',
    year: 2025,
    location: 'اسپری‌های ترکیبی، کورتیکواستروئید دهانی/بینی، آنتی‌کولینرژیک، بتا-۲ آگونیست و ماست‌سل',
  },
  'ref-medfacts-2004': {
    id: 'ref-medfacts-2004',
    book: 'MedFacts Pocket Guide of Drug Interactions (NPA: Bailie, Johnson, Mason, St. Peter)',
    edition: '2nd Edition (مرجع تاریخی ۲۰۰۴)',
    year: 2004,
    location: 'Pages 9–60 (based on Drug Interaction Facts 2004 & Stockley 5th ed.; verify current labels)',
  },
};

export const CLINICAL_EVIDENCE_NOTES: ClinicalEvidenceNote[] = [
  {
    id: 'fever-acetaminophen',
    genericKey: 'acetaminophen',
    topic: 'تب و درمان علامتی کودک',
    clinicalSummary: 'استامینوفن برای کاهش ناراحتی ناشی از تب به کار می‌رود؛ پاسخ به تب‌بر، عفونت باکتریایی را از ویروسی افتراق نمی‌دهد.',
    boundaries: 'این یادداشت هیچ دوز اختصاصی تعیین نمی‌کند. سن، وزن، فراورده، غلظت شربت و دریافت هم‌زمان استامینوفن باید بررسی شود.',
    references: ['nelson2019-fever'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'fever-ibuprofen',
    genericKey: 'ibuprofen',
    topic: 'تب و درد کودک',
    clinicalSummary: 'ایبوپروفن یکی از گزینه‌های علامتی تب و درد در کودکان است؛ درمان علامتی جایگزین ارزیابی علت تب و علائم هشدار نیست.',
    boundaries: 'حداقل سن مصرف، دهیدراتاسیون، بیماری کلیوی و دوز وابسته به وزن باید طبق اطلاعات روز محصول و پروتکل بالینی بازبینی شود.',
    references: ['nelson2019-fever', 'nelson2019-otitis'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'fever-aspirin',
    genericKey: 'aspirin',
    topic: 'هشدار تب‌بر اطفال',
    clinicalSummary: 'آسپرین به دلیل ارتباط با سندرم ری، برای کاهش تب معمول کودکان توصیه نمی‌شود.',
    boundaries: 'این هشدار به معنی ممنوعیت همه اندیکاسیون‌های تخصصی آسپرین در اطفال نیست؛ موارد اختصاصی فقط با تجویز و پایش متخصص است.',
    references: ['nelson2019-fever'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'aom-amoxicillin',
    genericKey: 'amoxicillin',
    topic: 'اوتیت میانی حاد (AOM)',
    clinicalSummary: 'در کودکانی که بر اساس سن، قطعیت تشخیص و شدت بیماری به آنتی‌بیوتیک نیاز دارند، نلسون آموکسی‌سیلین را درمان خط اول رایج ذکر می‌کند؛ مشاهده همراه با پیگیری برای بعضی موارد خفیف مطرح است.',
    boundaries: 'رژیم درمانی مختص AOM است، نه همه عفونت‌ها. پیش از تجویز، تشخیص، حساسیت به بتالاکتام، وزن، سن و راهنماهای جدید بررسی شوند.',
    references: ['nelson2019-otitis'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'aom-amoxicillin-clavulanate',
    genericKey: 'amoxicillin-clavulanate',
    topic: 'AOM و عدم پاسخ درمانی',
    clinicalSummary: 'در عدم بهبود پس از درمان اولیه، نلسون بررسی مجدد تشخیص و استفاده از گزینه‌هایی مانند آموکسی‌سیلین/کلاوولانات را مطرح می‌کند.',
    boundaries: 'انتخاب فراورده و نسبت آموکسی‌سیلین به کلاوولانات باید جداگانه تأیید شود؛ نتیجه اسکن یا AI مبنای تغییر درمان نیست.',
    references: ['nelson2019-otitis'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'diabetes-metformin',
    genericKey: 'metformin',
    topic: 'دیابت نوع ۲؛ تحمل گوارشی و ایمنی کلیه',
    clinicalSummary: 'عوارض گوارشی متفورمین غالباً با مصرف همراه غذا و افزایش تدریجی دوز کمتر می‌شوند. پایش عملکرد کلیه و ارزیابی ویتامین B12 در مصرف طولانی‌مدت اهمیت دارد.',
    boundaries: 'در eGFR کمتر از ۳۰ mL/min/1.73m² مصرف متفورمین منع دارد. شروع درمان در eGFR ۳۰ تا ۴۵ باید با برچسب روز و شرایط بیمار ارزیابی شود؛ دستور قطع پیرامون ماده حاجب برای همه بیماران یکسان نیست.',
    references: ['dipiro2023-diabetes', 'applied2024-diabetes'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'metformin-er-us-label',
    genericKey: 'metformin',
    topic: 'برچسب رسمی آمریکا: متفورمین آهسته‌رهش (ER)',
    clinicalSummary: 'در برچسب بررسی‌شده برای متفورمین ER، قرص باید کامل بلعیده شود و عملکرد کلیه پیش از درمان ارزیابی گردد. استفاده در eGFR کمتر از ۳۰ منع مصرف دارد و شروع در بازهٔ ۳۰ تا ۴۵ توصیه نمی‌شود.',
    boundaries: 'این داده مخصوص فراورده ER و برچسب آمریکایی پیوندشده است؛ دوز و اندیکاسیون آن نباید خودکار به فراورده‌های IR یا برندهای ایرانی تعمیم داده شود. وضعیت بیمار و برچسب همان فراورده بررسی شود.',
    references: ['dailymed2026-metformin-er'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'diabetes-guideline-2026',
    genericKey: 'metformin',
    topic: 'انتخاب درمان فردمحور دیابت نوع ۲ در راهنمای ۲۰۲۶',
    clinicalSummary: 'در رویکرد جدید ADA/EASD، انتخاب داروی کاهش قند بر اساس وضعیت فرد، بیماری قلبی‌عروقی و کلیوی و اهداف فراتر از HbA1c انجام می‌شود؛ متفورمین به‌تنهایی پاسخ پیش‌فرض برای همه بیماران نیست.',
    boundaries: 'این یادداشت خلاصهٔ راهنمای درمان است، نه دوز فردی یا تأیید داروی خاص در ایران. برای تصمیم نهایی توصیهٔ اصلی و دسترسی واقعی دارو بررسی شود.',
    references: ['medscape2026-type2dm'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'anticoagulation-warfarin',
    genericKey: 'warfarin',
    topic: 'وارفارین؛ INR، خونریزی و تغییرات درمان',
    clinicalSummary: 'نیاز به پایش INR با شروع و تغییر دوز، تغییر داروهای هم‌زمان و تغییر قابل‌توجه مصرف غذاهای حاوی ویتامین K افزایش می‌یابد؛ خونریزی مهم‌ترین عارضه بالینی است.',
    boundaries: 'هدف INR وابسته به اندیکاسیون است. هرگونه قطع، تغییر دوز یا برگشت اثر ضدانعقادی باید با ارزیابی وضعیت خونریزی و نظر درمانگر انجام شود.',
    references: ['dipiro2023-vte', 'applied2024-anticoagulation'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'ihd-clopidogrel',
    genericKey: 'clopidogrel',
    topic: 'ضدپلاکت در بیماری ایسکمیک قلب',
    clinicalSummary: 'پاسخ به کلوپیدوگرل متغیر است؛ عدم پایبندی، وضعیت CYP2C19 و تداخل برخی داروهای هم‌زمان از جمله بعضی PPIها می‌تواند مهم باشد.',
    boundaries: 'قطع خودسرانه ضدپلاکت پس از استنت خطرناک است. تصمیم درباره تغییر P2Y12 یا PPI باید با اندیکاسیون و وضعیت قلبی بیمار تطبیق داده شود.',
    references: ['dipiro2023-ihd'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'hypothyroidism-levothyroxine',
    genericKey: 'levothyroxine',
    topic: 'جایگزینی هورمون تیروئید و تداخل جذب',
    clinicalSummary: 'لووتیروکسین درمان جایگزینی استاندارد کم‌کاری تیروئید است. کلسیم، آهن و برخی داروها و غذاها می‌توانند جذب آن را کاهش دهند؛ تنظیم درمان با شاخص‌های تیروئیدی پیگیری می‌شود.',
    boundaries: 'فاصله مصرف از مکمل‌ها و هدف TSH در بارداری، نوزادی یا اختلال هیپوفیز یکسان نیست و باید با شرایط بیمار و فراورده به‌روز تطبیق داده شود.',
    references: ['dipiro2023-thyroid'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'gerd-omeprazole',
    genericKey: 'omeprazole',
    topic: 'مهارکننده پمپ پروتون؛ GERD و تداخل دارویی',
    clinicalSummary: 'مهارکننده‌های پمپ پروتون در GERD با علائم قابل‌توجه استفاده می‌شوند. در مصرف طولانی‌مدت، ضرورت ادامه درمان و عوارض بالقوه باید بازبینی شود؛ امپرازول می‌تواند با فعال‌سازی کلوپیدوگرل تداخل داشته باشد.',
    boundaries: 'مدت درمان، انتخاب فراورده و نحوه مصرف بر اساس اندیکاسیون متفاوت است؛ تغییر داروی ضدپلاکت یا PPI بدون بازبینی درمانی انجام نشود.',
    references: ['dipiro2023-gerd', 'dipiro2023-ihd'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'dyslipidemia-atorvastatin',
    genericKey: 'atorvastatin',
    topic: 'استاتین‌ها؛ پایش عوارض عضلانی',
    clinicalSummary: 'آتورواستاتین از داروهای کاهش LDL است. در صورت درد یا ضعف عضلانی غیرمعمول باید عوارض عضلانی استاتین و عوامل مستعدکننده بررسی شوند؛ سنجش روتین CK در بیمار بی‌علامت توصیه عمومی نیست.',
    boundaries: 'شدت درمان، تداخل با مهارکننده‌های CYP و وضعیت بیماری کبدی باید فردمحور بازبینی شوند؛ درد عضلانی به‌تنهایی اثبات رابدومیولیز نیست.',
    references: ['dipiro2023-dyslipidemia'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'hypertension-losartan',
    genericKey: 'losartan',
    topic: 'ARB در کنترل فشارخون',
    clinicalSummary: 'لوزارتان از دسته مسدودکننده‌های گیرنده آنژیوتانسین است. ارزیابی پاسخ فشارخون، عملکرد کلیه، پتاسیم و داروهای هم‌زمان در انتخاب و پیگیری درمان اهمیت دارد.',
    boundaries: 'بارداری، کم‌آبی، تنگی شریان کلیوی، مکمل پتاسیم و ترکیبات مؤثر بر محور رنین-آنژیوتانسین باید جداگانه بررسی شوند.',
    references: ['dipiro2023-hypertension'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'diabetes-basal-insulin',
    genericKey: 'insulin-glargine',
    topic: 'انسولین پایه؛ دیابت و ایمنی تزریق',
    clinicalSummary: 'انسولین‌های پایه بخشی از درمان فردمحور دیابت هستند. هیپوگلیسمی، تغییرات وزن و مشکلات محل تزریق باید ارزیابی شوند؛ چرخاندن محل تزریق اهمیت دارد.',
    boundaries: 'تعیین یا تغییر دوز انسولین تنها با توجه به نوع دیابت، قند خون، الگوی غذا، عوامل خطر هیپوگلیسمی و تأیید بالینی انجام شود.',
    references: ['dipiro2023-insulin'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'doac-rivaroxaban',
    genericKey: 'rivaroxaban',
    topic: 'ضدانعقاد خوراکی مستقیم؛ غذا و کلیه',
    clinicalSummary: 'دوزهای درمانی ۱۵ و ۲۰ میلی‌گرم ریواروکسابان برای جذب کامل باید همراه وعده غذایی مصرف شوند و تنظیم دوز بر اساس عملکرد کلیه (CrCl) و اندیکاسیون ضروری است.',
    boundaries: 'این یادداشت دوز فردی تعیین نمی‌کند؛ هم‌زمانی با NSAIDها و مهارکننده‌های قوی CYP3A4/P-gp باید پیش از تحویل بررسی شود.',
    references: ['ref-fda-labels-anticoag'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'doac-apixaban',
    genericKey: 'apixaban',
    topic: 'آپیکسابان؛ معیارهای کاهش دوز و خونریزی',
    clinicalSummary: 'تعیین دوز آپیکسابان در فیبریلاسیون دهلیزی بر اساس معیارهای سن، وزن و کراتینین سرم انجام می‌شود؛ پرهیز از قطع خودسرانه دارو اهمیت حیاتی دارد.',
    boundaries: 'برای تصمیم درباره جراحی یا تداخل با داروهای ضدپلاکت و NSAID باید برچسب رسمی فراورده و نظر متخصص قلب بررسی شود.',
    references: ['ref-fda-labels-anticoag'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'doac-dabigatran',
    genericKey: 'dabigatran',
    topic: 'دابیگاتران؛ حفظ تمامیت کپسول و ایمنی کلیه',
    clinicalSummary: 'کپسول دابیگاتران هرگز نباید باز یا خرد شود زیرا جذب آن به‌شدت بالا رفته و خطر خونریزی شدید ایجاد می‌کند. حساسیت بالا به رطوبت و عملکرد کلیه کلیدی است.',
    boundaries: 'در دریچه مکانیکی قلب منع مصرف دارد؛ تداخل با مهارکننده‌ها و القاکننده‌های P-gp باید دقیقاً ارزیابی شود.',
    references: ['ref-fda-labels-anticoag'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'lmwh-enoxaparin',
    genericKey: 'enoxaparin',
    topic: 'انوگزاپارین؛ پایش کلیه و پلاکت',
    clinicalSummary: 'در نارسایی شدید کلیوی (CrCl زیر ۳۰) تجمع دارو رخ می‌دهد و تنظیم دوز ضروری است. خروج حباب هوای سرنگ آماده توصیه نمی‌شود.',
    boundaries: 'زمان‌بندی تزریق پیرامون بی‌حسی نخاعی/اپیدورال باید طبق پروتکل تخصصی تعیین شود.',
    references: ['ref-fda-labels-anticoag'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'cardio-digoxin',
    genericKey: 'digoxin',
    topic: 'دیگوکسین؛ پنجره درمانی باریک و الکترولیت‌ها',
    clinicalSummary: 'افت پتاسیم یا منیزیم سرم و نارسایی کلیه خطر مسمومیت دیگوکسین را حتی در سطوح سرمی ظاهراً نرمال افزایش می‌دهند. پایش نبض و علائم اولیه (تهوع/اختلال دید) مهم است.',
    boundaries: 'هم‌زمانی با آمیودارون، وراپامیل و کلاریترومایسین نیازمند بازبینی دوز و پایش نزدیک سطح سرمی است.',
    references: ['ref-fda-labels-cardio'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'cardio-amiodarone',
    genericKey: 'amiodarone',
    topic: 'آمیودارون؛ نیمه‌عمر طولانی و پایش چندارگانی',
    clinicalSummary: 'آمیودارون نیازمند پایش دوره‌ای عملکرد تیروئید، کبد، ریه و فاصله QT است و به دلیل نیمه‌عمر بسیار طولانی، تداخل‌های آن با وارفارین و دیگوکسین مدت‌ها پایدار می‌ماند.',
    boundaries: 'هرگونه تغییر دوز داروهای ضدآریتمی یا ضدانعقاد هم‌زمان باید تحت نظر متخصص قلب انجام شود.',
    references: ['ref-fda-labels-cardio'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'cardio-simvastatin',
    genericKey: 'simvastatin',
    topic: 'سیمواستاتین؛ تداخل‌های قوی CYP3A4',
    clinicalSummary: 'سیمواستاتین بیشترین حساسیت را در بین استاتین‌های رایج به مهارکننده‌های CYP3A4 (مانند کلاریترومایسین، ایتراکونازول و وراپامیل) دارد.',
    boundaries: 'سقف دوز همراه با املودیپین، دیلتیازم، وراپامیل یا آمیودارون باید طبق برچسب به‌روز فراورده بازبینی شود.',
    references: ['ref-fda-labels-cardio'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'cardio-sacubitril-valsartan',
    genericKey: 'sacubitril-valsartan',
    topic: 'ARNI؛ فاصله ۳۶ ساعته با ACEi',
    clinicalSummary: 'شروع ساکوبیتریل/والزارتان پیش از گذشت ۳۶ ساعت از آخرین دوز مهارکننده ACE خطر آنژیوادم تهدیدکننده حیات ایجاد می‌کند.',
    boundaries: 'در بارداری منع مصرف دارد؛ پایش فشار خون، پتاسیم و کراتینین در هر تیتر دوز لازم است.',
    references: ['ref-fda-labels-cardio'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'cardio-spironolactone',
    genericKey: 'spironolactone',
    topic: 'اسپیرونولاکتون؛ خطر هایپرکالمی',
    clinicalSummary: 'هم‌زمانی با مهارکننده‌های RAAS (لوزارتان، والزارتان، انالاپریل)، کوتریموکسازول یا مکمل پتاسیم خطر افزایش شدید پتاسیم سرم را بالا می‌برد.',
    boundaries: 'پایش پتاسیم و eGFR پیش و پس از شروع و پرهیز از نمک‌های رژیمی پتاسیم‌دار باید بررسی شود.',
    references: ['ref-fda-labels-cardio'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'cardio-nitroglycerin',
    genericKey: 'nitroglycerin',
    topic: 'نیترات‌ها؛ منع مصرف مطلق با مهارکننده‌های PDE5',
    clinicalSummary: 'مصرف هم‌زمان نیترات‌ها با سیلدنافیل (تا ۲۴ ساعت) یا تادالافیل (تا ۴۸ ساعت) می‌تواند افت فشار خون کشنده ایجاد کند.',
    boundaries: 'نگهداری صحیح در ظرف تیره اصلی و ارجاع فوری درد قفسه سینه ادامه‌دار به اورژانس الزامی است.',
    references: ['ref-fda-labels-cardio'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'endocrine-sglt2',
    genericKey: 'empagliflozin',
    topic: 'مهارکننده SGLT2؛ حفاظت قلبی-کلیوی و DKA با قند نرمال',
    clinicalSummary: 'امپاگلیفلوزین علاوه بر کنترل قند، مزایای ثابت‌شده قلبی و کلیوی دارد؛ در بیماری حاد، کم‌آبی شدید یا پیش از جراحی بزرگ خطر کتواسیدوز دیابتی با قند نرمال مطرح است.',
    boundaries: 'زمان قطع موقت پیرامون جراحی و تفسیر eGFR باید با راهنمای به‌روز دیابت و نظر پزشک تطبیق یابد.',
    references: ['ref-ada-standards'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'endocrine-dapagliflozin',
    genericKey: 'dapagliflozin',
    topic: 'داپاگلیفلوزین؛ هیدراتاسیون و ایمنی جراحی',
    clinicalSummary: 'مصرف هم‌زمان با دیورتیک‌ها خطر کاهش حجم و افت فشار را بیشتر می‌کند؛ بهداشت فردی و مایعات کافی ریسک عفونت قارچی تناسلی را می‌کاهد.',
    boundaries: 'در بارداری و کتواسیدوز توصیه نمی‌شود و قوانین روز بیماری (Sick-day rules) باید بازبینی شوند.',
    references: ['ref-ada-standards'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'endocrine-sulfonylurea',
    genericKey: 'glibenclamide',
    topic: 'سولفونیل‌اوره؛ خطر افت طولانی قند خون',
    clinicalSummary: 'گلی‌بن‌کلامید به‌ویژه در سالمندان و کاهش عملکرد کلیه با خطر بالای هیپوگلیسمی طولانی همراه است و برخی آنتی‌بیوتیک‌ها/ضدقارچ‌ها این خطر را تشدید می‌کنند.',
    boundaries: 'انتخاب گزینه ایمن‌تر هم‌گروه و پایش مکرر قند خون باید توسط پزشک و داروساز بررسی شود.',
    references: ['ref-ada-standards'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'abx-clarithromycin',
    genericKey: 'clarithromycin',
    topic: 'کلاریترومایسین؛ مهار قوی CYP3A4 و QT',
    clinicalSummary: 'برخلاف آزیترومایسین، کلاریترومایسین مهارکننده قوی CYP3A4 و P-gp است و تداخل‌های مهمی با استاتین‌ها، کلشی‌سین، وارفارین، املودیپین و DOACها دارد.',
    boundaries: 'پیش از تحویل، بررسی تمام داروهای مزمن بیمار و سابقه طولانی بودن فاصله QT ضروری است.',
    references: ['ref-idsa-antimicrobial'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'abx-fluoroquinolone-cipro',
    genericKey: 'ciprofloxacin',
    topic: 'سیپروفلوکساسین؛ تاندون، شلاته‌شدن و CYP1A2',
    clinicalSummary: 'آهن، کلسیم، منیزیم، روی و آنتی‌اسیدها جذب سیپروفلوکساسین را شدیداً کاهش می‌دهند. هم‌زمانی با تیزانیدین منع مصرف مطلق دارد و با کورتون خطر آسیب تاندون افزایش می‌یابد.',
    boundaries: 'تنظیم فاصله زمانی، ارزیابی خطر QT و مصرف در سالمندان باید طبق برچسب به‌روز انجام شود.',
    references: ['ref-idsa-antimicrobial'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'abx-fluoroquinolone-levo',
    genericKey: 'levofloxacin',
    topic: 'لووفلوکساسین؛ قند خون، تاندون و QT',
    clinicalSummary: 'لووفلوکساسین علاوه بر خطر آسیب تاندون و شلاته‌شدن با کاتیون‌ها، می‌تواند نوسان قند خون و طولانی‌شدن QT ایجاد کند.',
    boundaries: 'در بیماران دیابتی، سالمند یا مصرف‌کننده کورتون ارزیابی گزینه جایگزین کم‌خطرتر توصیه می‌شود.',
    references: ['ref-idsa-antimicrobial'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'abx-tmpsmx',
    genericKey: 'tmp-smx',
    topic: 'کوتریموکسازول؛ هایپرکالمی و تداخل متوترکسات',
    clinicalSummary: 'کوتریموکسازول می‌تواند باعث افزایش شدید پتاسیم (به‌ویژه همراه ACEi/ARB/اسپیرونولاکتون)، افزایش INR با وارفارین و مسمومیت شدید همراه متوترکسات شود.',
    boundaries: 'بررسی حساسیت سولفونامیدی، هیدراتاسیون و وضعیت کلیوی پیش از تحویل لازم است.',
    references: ['ref-idsa-antimicrobial'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'abx-vancomycin',
    genericKey: 'vancomycin',
    topic: 'وانکومایسین؛ پایش کلیه و سرعت انفوزیون',
    clinicalSummary: 'درمان وریدی نیازمند سرعت انفوزیون ایمن و پایش عملکرد کلیه/سطح سرمی (AUC/Trough) است؛ ترکیب با جنتامایسین یا فروزماید ریسک نفروتوکسیسیتی را بالا می‌برد.',
    boundaries: 'فرم خوراکی فقط برای عفونت روده‌ای جذب‌نشده مؤثر است و جایگزین وریدی در عفونت سیستمیک نیست.',
    references: ['ref-idsa-antimicrobial'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'abx-rifampin',
    genericKey: 'rifampin',
    topic: 'ریفامپین؛ القاکننده فوق‌قوی آنزیم‌های کبدی',
    clinicalSummary: 'ریفامپین اثر ده‌ها دارو از جمله وارفارین، DOACها، ضدبارداری‌های هورمونی، کورتون‌ها و داروهای فشار/تیروئید را به شدت کاهش می‌دهد.',
    boundaries: 'تغییر رنگ نارنجی مایعات بدن بی‌خطر است اما بازبینی کامل تداخل‌ها و تست‌های کبدی اجباری است.',
    references: ['ref-idsa-antimicrobial'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'rheum-methotrexate',
    genericKey: 'methotrexate',
    topic: 'متوترکسات خوراکی؛ خطای مرگبار مصرف روزانه',
    clinicalSummary: 'در بیماری‌های خودایمنی متوترکسات فقط یک‌بار در هفته مصرف می‌شود. مصرف تصادفی روزانه خطر سرکوب کشنده مغز استخوان دارد.',
    boundaries: 'منع مصرف مطلق در بارداری و تداخل شدید با کوتریموکسازول؛ پایش منظم CBC و LFT الزامی است.',
    references: ['ref-acr-dmard'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'neuro-lithium',
    genericKey: 'lithium',
    topic: 'لیتیوم؛ پنجره درمانی باریک و تداخل NSAID',
    clinicalSummary: 'کم‌آبی، مصرف NSAIDها، ACEi/ARB یا دیورتیک‌های تیازیدی سطح سرمی لیتیوم را به‌سرعت بالا می‌برند. نمک و مایعات مصرفی باید ثابت بماند.',
    boundaries: 'تنظیم دوز صرفاً بر اساس سطح سرمی ۱۲ ساعته، کراتینین، TSH و نظر روان‌پزشک انجام می‌شود.',
    references: ['ref-fda-labels-neuro-psych'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'neuro-valproate',
    genericKey: 'sodium-valproate',
    topic: 'والپروات؛ تداخل کارباپنم/لاموتریژین و ایمنی بارداری',
    clinicalSummary: 'مروپنم سطح والپروات را ناگهان به‌شدت کاهش می‌دهد و والپروات خطر راش شدید لاموتریژین را دو برابر می‌کند. در زنان در سن باروری خطر تراتوژنیسیتی بالا دارد.',
    boundaries: 'هرگونه تغییر دوز یا داروهای هم‌زمان نیازمند هماهنگی نزدیک با متخصص مغز و اعصاب/روان‌پزشکی است.',
    references: ['ref-fda-labels-neuro-psych'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'neuro-lamotrigine',
    genericKey: 'lamotrigine',
    topic: 'لاموتریژین؛ تیتر آهسته و هشدار راش پوستی',
    clinicalSummary: 'افزایش سریع دوز یا شروع بدون تعدیل در مصرف‌کنندگان والپروات ریسک سندرم استیونز-جانسون را شدیداً افزایش می‌دهد.',
    boundaries: 'در صورت بروز راش جدید، تب یا زخم مخاطی، ارزیابی فوری پزشکی ضروری است.',
    references: ['ref-fda-labels-neuro-psych'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'neuro-tramadol',
    genericKey: 'tramadol',
    topic: 'ترامادول؛ خطر سندرم سروتونین و تضعیف تنفسی',
    clinicalSummary: 'ترکیب ترامادول با SSRI/SNRI خطر تشنج و سندرم سروتونین دارد و ترکیب با بنزودیازپین یا گاباپنتینوئیدها خطر تضعیف تنفسی را بالا می‌برد.',
    boundaries: 'در اطفال و نوجوانان منع یا محدودیت جدی دارد؛ جایگزین غیراپیوئیدی باید ارزیابی شود.',
    references: ['ref-fda-labels-neuro-psych'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'gi-pantoprazole',
    genericKey: 'pantoprazole',
    topic: 'پنتوپرازول؛ گزینه کم‌تداخل‌تر با کلوپیدوگرل',
    clinicalSummary: 'پنتوپرازول مهارکننده ضعیف‌تر CYP2C19 نسبت به امپرازول است و در بیماران مصرف‌کننده کلوپیدوگرل غالباً گزینه ارجح به شمار می‌رود.',
    boundaries: 'در مصرف طولانی‌مدت بدون اندیکاسیون روشن، ضرورت ادامه درمان و پایش منیزیم/B12 بازبینی شود.',
    references: ['ref-fda-labels-gi-pain'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'resp-salbutamol',
    genericKey: 'salbutamol',
    topic: 'سالبوتامول؛ شاخص کنترل آسم و تکنیک اسپری',
    clinicalSummary: 'سالبوتامول صرفاً داروی نجات سریع است؛ نیاز مکرر هفتگی نشانه کنترل ناکافی التهاب راه‌های هوایی و ضرورت بازبینی درمان نگهدارنده است.',
    boundaries: 'بتابلوکرهای غیرانتخابی (مانند پروپرانولول یا قطره تیمولول) می‌توانند اثر آن را تضعیف کنند.',
    references: ['ref-gina-asthma'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'resp-montelukast',
    genericKey: 'montelukast',
    topic: 'مونته‌لوکاست؛ پایش عوارض عصبی-روانی',
    clinicalSummary: 'مونته‌لوکاست داروی کنترل‌کننده است و در حمله حاد تنگی نفس بی‌اثر است. آگاهی والدین/بیمار از بروز کابوس، بی‌قراری یا تغییر خلق توصیه می‌شود.',
    boundaries: 'تصمیم درباره شروع یا تعویض درمان آسم باید مطابق شدت بیماری و راهنمای بالینی انجام شود.',
    references: ['ref-gina-asthma'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'cardio-ivabradine',
    genericKey: 'ivabradine',
    topic: 'ایوابرادین؛ ریتم سینوسی و مهارکننده‌های CYP3A4',
    clinicalSummary: 'ایوابرادین تنها در ریتم سینوسی و ضربان قلب استراحت بالا مؤثر است و با مهارکننده‌های قوی CYP3A4، وراپامیل یا دیلتیازم منع مصرف دارد.',
    boundaries: 'مصرف همراه غذا، پایش نبض و ارزیابی اختلال دید نوری (فسفن) پیش از رانندگی شبانه ضروری است.',
    references: ['ref-fda-labels-cardio'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'endocrine-coc-ld',
    genericKey: 'ethinylestradiol-levonorgestrel',
    topic: 'کنتراسپتیو ترکیبی خوراکی؛ ترومبوز و القاکننده‌های آنزیم',
    clinicalSummary: 'ریسک ترومبوآمبولی در زنان سیگاری بالای ۳۵ سال، میگرن با اورا و سابقه لخته بالا است. ریفامپین، کاربامازپین، فنی‌توئین و توپیرامات اثر آن را کاهش می‌دهند.',
    boundaries: 'هم‌زمانی با لاموتریژین نیز باعث افت سطح سرمی ضدتشنج می‌شود و نیازمند بازبینی متخصص است.',
    references: ['ref-fda-labels-cardio'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'neuro-ergotamine',
    genericKey: 'ergotamine',
    topic: 'ارگوتامین؛ خطر ایسکمی عروقی و تداخل CYP3A4',
    clinicalSummary: 'مصرف ارگوتامین با کلاریترومایسین، اریترومایسین، ایتراکونازول یا طی ۲۴ ساعت از تریپتان‌ها می‌تواند انقباض عروق کشنده ایجاد کند.',
    boundaries: 'در بارداری و بیماری عروق کرونر منع مصرف مطلق دارد؛ مصرف مکرر هفتگی باعث سردرد بازگشتی می‌شود.',
    references: ['ref-fda-labels-neuro-psych'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'neuro-topiramate',
    genericKey: 'topiramate',
    topic: 'توپیرامات؛ تراتوژنیسیتی، سنگ کلیه و ضدبارداری',
    clinicalSummary: 'توپیرامات خطر ناهنجاری جنینی و اسیدوز متابولیک دارد و در دوزهای بالاتر اثر قرص‌های ضدبارداری استروژن‌دار را کاهش می‌دهد.',
    boundaries: 'مصرف آب کافی، بررسی گلوکوم زاویه بسته حاد و پایش بی‌کربنات سرم در درمان‌های طولانی مهم است.',
    references: ['ref-fda-labels-neuro-psych'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'neuro-bupropion',
    genericKey: 'bupropion',
    topic: 'بوپروپیون؛ آستانه تشنج و CYP2D6',
    clinicalSummary: 'در سابقه تشنج یا اختلالات خوردن منع مصرف دارد. ترکیب با ترامادول ریسک تشنج را شدیداً بالا می‌برد و قرص آهسته‌رهش نباید خرد شود.',
    boundaries: 'رعایت حداقل فاصله بین نوبت‌های SR و پایش فشار خون/خلق‌وخو الزامی است.',
    references: ['ref-fda-labels-neuro-psych'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'neuro-haloperidol',
    genericKey: 'haloperidol',
    topic: 'هالوپریدول؛ فاصله QT و عوارض اکستراپیرامیدال',
    clinicalSummary: 'خطر طولانی شدن فاصله QT، آریتمی و سفتی عضلانی (اکستراپیرامیدال) در مصرف دوز بالا یا همراه داروهای QT دیگر مطرح است.',
    boundaries: 'در بیماری پارکینسون و روان‌پریشی ناشی از دمانس سالمندان احتیاط جدی یا منع مصرف دارد.',
    references: ['ref-fda-labels-neuro-psych'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'neuro-olanzapine',
    genericKey: 'olanzapine',
    topic: 'الانزاپین؛ پایش متابولیک منظم',
    clinicalSummary: 'الانزاپین بیشترین ریسک افزایش وزن، دیابت و اختلال چربی خون را در میان آنتی‌سایکوتیک‌های رایج دارد.',
    boundaries: 'پایش وزن، قند ناشتا/HbA1c و پروفایل لیپیدی در شروع و ادامه درمان ضروری است.',
    references: ['ref-fda-labels-neuro-psych'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'neuro-risperidone',
    genericKey: 'risperidone',
    topic: 'ریسپریدون؛ پرولاکتین و تداخل پارکینسون',
    clinicalSummary: 'ریسپریدون در دوزهای بالاتر می‌تواند باعث عوارض اکستراپیرامیدال و افزایش پرولاکتین شود و اثر لوودوپا را تضعیف می‌کند.',
    boundaries: 'شروع با دوز پایین در سالمندان و پایش متابولیک و QT توصیه می‌شود.',
    references: ['ref-fda-labels-neuro-psych'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'abx-pip-tazo',
    genericKey: 'piperacillin-tazobactam',
    topic: 'پیپراسیلین/تازوباکتام؛ ریسک کلیوی با وانکومایسین',
    clinicalSummary: 'ترکیب پیپراسیلین/تازوباکتام با وانکومایسین نسبت به وانکومایسین تنها ریسک آسیب حاد کلیوی را به‌طور محسوسی افزایش می‌دهد.',
    boundaries: 'تنظیم دوز بر اساس عملکرد کلیه، بار سدیم و بررسی حساسیت به پنی‌سیلین ضروری است.',
    references: ['ref-idsa-antimicrobial'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'abx-amikacin',
    genericKey: 'amikacin',
    topic: 'آمیکاسین؛ پایش سطح سرمی، کلیه و شنوایی',
    clinicalSummary: 'درمان با آمیکاسین نیازمند تنظیم دقیق دوز بر اساس وزن/CrCl و پایش سطح سرمی (TDM) برای کاهش سمیت کلیوی و گوش است.',
    boundaries: 'ترکیب با وانکومایسین یا فروزماید خطر آسیب شنوایی و کلیوی را افزایش می‌دهد.',
    references: ['ref-idsa-antimicrobial'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'gi-sulfasalazine',
    genericKey: 'sulfasalazine',
    topic: 'سولفاسالازین؛ پایش خون و مکمل فولات',
    clinicalSummary: 'سولفاسالازین جذب اسید فولیک را کاهش می‌دهد و نیازمند پایش دوره‌ای CBC و عملکرد کبد و کلیه است.',
    boundaries: 'در حساسیت به سولفونامیدها/سالیسیلات‌ها منع مصرف و در کمبود G6PD احتیاط جدی دارد.',
    references: ['ref-acr-dmard'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'neuro-donepezil',
    genericKey: 'donepezil',
    topic: 'دونپزیل؛ برادی‌کاردی و تضاد با آنتی‌کولینرژیک‌ها',
    clinicalSummary: 'داروهای آنتی‌کولینرژیک اثر دونپزیل در آلزایمر را خنثی می‌کنند؛ هم‌زمانی با بتابلوکرها یا دیگوکسین ریسک برادی‌کاردی و سنکوپ دارد.',
    boundaries: 'پایش نبض، اشتها/وزن و بازبینی لیست داروهای خواب‌آور سالمند توصیه می‌شود.',
    references: ['ref-fda-labels-neuro-psych'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'abx-azithromycin',
    genericKey: 'azithromycin',
    topic: 'آزیترومایسین؛ تفاوت در CYP3A4 و احتیاط QT',
    clinicalSummary: 'برخلاف کلاریترومایسین، آزیترومایسین مهارکننده مهم CYP3A4 نیست و برای بیماران مصرف‌کننده استاتین یا املودیپین گزینه کم‌تداخل‌تری است.',
    boundaries: 'ریسک طولانی شدن فاصله QT در بیماران قلبی یا هیپوکالمی همچنان نیازمند توجه است.',
    references: ['ref-idsa-antimicrobial'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'abx-doxycycline',
    genericKey: 'doxycycline',
    topic: 'داکسی‌سایکلین؛ حفاظت از مری، نور و منع مصرف با ایزوترتینوئین',
    clinicalSummary: 'شلاته‌شدن با آهن، کلسیم و لبنیات جذب را به‌شدت کم می‌کند و هم‌زمانی با ایزوترتینوئین خطر افزایش فشار داخل جمجمه دارد.',
    boundaries: 'مصرف با آب فراوان و نشستن/ایستادن حداقل ۳۰ دقیقه جهت پیشگیری از ازوفاژیت ضروری است.',
    references: ['ref-idsa-antimicrobial'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'abx-metronidazole',
    genericKey: 'metronidazole',
    topic: 'مترونیدازول؛ تداخل شدید با وارفارین و پرهیز از الکل',
    clinicalSummary: 'مهار متابولیسم وارفارین می‌تواند INR را طی چند روز به‌طور چشمگیر بالا ببرد و همراهی با الکل واکنش شبه‌دی‌سولفیرام ایجاد می‌کند.',
    boundaries: 'پایش سریع INR و پرهیز از الکل تا ۷۲ ساعت پس از اتمام دوره توصیه می‌شود.',
    references: ['ref-idsa-antimicrobial'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'abx-fluconazole',
    genericKey: 'fluconazole',
    topic: 'فلوکونازول؛ مهار CYP2C9/CYP3A4 و طولانی شدن QT',
    clinicalSummary: 'فلوکونازول سطح سرمی وارفارین، سولفونیل‌اوره‌ها و برخی استاتین‌ها را بالا می‌برد و می‌تواند فاصله QT را طولانی کند.',
    boundaries: 'در عفونت‌های موضعی، گزینه موضعی (مثل کلوتریمازول) ایمنی تداخلی بالاتری دارد.',
    references: ['ref-idsa-antimicrobial'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'abx-ceftriaxone',
    genericKey: 'ceftriaxone',
    topic: 'سفتریاکسون؛ منع ترکیب با کلسیم وریدی',
    clinicalSummary: 'مخلوط‌کردن یا تزریق هم‌زمان سفتریاکسون و محلول‌های حاوی کلسیم (مثل رینگر لاکتات) می‌تواند منجر به رسوب مرگبار در ریه و کلیه شود.',
    boundaries: 'در نوزادان نیازمند کلسیم وریدی منع مصرف مطلق دارد؛ در سایر بیماران باید شست‌وشوی کامل رگ یا خط جداگانه رعایت شود.',
    references: ['ref-idsa-antimicrobial'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'abx-terbinafine',
    genericKey: 'terbinafine',
    topic: 'تربینافین خوراکی؛ مهار قوی CYP2D6 و پایش کبدی',
    clinicalSummary: 'تربینافین خوراکی مهارکننده قوی CYP2D6 است و سطح بتابلوکرها، TCAها و برخی ضدافسردگی‌ها را افزایش می‌دهد.',
    boundaries: 'پایش عملکرد کبد (LFT) و بازبینی تداخل داروهای قلبی-روانی پیش از شروع دوره خوراکی ضروری است.',
    references: ['ref-idsa-antimicrobial'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'abx-acyclovir',
    genericKey: 'acyclovir',
    topic: 'آسیکلوویر و والاسیکلوویر؛ هیدراتاسیون و عملکرد کلیه',
    clinicalSummary: 'دفع عمدتاً کلیوی دارند؛ کم‌آبی یا مصرف هم‌زمان NSAIDها و داروهای نفروتوکسیک ریسک آسیب حاد کلیوی را بالا می‌برد.',
    boundaries: 'تعدیل دوز بر اساس eGFR و نوشیدن مایعات کافی ضروری است.',
    references: ['ref-idsa-antimicrobial'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'gi-ondansetron',
    genericKey: 'ondansetron',
    topic: 'اندانسترون؛ احتیاط فاصله QT و سندرم سروتونین',
    clinicalSummary: 'اندانسترون می‌تواند فاصله QT را طولانی کند، به‌ویژه در ترکیب با ماکرولیدها، فلوروکینولون‌ها یا اختلال الکترولیتی.',
    boundaries: 'پرهیز از ترکیب هم‌زمان با سایر داروهای QT-prolonging در بیماران پرخطر قلبی توصیه می‌شود.',
    references: ['ref-fda-labels-gi-pain'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'gi-domperidone',
    genericKey: 'domperidone',
    topic: 'دومپریدون؛ محدودیت دوز/مدت به دلیل ریسک QT',
    clinicalSummary: 'مصرف دوزهای بالا یا هم‌زمان با مهارکننده‌های CYP3A4 و داروهای طولانی‌کننده QT خطر آریتمی بطنی را افزایش می‌دهد.',
    boundaries: 'کمترین دوز مؤثر (حداکثر ۳۰ میلی‌گرم روزانه در بالغین) برای کوتاه‌ترین مدت و پرهیز در بیماری قلبی زمینه‌ای.',
    references: ['ref-fda-labels-gi-pain'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'neuro-levetiracetam',
    genericKey: 'levetiracetam',
    topic: 'لوتیراستام؛ تنظیم کلیوی و پایش تغییرات خلقی',
    clinicalSummary: 'لوتیراستام تداخل کبدی CYP کمی دارد اما نیازمند تنظیم دوز در نارسایی کلیه و پایش تحریک‌پذیری یا تغییر خلق است.',
    boundaries: 'در مصرف دوز بالای متوترکسات باید پاکسازی کلیوی و احتمال افزایش سمیت بررسی شود.',
    references: ['ref-fda-labels-neuro-psych'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'neuro-sertraline',
    genericKey: 'sertraline',
    topic: 'سرترالین؛ ریسک خونریزی با NSAID و سندرم سروتونین',
    clinicalSummary: 'سرترالین یکی از کم‌تداخل‌ترین SSRIها در بیماران قلبی است اما هم‌زمانی با NSAID خطر خونریزی گوارشی و با ترامادول خطر سندرم سروتونین را بالا می‌برد.',
    boundaries: 'پایش علائم اضطراب اولیه و سدیم سرم در سالمندان توصیه می‌شود.',
    references: ['ref-fda-labels-neuro-psych'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'neuro-fluoxetine',
    genericKey: 'fluoxetine',
    topic: 'فلوکستین؛ مهار طولانی CYP2D6 و نیمه‌عمر بالا',
    clinicalSummary: 'متابولیت فعال فلوکستین هفته‌ها باقی می‌ماند و CYP2D6 را مهار می‌کند؛ تداخل آن با ترامادول، بتابلوکرها و تاموکسیفن حائز اهمیت است.',
    boundaries: 'دوره پاک‌سازی طولانی پیش از تغییر به سایر داروهای سروتونرژیک ضروری است.',
    references: ['ref-fda-labels-neuro-psych'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'cardio-furosemide',
    genericKey: 'furosemide',
    topic: 'فروزماید؛ هیپوکالمی، سمیت دیگوکسین و تعامل با NSAID',
    clinicalSummary: 'کاهش پتاسیم و منیزیم ناشی از فروزماید مسمومیت دیگوکسین را تشدید می‌کند و NSAIDها اثر ادرارآور آن را تضعیف می‌نمایند.',
    boundaries: 'پایش الکترولیت‌ها، کراتینین، وزن روزانه و فشار خون در بیماران نارسایی قلبی و CKD ضروری است.',
    references: ['ref-fda-labels-cardio'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'cardio-amlodipine',
    genericKey: 'amlodipine',
    topic: 'املودیپین؛ سقف دوز سیمواستاتین و مهارکننده‌های CYP3A4',
    clinicalSummary: 'در مصرف هم‌زمان با املودیپین، سقف دوز سیمواستاتین ۲۰ میلی‌گرم در روز است و کلاریترومایسین می‌تواند خطر افت فشار و AKI را افزایش دهد.',
    boundaries: 'پایش فشار خون و بررسی ورم مچ پا (وابسته به دوز) توصیه می‌شود.',
    references: ['dipiro2023-hypertension', 'ref-fda-labels-cardio'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'cardio-valsartan',
    genericKey: 'valsartan',
    topic: 'والزارتان؛ پایش پتاسیم/کراتینین و منع مصرف در بارداری',
    clinicalSummary: 'هم‌زمانی با NSAIDها و دیورتیک‌ها خطر آسیب حاد کلیوی (Triple Whammy) دارد و ترکیب با اسپیرونولاکتون ریسک هایپرکالمی را بالا می‌برد.',
    boundaries: 'در بارداری منع مصرف مطلق دارد و نباید با ACEi یا آلیسکیرن ترکیب شود.',
    references: ['dipiro2023-hypertension', 'ref-fda-labels-cardio'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'cardio-enalapril',
    genericKey: 'enalapril',
    topic: 'انالاپریل؛ فاصله ۳۶ ساعته با ساکوبیتریل و پایش کلیه',
    clinicalSummary: 'ترکیب انالاپریل با ساکوبیتریل/والزارتان به دلیل خطر آنژیوادم کشنده منع مصرف مطلق دارد و نیازمند حداقل ۳۶ ساعت فاصله زمانی است.',
    boundaries: 'پایش پتاسیم، کراتینین، سرفه خشک و پرهیز در بارداری ضروری است.',
    references: ['dipiro2023-hypertension', 'ref-fda-labels-cardio'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'cardio-heparin',
    genericKey: 'heparin',
    topic: 'هپارین تزریقی (UFH)؛ غلظت، پایش aPTT و ریسک HIT',
    clinicalSummary: 'هپارین داروی پرخطر با غلظت‌های متفاوت ویال است؛ در مصرف درمانی پایش aPTT/anti-Xa و برای تمام بیماران پایش پلاکت جهت رد HIT الزامی است.',
    boundaries: 'پروتکل دوز دهی باید وزن‌محور و بر اساس گایدلاین بیمارستان باشد.',
    references: ['ref-fda-labels-anticoag'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'cardio-eplerenone',
    genericKey: 'eplerenone',
    topic: 'اپلرنون؛ هایپرکالمی و منع مصرف با مهارکننده‌های قوی CYP3A4',
    clinicalSummary: 'اپلرنون در ترکیب با کلاریترومایسین یا ایتراکونازول منع مصرف مطلق دارد و در همراهی با ACEi/ARB نیازمند پایش نزدیک پتاسیم سرم است.',
    boundaries: 'شروع در پتاسیم سرم بالا (>۵.۵ mEq/L) یا نارسایی شدید کلیه مجاز نیست.',
    references: ['ref-fda-labels-cardio'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'cardio-clonidine',
    genericKey: 'clonidine',
    topic: 'کلونیدین؛ پرهیز از قطع ناگهانی و تداخل با بتابلوکر',
    clinicalSummary: 'قطع ناگهانی کلونیدین خصوصاً در حضور بتابلوکر خطر بحران فشار خون بازگشتی شدید دارد.',
    boundaries: 'کاهش دوز باید تدریجی باشد و در صورت مصرف هم‌زمان بتابلوکر، بتابلوکر زودتر قطع گردد.',
    references: ['dipiro2023-hypertension', 'ref-fda-labels-cardio'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'cardio-indapamide',
    genericKey: 'indapamide',
    topic: 'اینداپامید؛ الکترولیت‌ها، لیتیوم و فاصله QT',
    clinicalSummary: 'افت پتاسیم ناشی از اینداپامید حساسیت به آریتمی‌های QT و مسمومیت دیگوکسین را بالا می‌برد و سطح سرمی لیتیوم را افزایش می‌دهد.',
    boundaries: 'پایش سدیم، پتاسیم و کراتینین به‌ویژه در سالمندان توصیه می‌شود.',
    references: ['dipiro2023-hypertension'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'rheum-azathioprine',
    genericKey: 'azathioprine',
    topic: 'آزاتیوپرین؛ تداخل مرگبار با آلوپورینول و پایش CBC',
    clinicalSummary: 'مهار گزانتین اکسیداز توسط آلوپورینول باعث تجمع شدید متابولیت‌های سمی آزاتیوپرین و پانسیتوپنی مرگبار می‌شود.',
    boundaries: 'پایش منظم CBC و LFT و بررسی فعالیت TPMT/NUDT15 پیش از شروع در پروتکل‌های تخصصی الزامی است.',
    references: ['ref-acr-dmard'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'immuno-cyclosporine',
    genericKey: 'cyclosporine',
    topic: 'سیکلوسپورین؛ پنجره درمانی باریک و تداخلات CYP3A4',
    clinicalSummary: 'تغییر برند بدون پایش سطح خون، مصرف هم‌زمان کلاریترومایسین/آزول‌ها/ریفامپین یا مسکن‌های NSAID خطر رد پیوند یا آسیب شدید کلیوی دارد.',
    boundaries: 'تنظیم دوز صرفاً توسط تیم فوق‌تخصصی پیوند بر اساس C0/C2 انجام شود.',
    references: ['ref-acr-dmard'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'immuno-tacrolimus',
    genericKey: 'tacrolimus',
    topic: 'تاکرولیموس؛ سطح سرمی Trough، قند خون و تداخلات CYP3A4',
    clinicalSummary: 'پنجره درمانی بسیار باریک دارد؛ مهارکننده‌ها و القاکننده‌های CYP3A4 و NSAIDها خطر سمیت کلیوی یا رد پیوند حاد را ایجاد می‌کنند.',
    boundaries: 'ثبات برند و زمان دقیق مصرف نسبت به خون‌گیری سطح دارو حیاتی است.',
    references: ['ref-acr-dmard'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'onc-tamoxifen',
    genericKey: 'tamoxifen',
    topic: 'تاموکسیفن؛ منع مصرف با مهارکننده‌های قوی CYP2D6',
    clinicalSummary: 'فلوکستین، پاروکستین، بوپروپیون و تربینافین خوراکی فعال‌شدن تاموکسیفن را مهار می‌کنند و خطر عود سرطان سینه را افزایش می‌دهند.',
    boundaries: 'پایش علائم لخته وریدی (VTE) و خونریزی غیرطبیعی واژینال الزامی است.',
    references: ['ref-fda-labels-neuro-psych'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'abx-linezolid',
    genericKey: 'linezolid',
    topic: 'لاینزولید؛ سندرم سروتونین و ترومبوسیتوپنی',
    clinicalSummary: 'به دلیل مهار برگشت‌پذیر MAO، هم‌زمانی با SSRI، SNRI، TCA و ترامادول خطر سندرم سروتونین تهدیدکننده حیات دارد.',
    boundaries: 'در مصرف بیش از ۱۰ تا ۱۴ روز پایش هفتگی CBC جهت افت پلاکت الزامی است.',
    references: ['ref-idsa-antimicrobial'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'neuro-fluvoxamine',
    genericKey: 'fluvoxamine',
    topic: 'فلووکسامین؛ قوی‌ترین مهارکننده CYP1A2',
    clinicalSummary: 'هم‌زمانی با تیزانیدین منع مصرف مطلق دارد و سطح سرمی تئوفیلین، وارفارین و کافئین را به‌شدت افزایش می‌دهد.',
    boundaries: 'مرور جامع تمام داروهای هم‌زمان پیش از شروع ضروری است.',
    references: ['ref-fda-labels-neuro-psych'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'neuro-paroxetine',
    genericKey: 'paroxetine',
    topic: 'پاروکستین؛ مهار قوی CYP2D6 و علائم ترک',
    clinicalSummary: 'نباید با تاموکسیفن ترکیب شود؛ نیمه‌عمر کوتاه آن باعث بروز سریع علائم ترک در قطع ناگهانی می‌شود.',
    boundaries: 'در بارداری به دلیل ریسک قلبی جنین، گزینه‌های جایگزین با متخصص بررسی شود.',
    references: ['ref-fda-labels-neuro-psych'],
    reviewStatus: 'pending-pharmacist-review',
  },
  {
    id: 'neuro-methylphenidate',
    genericKey: 'methylphenidate',
    topic: 'متیل‌فنیدات؛ پایش قلبی‌عروقی، رشد و منع مصرف با MAOI',
    clinicalSummary: 'داروی تحت کنترل است و نیازمند پایش فشار خون، نبض و قد/وزن کودکان است؛ هم‌زمانی با MAOI یا لاینزولید خطر بحران فشار خون دارد.',
    boundaries: 'پرهیز از مصرف اواخر روز برای جلوگیری از بی‌خوابی.',
    references: ['ref-fda-labels-neuro-psych'],
    reviewStatus: 'pending-pharmacist-review',
  },
];

export function normalizeEvidenceDrugKey(genericName: string): string | null {
  const name = genericName.toLowerCase().trim();
  if (name.includes('amoxicillin') && name.includes('clavulanate')) return 'amoxicillin-clavulanate';
  if (name.startsWith('amoxicillin')) return 'amoxicillin';
  if (name.startsWith('acetaminophen') || name.startsWith('paracetamol')) return 'acetaminophen';
  if (name.startsWith('ibuprofen')) return 'ibuprofen';
  if (name.startsWith('aspirin')) return 'aspirin';
  if (name.startsWith('metformin')) return 'metformin';
  if (name.startsWith('warfarin')) return 'warfarin';
  if (name.startsWith('clopidogrel')) return 'clopidogrel';
  if (name.startsWith('insulin glargine')) return 'insulin-glargine';
  if (name.startsWith('levothyroxine')) return 'levothyroxine';
  if (name.startsWith('omeprazole')) return 'omeprazole';
  if (name.startsWith('pantoprazole')) return 'pantoprazole';
  if (name.startsWith('atorvastatin')) return 'atorvastatin';
  if (name.startsWith('simvastatin')) return 'simvastatin';
  if (name.startsWith('losartan')) return 'losartan';
  if (name.startsWith('sacubitril')) return 'sacubitril-valsartan';
  if (name.startsWith('spironolactone')) return 'spironolactone';
  if (name.startsWith('nitroglycerin')) return 'nitroglycerin';
  if (name.startsWith('rivaroxaban')) return 'rivaroxaban';
  if (name.startsWith('apixaban')) return 'apixaban';
  if (name.startsWith('dabigatran')) return 'dabigatran';
  if (name.startsWith('enoxaparin')) return 'enoxaparin';
  if (name.startsWith('digoxin')) return 'digoxin';
  if (name.startsWith('amiodarone')) return 'amiodarone';
  if (name.startsWith('empagliflozin')) return 'empagliflozin';
  if (name.startsWith('dapagliflozin')) return 'dapagliflozin';
  if (name.startsWith('glibenclamide') || name.startsWith('glyburide')) return 'glibenclamide';
  if (name.startsWith('clarithromycin')) return 'clarithromycin';
  if (name.startsWith('ciprofloxacin')) return 'ciprofloxacin';
  if (name.startsWith('levofloxacin')) return 'levofloxacin';
  if (name.includes('sulfamethoxazole') && name.includes('trimethoprim')) return 'tmp-smx';
  if (name.startsWith('vancomycin')) return 'vancomycin';
  if (name.startsWith('rifampin')) return 'rifampin';
  if (name.startsWith('methotrexate')) return 'methotrexate';
  if (name.startsWith('lithium')) return 'lithium';
  if (name.includes('valproate') || name.includes('valproic')) return 'sodium-valproate';
  if (name.startsWith('lamotrigine')) return 'lamotrigine';
  if (name.startsWith('tramadol')) return 'tramadol';
  if (name.startsWith('salbutamol') || name.startsWith('albuterol')) return 'salbutamol';
  if (name.startsWith('montelukast')) return 'montelukast';
  if (name.startsWith('ivabradine')) return 'ivabradine';
  if (name.includes('ethinylestradiol')) return 'ethinylestradiol-levonorgestrel';
  if (name.startsWith('ergotamine')) return 'ergotamine';
  if (name.startsWith('topiramate')) return 'topiramate';
  if (name.startsWith('bupropion')) return 'bupropion';
  if (name.startsWith('haloperidol')) return 'haloperidol';
  if (name.startsWith('olanzapine')) return 'olanzapine';
  if (name.startsWith('risperidone')) return 'risperidone';
  if (name.startsWith('piperacillin')) return 'piperacillin-tazobactam';
  if (name.startsWith('amikacin')) return 'amikacin';
  if (name.startsWith('sulfasalazine')) return 'sulfasalazine';
  if (name.startsWith('donepezil')) return 'donepezil';
  if (name.startsWith('azithromycin')) return 'azithromycin';
  if (name.startsWith('doxycycline')) return 'doxycycline';
  if (name.startsWith('metronidazole')) return 'metronidazole';
  if (name.startsWith('fluconazole')) return 'fluconazole';
  if (name.startsWith('ceftriaxone')) return 'ceftriaxone';
  if (name.startsWith('terbinafine')) return 'terbinafine';
  if (name.startsWith('acyclovir') || name.startsWith('valacyclovir')) return 'acyclovir';
  if (name.startsWith('ondansetron')) return 'ondansetron';
  if (name.startsWith('domperidone')) return 'domperidone';
  if (name.startsWith('levetiracetam')) return 'levetiracetam';
  if (name.startsWith('sertraline')) return 'sertraline';
  if (name.startsWith('fluoxetine')) return 'fluoxetine';
  if (name.startsWith('furosemide')) return 'furosemide';
  if (name.startsWith('amlodipine')) return 'amlodipine';
  if (name.startsWith('valsartan')) return 'valsartan';
  if (name.startsWith('enalapril')) return 'enalapril';
  if (name.startsWith('heparin')) return 'heparin';
  if (name.startsWith('eplerenone')) return 'eplerenone';
  if (name.startsWith('clonidine')) return 'clonidine';
  if (name.startsWith('indapamide')) return 'indapamide';
  if (name.startsWith('azathioprine')) return 'azathioprine';
  if (name.startsWith('cyclosporine')) return 'cyclosporine';
  if (name.startsWith('tacrolimus')) return 'tacrolimus';
  if (name.startsWith('tamoxifen')) return 'tamoxifen';
  if (name.startsWith('linezolid')) return 'linezolid';
  if (name.startsWith('fluvoxamine')) return 'fluvoxamine';
  if (name.startsWith('paroxetine')) return 'paroxetine';
  if (name.startsWith('methylphenidate')) return 'methylphenidate';
  return null;
}

export function getClinicalEvidenceForDrug(genericName: string): ClinicalEvidenceNote[] {
  const key = normalizeEvidenceDrugKey(genericName);
  return key ? CLINICAL_EVIDENCE_NOTES.filter((item) => item.genericKey === key) : [];
}

/**
 * Review portals are navigational links, not content ingested or licensed
 * for copying. A portal link never implies that the current formulary's
 * drug values were verified by that service.
 */
export const EXTERNAL_REFERENCE_PORTALS = [
  {
    name: 'دارویاب',
    purpose: 'بررسی دستی فرآورده و برند بازار ایران',
    url: 'https://www.darooyab.ir/',
    status: 'external-manual-check',
  },
  {
    name: 'Medscape Drug Reference',
    purpose: 'بررسی دستی دوز، هشدار و تداخل در مرجع تخصصی',
    url: 'https://reference.medscape.com/',
    status: 'external-manual-check',
  },
  {
    name: 'UpToDate Lexidrug',
    purpose: 'مرجع اشتراکی برای بازبینی مجاز متخصص؛ محتوای آن وارد این مخزن نشده است',
    url: 'https://www.wolterskluwer.com/en/solutions/uptodate/pro/lexidrug',
    status: 'subscription-not-imported',
  },
  {
    name: 'DailyMed',
    purpose: 'متن رسمی برچسب‌های دارویی آمریکا؛ لزوماً مطابق بازار ایران نیست',
    url: 'https://dailymed.nlm.nih.gov/dailymed/',
    status: 'external-manual-check',
  },
] as const;
