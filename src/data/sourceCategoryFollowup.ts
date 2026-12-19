import type { ObservedCatalogAddition } from './observedCatalogAdditions';

type DarooyabRow = readonly [
  path: string, ingredient: string, name: string, nameFa: string, company: string,
  form: string, strength?: string, volumeMl?: number, variant?: string,
];
const drugs: readonly DarooyabRow[] = [
  ['3845097958931361/BENDEX-400-MG-TAB','Albendazole','Bendex','بنداکس','Medispray','قرص','400 mg'],
  ['1228038815/MEBENDAZOLE-MEHRDAROU-100MG-TAB','Mebendazole','Mebendazole Mehr Darou','مبندازول مهردارو','مهردارو','قرص','100 mg'],
  ['7903624331664920/ESCITALOPRAM-TEHRANDAROU-10-MG-Tab-ESCITALOTED','Escitalopram','Escitaloted','اس‌سیتالوتد','تهران دارو','قرص','10 mg'],
  ['1228047282/FLUOXETINE-PARSDAROU-20MG-CAP','Fluoxetine','Fluoxetine Pars Darou','فلوکستین پارس‌دارو','پارس دارو','کپسول','20 mg'],
  ['1228056451/ROMATOREST-200MG-TAB','Hydroxychloroquine','Romatorest','روماتورست','تهران دارو','قرص','200 mg'],
  ['1228048203/DICYCLOMINE-ALHAVI-60ML-SYRUP','Dicyclomine','Dicyclomine Alhavi','دی‌سیکلومین الحاوی','الحاوی','شربت',undefined,60],
  ['1228038280/METRONIDAZOLE-PARSDAROU-250MG-TAB','Metronidazole','Metronidazole Pars Darou','مترونیدازول پارس‌دارو','پارس دارو','قرص','250 mg'],
  ['1228115035/ALBUMIN-(HUMAN)-CSL-Injection,Solution-5,250ml','Albumin','Albumin Human CSL','آلبومین انسانی سی‌اس‌ال','CSL Behring','محلول تزریقی','5%',250],
  ['1228093425/OSTOMOD-10MG-TAB','Alendronate','Ostomod','استئومد','مداوا','قرص','10 mg'],
  ['1228114656/FORTEO-Injection,Solution-250-mcg-ml,2-4-ml','Teriparatide','Forteo','فورتئو','Lilly','محلول تزریقی','250 mcg/mL',2.4],
  ['1228177941/BUDECORT-Inhaler-200-mcg-dose','Budesonide','Budecort','بودکورت','Cipla','اسپری استنشاقی','200 mcg/dose'],
  ['1228033629/CLOBETASOL-EMAD-0-05-100G-OINT','Clobetasol','Clobetasol Emad','کلوبتازول عماد','عماد درمان پارس','پماد','0.05%',undefined,'۱۰۰ گرم'],
  ['1228088773/ACETYLCYSTEINE-PHARMACHEMIE-200MG-TAB','Acetylcysteine','Acetylcysteine Pharmachemie','استیل‌سیستئین فارماشیمی','فارماشیمی','قرص','200 mg'],
  ['1228112904/MUCOLIN-4MG-5ML-60ML-ELIXIR','Bromhexine','Mucolin','موکولین','تولید دارو','الگزیر','4 mg/5 mL',60],
  ['1228043833/PARKIN-C-FORTE-250-25MG-TAB','Levodopa-C','Parkin C Forte','پارکین سی فورت','البرز دارو','قرص','250 mg / 25 mg'],
  ['1228063039/SODIUM-CHLORIDE-0-9-SAMEN-1L-INF-P-BOTTLE','Sodium Chloride INF','Sodium Chloride Samen','سدیم کلراید ثامن','ثامن','محلول انفوزیون','0.9%',1000],
  ['1228143632/DESMONIX-0-1MG-ML-NASAL-SPRAY','Desmopressin','Desmonix','دزمونیکس','جابربن حیان','اسپری بینی','0.1 mg/mL'],
  ['1228041471/AZATHIOPRINE-MEHRDARU-50MG-TAB','Azathioprine','Azathioprine Mehr Darou','آزاتیوپرین مهردارو','مهردارو','قرص','50 mg'],
  ['1228064982/XYLOGEL-2-GEL','Lidocaine-Local','Xylogel','زایلوژل','سینا دارو','ژل','2%'],
  ['1228033872/OVOCEPT-LD-TAB','Contraceptive LD','Ovocept LD','اووسپت ال‌دی','ابوریحان','قرص'],
  ['1228055713/Livergol70-F-C-Tablet','Silybum marianum','Livergol 70','لیورگل ۷۰','گل دارو','قرص روکش‌دار'],
  ['1228102110/REMODON-10MG-TAB','Donepezil','Remodon','رمودون','ابوریحان','قرص','10 mg'],
  ['1228119477/SOPEXOL-0-18MG-TAB','Pramipexole','Sopexol','سوپکسول','سبحان دارو','قرص','0.18 mg'],
  ['1228051012/MODALUSIN-0-4MG-CAP','Tamsulosin','Modalusin','مدالوسین','مداوا','کپسول','0.4 mg'],
  ['1228045110/MEBENDAZOLE-RUZDAROU-100MG-TAB','Mebendazole','Mebendazole Ruz Darou','مبندازول روزدارو','روز دارو','قرص','100 mg'],
  ['1228112911/DICYCLOMINE-TOLIDDAROU-10MG-5ML-ELIXIR','Dicyclomine','Dicyclomine Tolid Darou','دی‌سیکلومین تولید دارو','تولید دارو','الگزیر','10 mg/5 mL'],
  ['1228131585/ACETYLCYSTEINE-AVICENNA-600MG-EFF-TAB','Acetylcysteine','Acetylcysteine Avicenna','استیل‌سیستئین آوه سینا','آوه سینا','قرص جوشان','600 mg'],
  ['1228113284/LEVODOPA-C-JALINOUS-100-10MG-TAB','Levodopa-C','Levodopa-C Jalinous','لوودوپا سی جالینوس','جالینوس','قرص','100 mg / 10 mg'],
  ['1228113277/LEVODOPA-C-JALINOUS-100-25-MG-TAB','Levodopa-C','Levodopa-C Jalinous','لوودوپا سی جالینوس','جالینوس','قرص','100 mg / 25 mg'],
  ['1228176661/AZARAM-25MG-TAB','Azathioprine','Azaram','آزارام','راموفارمین','قرص','25 mg'],
  ['1228041778/AZARAM-50MG-TAB','Azathioprine','Azaram','آزارام','راموفارمین','قرص','50 mg'],
  ['1228049781/BACLOFEN-ZAHRAVI-10MG-TAB','Baclofen','Baclofen Zahravi','باکلوفن زهراوی','زهراوی','قرص','10 mg'],
  ['2631332967524116/BACLOFEN-ZAHRAVI-25MG-TAB','Baclofen','Baclofen Zahravi','باکلوفن زهراوی','زهراوی','قرص','25 mg'],
  ['85997013920252/CALCITRIOL-Dana-0-25MCG-Softgel','Calcitriol','Calcitriol Dana','کلسی‌تریول دانا','دانا','سافت‌ژل','0.25 mcg'],
  ['1228055782/ZAVITROL-O-25MCG-CAPSULE--SOFT-GEL','Calcitriol','Zavitrol','زاویترول','زهراوی','سافت‌ژل','0.25 mcg'],
  ['1228054488/INTRATECT-Injection-50-mg-ml,100-ml(5-g)','Immune Globulin Intravenous','Intratect','اینتراتکت','Biotest','محلول تزریقی وریدی','50 mg/mL',100],
  ['1228119491/SOPEXOL-0-7MG-TAB','Pramipexole','Sopexol','سوپکسول','سبحان دارو','قرص','0.7 mg'],
  ['1228100888/BRIMONIDINE-DP-0-2-OPH-DROP','Brimonidine','Brimonidine DP','بریمونیدین دی‌پی','داروپخش','قطره چشمی','0.2%'],
  ['990063/Proflor-Pouya-Capsule','Saccharomyces boulardii','Proflor Pouya','پروفلور پویا','گسترش میلاد فارمد','کپسول'],
];

type SellerRow = readonly [
  path: string, section: NonNullable<ObservedCatalogAddition['directorySection']>,
  brand: string, brandFa: string, company: string, form: string, variant?: string, strength?: string,
];
const seller: readonly SellerRow[] = [
  ['supplement-glutamine-865/powder-glutamine-14294','sports','Doobis Glutamine','ال‌گلوتامین دوبیس','صنایع غذایی ایلیا پارس','پودر','۳۰۰ گرم'],
  ['supplement-glutamine-865/powder-l-glutamine-300-g-phantom-16598','sports','Phantom L-Glutamine','ال‌گلوتامین فانتوم','عرشیا مکمل','پودر','۳۰۰ گرم'],
  ['supplement-cla-871/capsule-eurhovital-cla-1000-mg-24595','sports','EuRho Vital CLA 1000','سی‌ال‌ای یوروویتال','حکیمان طب کار','کپسول','۳۰ عدد','1000 mg'],
  // 1600 mg is the branded serving label, not a per-capsule strength.
  ['supplement-cla-871/softgel-karen-cla-1600-mg--13874','sports','Karen CLA 1600','سی‌ال‌ای کارن ۱۶۰۰','کارن','سافت‌ژل','۹۰ عدد'],
  ['supplement-fiber-1154/powder-fitness-fiber-7317','sports','Optimum Nutrition Fitness Fiber','فیتنس فایبر','اپتیموم نوتریشن','پودر','۱۹۵ گرم'],
  ['supplement-sport-multivitamins-1008/capsule-wellman-sport-7946','sports','Wellman Sport','ول‌من اسپورت','ویتا آریا','کپسول','۳۰ عدد'],
  ['supplement-gainer-957/powder-doobis-gainer-1000-gr-14415','sports','Doobis Gainer','گینر دوبیس','صنایع غذایی ایلیا پارس','پودر','۱۰۰۰ گرم'],
  ['medical-equipment-digital-scale-466/digital-scale-digital-scale-ps-891-6184','devices','Beurer PS 891','ترازوی دیجیتال PS 891 بیورر','بیورر','ترازو'],
  ['medical-equipment-shaker-1086/shaker-shaker-optimum-nutrition-9027','devices','Optimum Nutrition Shaker','شیکر اپتیموم نوتریشن','اپتیموم نوتریشن','شیکر'],
  ['supplement-zink-972/tablet-uni-zinc-12833','nutrition','Uni Zinc','یونی زینک','ابیان دارو','قرص','۶۰ عدد'],
];

export const SOURCE_CATEGORY_FOLLOWUP: readonly ObservedCatalogAddition[] = [
  ...drugs.map(([path,ingredient,brand,brandFa,labelCompany,form,strength,volumeMl,variant]): ObservedCatalogAddition => ({
    id: 'library-darooyab-' + path.split('/')[0], source:'darooyab', productType:'دارو',
    sourceUrl:'https://www.darooyab.ir/B-' + path, ingredient,brand,brandFa,labelCompany,form,strength,volumeMl,variant,
  })),
  ...seller.map(([path,directorySection,brand,brandFa,labelCompany,form,variant,strength]): ObservedCatalogAddition => ({
    id:'library-darukade-' + path.slice(path.lastIndexOf('-') + 1), source:'darukade',
    productType: directorySection === 'devices' ? 'تجهیزات پزشکی' : 'مکمل',
    sourceUrl:'https://darukade.com/products/' + path, directorySection,brand,brandFa,labelCompany,form,variant,strength,
  })),
];
