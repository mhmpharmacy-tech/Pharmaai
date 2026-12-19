import type { ObservedCatalogAddition as Entry } from './observedCatalogAdditions';

type DarooyabPresentation = readonly [
  path: string, group: number, ingredient: string, brand: string, brandFa: string,
  listedCompany: string, form: string, strength?: string, volumeMl?: number,
];

// Each row was traced from the Martindale group to its generic list and then
// checked against the individual product page. These are browse-only facts.
const rows: readonly DarooyabPresentation[] = [
  ["1228176357/TEDAPHEN-400MG-CAP", 1, "Ibuprofen", "Tedaphen", "تدافن", "داروسازی تهران دارو", "کپسول", "400 mg"],
  ["1228176364/TEDAPHEN-200MG-CAP", 1, "Ibuprofen", "Tedaphen", "تدافن", "داروسازی تهران دارو", "کپسول", "200 mg"],
  ["1228101144/IBUPROFEN-PHARMACHIMI-100MG-5ML-SUSP", 1, "Ibuprofen", "Ibuprofen Pharmachimi", "ایبوپروفن فارماشیمی", "داروسازی فارماشیمی", "سوسپانسیون خوراکی", "100 mg/5 mL"],
  ["1228084157/IBUPROFEN-TEDAPHARM-100MG-5ML-120ML-SUSP", 1, "Ibuprofen", "Ibuprofen Tedapharm", "ایبوپروفن تدافارم", "داروسازی تهران دارو", "سوسپانسیون خوراکی", "100 mg/5 mL", 120],
  ["1228101205/ACETAMINOPHEN-BEHSA-100MG-ML-DROP", 1, "Acetaminophen", "Acetaminophen Behsa", "استامینوفن بهسا", "داروسازی بهسا", "قطره خوراکی", "100 mg/mL"],
  ["1228102226/ACETAMINOPHEN-BEHSA-120MG-5ML-60ML-SOL", 1, "Acetaminophen", "Acetaminophen Behsa", "استامینوفن بهسا", "داروسازی بهسا", "محلول خوراکی", "120 mg/5 mL", 60],
  ["1228064012/ACETAMINOPHEN-SOHA-325MG-TAB", 1, "Acetaminophen", "Acetaminophen Soha", "استامینوفن سها", "داروسازی سها", "قرص", "325 mg"],
  ["1228064029/ACETAMINOPHEN-SOHA-500MG-TAB", 1, "Acetaminophen", "Acetaminophen Soha", "استامینوفن سها", "داروسازی سها", "قرص", "500 mg"],
  ["1228066801/ACETAMINOPHEN-MINOO-60ML-SYRUP", 1, "Acetaminophen", "Acetaminophen Minoo", "استامینوفن مینو", "داروسازی مینو", "شربت", undefined, 60],
  ["1228088124/AMOXICILLIN-LOGHMAN-250MG-CAP", 3, "Amoxicillin", "Amoxicillin Loghman", "آموکسی‌سیلین لقمان", "داروسازی لقمان", "کپسول", "250 mg"],
  ["1228088179/AMOXICILLIN-LOGHMAN-500MG-CAP", 3, "Amoxicillin", "Amoxicillin Loghman", "آموکسی‌سیلین لقمان", "داروسازی لقمان", "کپسول", "500 mg"],
  ["1228065255/FARAMOX-BD-200MG-5ML-70ML-SUSP", 3, "Amoxicillin", "Faramox BD", "فاراموکس بی‌دی", "داروسازی فارابی", "سوسپانسیون خوراکی", "200 mg/5 mL", 70],
  ["1228036071/Faramox-FARABI-500-mg-ORAL-TABLET", 3, "Amoxicillin", "Faramox", "فاراموکس", "داروسازی فارابی", "قرص", "500 mg"],
  ["1228098659/AZITHROMYCIN-CHEMIDAROU-500MG-TAB", 3, "Azithromycin", "Azithromycin Chemidarou", "آزیترومایسین کیمیدارو", "داروسازی کیمیدارو", "قرص", "500 mg"],
  ["1228098642/AZITHROMYCIN-CHIMIDAROU-250MG-TAB", 3, "Azithromycin", "Azithromycin Chemidarou", "آزیترومایسین کیمیدارو", "داروسازی کیمیدارو", "قرص", "250 mg"],
  ["1228079276/ZITHROCHEM-200MG-5ML-15ML-SUSP", 3, "Azithromycin", "Zithrochem", "زیتروکم", "داروسازی کیمیدارو", "سوسپانسیون خوراکی", "200 mg/5 mL", 15],
  ["1228168796/ZITHROCHEM-200MG-5ML-30ML-SUSP", 3, "Azithromycin", "Zithrochem", "زیتروکم", "داروسازی کیمیدارو", "سوسپانسیون خوراکی", "200 mg/5 mL", 30],
  ["1228048951/SERTRAZINE-100MG-TAB", 4, "Sertraline", "Sertrazine", "سرترازین", "داروسازی رازک", "قرص", "100 mg"],
  ["1228039430/SERTRAZINE-50MG-TAB", 4, "Sertraline", "Sertrazine", "سرترازین", "داروسازی رازک", "قرص", "50 mg"],
  ["1228102653/SERTRALINE-MEDIPHARM-100MG-CAP", 4, "Sertraline", "Sertraline Medipharm", "سرترالین مدیفارم", "داروسازی کیش مدیفارم", "کپسول", "100 mg"],
  ["7541092578029884/METFORSAM-1000-MG-Tablet", 5, "Metformin", "Metforsam", "متفورسام", "داروسازی سامی ساز", "قرص", "1000 mg"],
  ["3076567043704278/METFORSAM-1000-MG-EXTENDED-RELEASE-Tablet", 5, "Metformin", "Metforsam", "متفورسام", "داروسازی سامی ساز", "قرص پیوسته‌رهش", "1000 mg"],
  ["9088212332644106/MERICUM-1000-MG-EXTENDED-RELEASE-Tablet", 5, "Metformin", "Mericum", "مری کوم", "داروسازی ابوریحان", "قرص پیوسته‌رهش", "1000 mg"],
  ["2473862952811476/MERICUM-500-MG-EXTENDED-RELEASE-Tablet", 5, "Metformin", "Mericum", "مری کوم", "داروسازی ابوریحان", "قرص پیوسته‌رهش", "500 mg"],
  ["2480706549874894/MAHBAMET-750-MG-EXTENDED-RELEASE-Tablet", 5, "Metformin", "Mahbamet", "مهبامت", "داروسازی مهبان دارو", "قرص پیوسته‌رهش", "750 mg"],
  ["3952165292428061/METFORMIN-SOBHAN-1000-MG-EXTENDED-RELEASE-Tablet", 5, "Metformin", "Metformin Sobhan", "متفورمین سبحان", "داروسازی سبحان دارو", "قرص پیوسته‌رهش", "1000 mg"],
  ["4961681473743930/METFORMIN-SOBHAN-500-MG-EXTENDED-RELEASE-Tablet", 5, "Metformin", "Metformin Sobhan", "متفورمین سبحان", "داروسازی سبحان دارو", "قرص پیوسته‌رهش", "500 mg"],
  ["5695480746092174/METGLIPT-50-500-mg-Tablet", 5, "Sitagliptin + Metformin", "Metglipt", "متگلیپت", "داروسازی سامی ساز", "قرص", "50 mg / 500 mg"],
  ["4324373624510691/METGLIPT-50-1000-mg-Tablet", 5, "Sitagliptin + Metformin", "Metglipt", "متگلیپت", "داروسازی سامی ساز", "قرص", "50 mg / 1000 mg"],
  ["1228037399/SALBUTAMOL-EXIR-2MG-TAB", 19, "Salbutamol", "Salbutamol Exir", "سالبوتامول اکسیر", "داروسازی اکسیر", "قرص", "2 mg"],
  ["1228162084/SALBUTAMOL-RAHA-2MG-5ML-120ML-SYRUP", 19, "Salbutamol", "Salbutamol Raha", "سالبوتامول رها", "داروسازی رها", "شربت", "2 mg/5 mL", 120],
  ["1228177309/ASTHALIN-Inhaler-2-5-mg-2-5-ml-For-Nebulization", 19, "Salbutamol", "Asthalin", "آستالین", "بهستان دارو", "محلول نبولایزر", "2.5 mg/2.5 mL"],
  ["1228172069/VENTOLIN-EVOHALER-Inhaler-100-mcg-dose", 19, "Salbutamol", "Ventolin Evohaler", "ونتولین ایووهالر", "جهان بهبود", "اسپری استنشاقی", "100 mcg/dose"],
  ["2473384268698169/SALBUAIR-2-5-mg-2-5-ml-Nebulization", 19, "Salbutamol", "Salbuair", "سالبوایر", "پارس بهروزان جم", "محلول نبولایزر", "2.5 mg/2.5 mL"],
  ["1228133244/AMLODIPINE-SHAHREDAROU-10MG-TAB", 20, "Amlodipine", "Amlodipine Shahr Darou", "آملودیپین شهر دارو", "داروسازی شهر دارو", "قرص", "10 mg"],
  ["1228083723/AMLODIPINE-SHAHRDAROU-5MG-TAB", 20, "Amlodipine", "Amlodipine Shahr Darou", "آملودیپین شهر دارو", "داروسازی شهر دارو", "قرص", "5 mg"],
  ["1737480078180931/LOSARTAN-MAAD-50-MG-Tablet", 20, "Losartan", "Losartan Maad", "لوزارتان ماد", "داروسازی ماد", "قرص", "50 mg"],
  ["1343752436822614/LOSARTAN-MAAD-25-MG-Tablet", 20, "Losartan", "Losartan Maad", "لوزارتان ماد", "داروسازی ماد", "قرص", "25 mg"],
  ["6846940568883507/LOSEXIR-25-mg-Tablet", 20, "Losartan", "Losexir", "لوزکسیر", "داروسازی اکسیر", "قرص", "25 mg"],
  ["3488240993937549/LOSEXIR-50-mg-Tablet", 20, "Losartan", "Losexir", "لوزکسیر", "داروسازی اکسیر", "قرص", "50 mg"],
  ["1228138942/MAXOPRAZOL-20MG-TAB", 31, "Esomeprazole", "Maxoprazol", "مکسوپرازول", "داروسازی سامی ساز", "قرص", "20 mg"],
  ["1228138935/MAXOPRAZOL-40MG-TAB", 31, "Esomeprazole", "Maxoprazol", "مکسوپرازول", "داروسازی سامی ساز", "قرص", "40 mg"],
  ["1228177361/NEXIPHARM-40MG-CAP", 31, "Esomeprazole", "Nexipharm", "نکسی‌فارم", "داروسازی کیش مدیفارم", "کپسول", "40 mg"],
  ["1228177354/NEXIPHARM-20MG-CAP", 31, "Esomeprazole", "Nexipharm", "نکسی‌فارم", "داروسازی کیش مدیفارم", "کپسول", "20 mg"],
  ["1228076794/PANTOPRAZOLE-MEHRDAROU-20MG-TAB", 31, "Pantoprazole", "Pantoprazole Mehr Darou", "پنتوپرازول مهر دارو", "داروسازی مهر دارو", "قرص", "20 mg"],
  ["1228148095/PEPTICARE-40MG-FOR-INFUSION", 31, "Pantoprazole", "Pepticare", "پپتیکر", "داروسازی روناک دارو", "پودر لیوفیلیزه برای انفوزیون", "40 mg"],
  ["1228076800/PANTOPRAZOLE-MEHRDAROU-40MG-TAB", 31, "Pantoprazole", "Pantoprazole Mehr Darou", "پنتوپرازول مهر دارو", "داروسازی مهر دارو", "قرص", "40 mg"],
];

export const DAROOYAB_PRESENTATION_BATCH: readonly Entry[] = rows.map(
  ([path,martindaleGroup,ingredient,brand,brandFa,labelCompany,form,strength,volumeMl]) => ({
    id: 'library-darooyab-' + path.split('/')[0],
    source: 'darooyab',
    sourceUrl: 'https://www.darooyab.ir/B-' + path,
    productType: 'دارو',
    martindaleGroup, ingredient, brand, brandFa, labelCompany, form, strength, volumeMl,
  }),
);
