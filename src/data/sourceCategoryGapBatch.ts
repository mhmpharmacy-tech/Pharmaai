import type { ObservedCatalogAddition as Entry } from './observedCatalogAdditions';

type DarooyabRow = readonly [
  path: string, group: number, brand: string, brandFa: string, company: string | undefined, form: string,
  ingredient?: string, strength?: string, volumeMl?: number, variant?: string, type?: Entry['productType'],
];

// Group numbers come from the source's published group-to-generic lists, not inferred uses.
const dara: readonly DarooyabRow[] = [
  ['1937513814554494/TEYSUNO-20mg-5-8mg-15-8mg-Capsule',13,'Teysuno','تی‌سونو','Nordic Pharma','کپسول','Tegafur + Gimeracil + Oteracil','20 mg / 5.8 mg / 15.8 mg'],
  ['1228034145/HEXODINE-0-2-300ML-MOUTHWASH',27,'Hexodine','هگزودین','دنیای بهداشت','دهان‌شویه','Chlorhexidine','0.2%',300],
  ['1228034114/HEXODINE-0-12-300ML-MOUTHWASH',27,'Hexodine','هگزودین','دنیای بهداشت','دهان‌شویه','Chlorhexidine','0.12%',300],
  ['1228039812/CHLORHEXIDINE-BEHSA-0-2-250ML-MOUTHWASH',27,'Chlorhexidine Behsa','کلرهگزیدین بهسا','بهسا','دهان‌شویه','Chlorhexidine','0.2%',250],
  ['1228051104/TOLIDINE-10-60ML-SOLUTION',27,'Tolidine','تولیدین','تولید دارو','محلول موضعی','Povidone-iodine','10%',60],
  ['1228050855/TOLIDINE-10-250ML-SOLUTION',27,'Tolidine','تولیدین','تولید دارو','محلول موضعی','Povidone-iodine','10%',250],
  ['1228050886/TOLIDINE-7-5-250ML-SCRUB',27,'Tolidine Scrub','تولیدین اسکراب','تولید دارو','محلول اسکراب','Povidone-iodine','7.5%',250],
  ['1228091490/DIPRIVAN-Injection-10mg-ml,50-ml',32,'Diprivan','دیپریوان','AstraZeneca','ویال تزریقی','Propofol','10 mg/mL',50],
  ['1228091483/DIPRIVAN-Injection-10mg-ml,20-ml',32,'Diprivan','دیپریوان','AstraZeneca','ویال تزریقی','Propofol','10 mg/mL',20],
  ['1228168789/PROPOVEN-2-Injection-20mg-ml,50-ml',32,'Propoven 2%','پروپوون','Fresenius Kabi','ویال تزریقی','Propofol','20 mg/mL',50],
  ['5349695588497776/ESMERON-10-mg-1mL-5-ml-Amp',37,'Esmeron','ازمرون','Organon','آمپول','Rocuronium bromide','10 mg/mL',5],
  ['9827480878112563/ROCURONIUM-BROMIDE-KABI-10-mg-1mL-10-ml-Amp',37,'Rocuronium Kabi','روکورونیوم کابی','Fresenius Kabi','آمپول','Rocuronium bromide','10 mg/mL',10],
  ['1228045844/IPOSTIGMINE-2-5MG-1ML-AMP',42,'Ipostigmine','ایپوستیگمین','کاسپین تأمین','آمپول','Neostigmine','2.5 mg/mL',1],
  ['1228052620/IPOSTIGMIN-0-5MG-1ML-AMP',42,'Ipostigmine','ایپوستیگمین','کاسپین تأمین','آمپول','Neostigmine','0.5 mg/mL',1],
  ['4614460649613002/MYASTOSIN-60-mg-Tablet',42,'Myastosin','میاستوسین','پور سینا','قرص','Pyridostigmine','60 mg'],
  ['1228099113/PERMETHRIN-GILARANCO-1-60ML-SHAMPOO-NIXETRIN-',43,'Nixetrin','نیکسترین','گیلارانکو','شامپو','Permethrin','1%',60],
  ['5439037396857628/KAMETRIN-5-30-gr-Topical-Cream',43,'Kametrin','کامترین','گیلارانکو','کرم موضعی','Permethrin','5%',undefined,'۳۰ گرم'],
  ['2271578463111226/KAMETRIN-5-60-gr-Topical-Cream',43,'Kametrin','کامترین','گیلارانکو','کرم موضعی','Permethrin','5%',undefined,'۶۰ گرم'],
  ['1228057960/ARTELAC-Drop,Ophthalmic-1-6-mg-0-5-ml',48,'Artelac','آرتلاک','Bausch & Lomb / Chauvin','قطره چشمی','Hypromellose','1.6 mg/0.5 mL'],
  ['1228039706/LUBRATEX-OPH-OINT',48,'Lubratex','لوبراتکس','سینا دارو','پماد چشمی'],
  ['1228211690/ATOBIOX-40MG-CAP',49,'Atobiox','آتوبایوکس','باختر بیوشیمی','کپسول','Atomoxetine','40 mg'],
  ['1228211706/ATOBIOX-60MG-CAP',49,'Atobiox','آتوبایوکس','باختر بیوشیمی','کپسول','Atomoxetine','60 mg'],
  ['4912109769339165/Review-Multi-Purpose-120-ml-Solution',53,'Review Multi Purpose','محلول لنز ریویو','پارس فارمد آریا','محلول شست‌وشوی لنز',undefined,undefined,120,undefined,'بهداشتی'],
  ['6556579529168850/ReNu-Multi-Plus-Purpose-Solution-240-ml',53,'ReNu MultiPlus','محلول لنز رنیو مولتی‌پلاس',undefined,'محلول شست‌وشوی لنز',undefined,undefined,240,undefined,'بهداشتی'],
  ['90811138528667/Comogin-Mouth-Gel',59,'Comogin','کاموژین','سیمرغ داروی عطار','ژل دهانی','Propolis'],
  ['980055/BAR-E-MOUM-Tab',59,'Bar-e Moum','بره‌موم','سورن تک توس','قرص روکش‌دار','Propolis'],
  ['990506/Kids-Beemmune-Spray',59,'Kids Beemmune','بیمیون کیدز','گیاه سبز زندگی','اسپری','Propolis + Honey'],
  ['8704387215543735/Beemmune-Spray',59,'Beemmune','بیمیون','گیاه سبز زندگی','اسپری','Propolis + Honey'],
  ['5367607573208251/NALOXONE-AMOMED-0-4-mg-1mL-AMP',21,'Naloxone Amomed','نالوکسان آمود','G.L. Pharma','آمپول','Naloxone','0.4 mg/mL',1],
  ['1228025686/OMNIPAQUE-Injection-240-mg-I-ml,50-ml',23,'Omnipaque','امنی‌پک','GE HealthCare','ویال تزریقی','Iohexol','240 mg iodine/mL',50],
  ['1228026379/OMNIPAQUE-Injection-300-mg-I-ml,50-ml',23,'Omnipaque','امنی‌پک','GE HealthCare','ویال تزریقی','Iohexol','300 mg iodine/mL',50],
  ['1228128844/MISOGLANDIN-200MCG-TAB',44,'Misoglandin','میزوگلندین','سامی‌ساز','قرص','Misoprostol','200 mcg'],
  ['4752914505372398/TETRABENAZINE-HAKIM-25MG-TAB',58,'Tetrabenazine Hakim','تترابنازین حکیم','حکیم','قرص','Tetrabenazine','25 mg'],
  ['7218761724002499/LinX-Continuous-Glucose-Monitoring-Sensor',62,'LinX CGM Sensor','سنسور پایش مداوم قند خون لینکس',undefined,'سنسور پایش قند',undefined,undefined,undefined,undefined,'تجهیزات پزشکی'],
  ['7081085943757245/FARMISOL-1-Lit-Antiseptic-Topical-Spray',62,'Farmisol','فارمیسل','گل درمان ارشیا','اسپری موضعی',undefined,undefined,1000,undefined,'بهداشتی'],
  ['1228141102/GLYCOPHOS-Injection-216-mg-1mL-20ml',40,'Glycophos','گلیکوفوس','Fresenius Kabi','ویال تزریقی','Glycerophosphoric acid','216 mg/mL',20],
  ['9797294284595313/METAIODOBENZYL-GUANIDINE-(I-131)-0-5-mCi-Solution-For-Injection',45,'Iobenguane I-131','آیوبنگوان ید-۱۳۱','پارس ایزوتوپ','محلول تزریقی','Iobenguane I-131','0.5 mCi'],
  ['6102135852245457/METAIODOBENZYL-GUANIDINE-(I-131)-50-mCi-Solution-For-Injection',45,'Iobenguane I-131','آیوبنگوان ید-۱۳۱','پارس ایزوتوپ','محلول تزریقی','Iobenguane I-131','50 mCi'],
  ['4463776872458318/WHARTOCELL-30000000-cells-3ml-Suspension-For-Injection',61,'Whartocell','وارتوسل','سل تک فارمد','سوسپانسیون تزریقی','Human allogeneic umbilical cord tissue-derived mesenchymal stromal cells','30 million cells/3 mL',3],
];

type SellerRow = readonly [
  path: string, section: NonNullable<Entry['directorySection']>, brand: string, brandFa: string,
  company: string, form: string, variant?: string, volumeMl?: number,
  publicListingNodes?: readonly string[],
];

const retail: readonly SellerRow[] = [
  ['cosmetic-toothpaste-188/toothpaste-total-care-toothpaste-31100','care','Total Care Toothpaste','خمیردندان توتال کر','ایران آوندفر','خمیردندان','۱۰۰ گرم'],
  ['cosmetic-mouthwash-804/solution-general-fresh-mint-mouth-wash-6199','care','General Fresh Mint Mouth Wash','دهان‌شویه کامل بدون الکل روژین','روژین','دهان‌شویه',undefined,330],
  ['cosmetic-floss-803/dental-floss-pro-sense-floss-3950','care','Pro Sense Floss','نخ دندان پرو سنس','سیلانه سبز','نخ دندان','۵۰ متر'],
  ['cosmetic-toothbrush-743/toothbrush-travel-medium-toothbrush-6544','care','Travel Medium Toothbrush','مسواک مسافرتی متوسط','به‌آرا پردیس پایون','مسواک'],
  ['cosmetic-nipple-care-1399/cream-nipple-cream-30-g-1698','children','Nipple Cream','کرم شقاق سینه پارس حیان','پارس حیان','کرم','۳۰ گرم'],
  ['cosmetic-strech-mark-recovery-94/cream-anti-stretch-mark-cream-2991','children','Anti Stretch Mark Cream','کرم ترک پوست دکتر اخوی','دکتر اخوی','کرم',undefined,75],
  ['cosmetic-pacifier-815/pacifier-orthodontic-luminescent-pacifier-483-16581','children','Orthodontic Luminescent Pacifier 483','پستانک شب‌تاب ارتودنسی مدل ۴۸۳','شکوفامنش','پستانک'],
  // Multipack counts differ between seller title and specifications; record only the verified size number.
  ['cosmetic-diaper-814/diaper-baby-diapers-5-unique-3d-technology-11683','children','Molfix Diapers Size 5','پوشک مولفیکس سایز ۵','مولفیکس','پوشک','سایز ۵'],
  ['cosmetic-diaper-814/diaper-baby-diapers-4-3d-technology-7096','children','Molfix Diapers Size 4','پوشک مولفیکس سایز ۴','مولفیکس','پوشک','سایز ۴'],
  ['cosmetic-baby-bottle-816/baby-bottle-baby-bottle-373-7046','children','Baby Land Bottle 373','شیشه‌شیر بی‌بی‌لند مدل ۳۷۳','بی‌بی‌لند','شیشه‌شیر',undefined,240],
  ['cosmetic-baby-bottle-816/baby-bottle-baby-bottle-374-7047','children','Baby Land Bottle 374','شیشه‌شیر بی‌بی‌لند مدل ۳۷۴','بی‌بی‌لند','شیشه‌شیر',undefined,150],
  ['orthopedic-patella-stabilizer-792/knee-support-neoprene-knee-stabilizer-5021-20979','devices','Neoprene Knee Stabilizer 5021','زانوبند چهار فنره نئوپرنی مدل ۵۰۲۱','همیار طب کسری','زانوبند',undefined,undefined,['dk-2481']],
  ['orthopedic-elbow-supports-247/elbow-support-neoprene-elbow-support-2050-21025','devices','Neoprene Elbow Support 2050','آرنج‌بند نئوپرنی مدل ۲۰۵۰','همیار طب کسری','آرنج‌بند',undefined,undefined,['dk-2495']],
  ['orthopedic-wrist-splint-with-elastic-strap-789/wrist-support-opelon-wrist-support-3150-21050','devices','Opelon Wrist Support 3150','مچ‌بند آتل‌دار اپلون مدل ۳۱۵۰','همیار طب کسری','مچ‌بند','سایز آزاد',undefined,['dk-2478']],
  ['cosmetic-electric-toothbrush-935/toothbrush-vitality-3d-white-luxe-4789','devices','Vitality 3D White Luxe','مسواک برقی ویتالیتی تری‌دی وایت','پروکتر اند گمبل','مسواک برقی'],
  ['medical-equipment-gloves-1126/gloves-latex-powder-free-examination-gloves-100-21915','devices','Harir Latex Examination Gloves','دستکش معاینه لاتکس بدون پودر حریر','دستکش حریر ایران','دستکش معاینه','۱۰۰ عدد'],
  ['cosmetic-laundry-1184/powder-soap-powder-for-automatic-washing-machine-12169','care','Firooz Automatic Laundry Soap Powder','پودر صابون ماشین لباسشویی فیروز','فیروز','پودر شوینده','۴۰۰ گرم'],
  ['cosmetic-lip-repair-649/lip-balm-intense-moisturizing-lip-balm-45-g-4142','care','Intense Moisturizing Lip Balm','بالم لب مرطوب‌کننده پارس حیان','پارس حیان','بالم لب','۴٫۵ گرم'],
  ['cosmetic-concealer-913/concealer-trio-active-eye-concealer-spf25-4190','care','Trio Active Eye Concealer SPF25','کانسیلر دور چشم SPF25 دکتر اخوی','دکتر اخوی','کانسیلر',undefined,15],
  ['cosmetic-cc-cream-1373/cream-cinere-cc-cream-spf40-23411','care','Cinere CC Cream SPF40','سی‌سی کرم سینره SPF40','طبیعت زنده','کرم',undefined,40],
  ['orthopedic-living-pillow-794/pillow-orthopedic-seat-cushion-7635','devices','Arang Orthopedic Seat Cushion','بالشت ارتوپدی دنبالچه آرنگ','آرنگ','بالشت طبی',undefined,undefined,['dk-2480']],
];

export const SOURCE_CATEGORY_GAP_BATCH: readonly Entry[] = [
  ...dara.map(([path,martindaleGroup,brand,brandFa,labelCompany,form,ingredient,strength,volumeMl,variant,productType]): Entry => ({
    id: 'library-darooyab-' + path.split('/')[0], source:'darooyab', productType:productType ?? 'دارو',
    sourceUrl:'https://www.darooyab.ir/B-' + path, martindaleGroup, brand,brandFa,labelCompany,form,ingredient,strength,volumeMl,variant,
  })),
  ...retail.map(([path,directorySection,brand,brandFa,labelCompany,form,variant,volumeMl,publicListingNodes]): Entry => ({
    id: 'library-darukade-' + path.slice(path.lastIndexOf('-')+1), source:'darukade',
    sourceUrl:'https://darukade.com/products/' + path,
    productType:path.startsWith('orthopedic-') || form === 'دستکش معاینه' ? 'تجهیزات پزشکی' : 'بهداشتی',
    directorySection,brand,brandFa,labelCompany,form,variant,volumeMl,publicListingNodes,
  })),
];
