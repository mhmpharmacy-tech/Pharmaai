// Synthetic alert expectations for the current screening scope. A negative
// means no targeted alert is expected, never a declaration of clinical safety.
import { evaluateDrugDiseaseInteractions } from '../src/utils/drugDiseaseInteractions';
import type { MedicationItem, PatientCondition } from '../src/types/pharmacy';

type Group = [PatientCondition, string[], string[]];
const groups: Group[] = [
  ['older-adult', ['eszopiclone', 'اسزوپیکلون', 'LUNESTA'], ['eszopiclonelike']],
  ['six-to-eleven', ['eszopiclone', 'اسزوپیکلون', 'LUNESTA'], ['eszopiclonelike']],
  ['older-adult', ['suvorexant', 'سوورکسانت', 'BELSOMRA'], ['suvorexantlike']],
  ['six-to-eleven', ['suvorexant', 'سوورکسانت', 'BELSOMRA'], ['suvorexantlike']],
  ['older-adult', ['daridorexant', 'داریدورکسانت', 'QUVIVIQ'], ['daridorexantlike']],
  ['six-to-eleven', ['daridorexant', 'داریدورکسانت', 'QUVIVIQ'], ['daridorexantlike']],
  ['older-adult', ['gabapentin', 'گاباپنتین', 'NEURONTIN'], ['gabapentinlike']],
  ['older-adult', ['pregabalin', 'پرگابالین', 'LYRICA'], ['pregabalinlike']],
  ['older-adult', ['duloxetine', 'دولوکستین', 'CYMBALTA'], ['duloxetinelike']],
  ['under-six-months', ['Bentyl', 'دی‌سیکلومین', 'Lomotil', 'Promethazine'], ['Bentylike']],
  ['six-to-23-months', ['Linzess', 'لوموتیل'], ['Dicyclomine']],
  ['two-to-five', ['Diphenoxylate + Atropine', 'Codeine'], ['Linzess']],
  ['six-to-eleven', ['Tramadol'], ['Lomotil']],
  ['under-two', ['Linzess', 'لیناکلوتاید', 'Reglan', 'زولپیدم', 'Xanax'], ['Linzesslike']],
  ['two-to-eleven', ['Ambien CR', 'متوکلوپرامید', 'آلپرازولام'], ['Linzess']],
  ['teen-general', ['Codeine', 'Tramadol', 'Reglan', 'Zolpidem', 'زاناکس'], ['Codeinelike']],
  ['teen-post-tonsil', ['Reglan', 'Ambien', 'Xanax'], ['Xanaxlike']],
  ['older-adult', ['Diazepam', 'والیوم', 'Xanax', 'آلپرازولام', 'Reglan', 'زولپیدم'], ['Diazepamlike', 'Linzess']],
  ['under-two', ['Promethazine', 'پرومتازین', 'Codeine', 'ترامادول'], ['Promethazinelike']],
  ['two-to-eleven', ['Acetaminophen + Codeine', 'Tramadol', 'کدئین'], ['Codeinelike']],
  ['teen-post-tonsil', ['Codeine sulfate', 'Ultram', 'ترامادول'], ['Tramadollike']],
  ['grapefruit', ['simvastatin', 'سیمواستاتین', 'زوکور'], ['simvastatinlike']],
  ['grapefruit', ['tacrolimus', 'تاکرولیموس', 'پروگراف'], ['tacrolimuslike']],
  ['grapefruit', ['lurasidone', 'لوراسیدون', 'لاتودا'], ['lurasidonelike']],
  ['grapefruit', ['buspirone', 'بوسپیرون', 'بوسپار'], ['buspironelike']],
  ['high-tyramine', ['linezolid', 'لینزولید', 'لاینزولید'], ['linezolidlike']],
  ['st-johns-wort', ['apixaban', 'آپیکسابان', 'اپیکسابان'], ['apixabanlike']],
  ['st-johns-wort', ['lurasidone', 'لوراسیدون', 'لاتودا'], ['lurasidonelike']],
  ['egfr-30-to-under-45', ['Metformin', 'جانومت', 'Januvia', 'سیتاگلیپتین', 'Ibuprofen'], ['Diclofenac/gel', 'Metforminlike']],
  ['advanced-kidney-disease', ['Sitagliptin', 'Janumet XR', 'جانوویا'], ['Januvialike']],
  ['breastfeeding', ['isotretinoin', 'ABSORICA', 'ایزوترتینوئین'], ['isotretinoinlike']],
  ['breastfeeding', ['leflunomide', 'ARAVA', 'لفلونوماید'], ['leflunomidelike']],
  ['breastfeeding', ['losartan', 'COZAAR', 'لوزارتان'], ['losartanlike']],
  ['breastfeeding', ['valsartan', 'DIOVAN', 'والزارتان'], ['valsartanlike']],
  ['pregnancy', ['irbesartan', 'AVAPRO', 'ایربسارتان'], ['irbesartanlike']],
  ['breastfeeding', ['irbesartan', 'AVAPRO', 'ایربسارتان'], ['irbesartanlike']],
  ['pregnancy', ['candesartan', 'ATACAND', 'کاندسارتان'], ['candesartanlike']],
  ['breastfeeding', ['candesartan', 'ATACAND', 'کاندسارتان'], ['candesartanlike']],
  ['breastfeeding', ['atorvastatin', 'LIPITOR', 'آتورواستاتین'], ['atorvastatinlike']],
  ['breastfeeding', ['codeine', 'Acetaminophen + Codeine', 'کدئین'], ['codeinelike']],
  ['breastfeeding', ['tramadol', 'Tramadol hydrochloride', 'ترامادول'], ['tramadollike']],
  ['breastfeeding', ['capecitabine', 'XELODA', 'کپسیتابین'], ['capecitabinelike']],
  ['breastfeeding', ['letrozole', 'FEMARA', 'لتروزول'], ['letrozolelike']],
  ['breastfeeding', ['imatinib', 'GLEEVEC', 'ایماتینیب'], ['imatiniblike']],
  ['breastfeeding', ['palbociclib', 'IBRANCE', 'پالبوسیکلیب'], ['palbocicliblike']],
  ['pregnancy', ['isotretinoin', 'absorica', 'ایزوترتینوئین'], ['isotretinoinlike']],
  ['pregnancy', ['leflunomide', 'arava', 'لفلونوماید'], ['leflunomidelike']],
  ['pregnancy', ['finasteride', 'propecia', 'فیناستراید'], ['finasteridelike']],
  ['pregnancy', ['losartan', 'cozaar', 'لوزارتان'], ['losartanlike']],
  ['pregnancy', ['valsartan', 'diovan', 'والزارتان'], ['valsartanlike']],
  ['pregnancy', ['lisinopril', 'zestril', 'لیزینوپریل'], ['lisinoprillike']],
  ['epilepsy', ['bupropion', 'WELLBUTRIN XL', 'بوپروپیون'], ['bupropionlike']],
  ['eating-disorder-history', ['bupropion', 'WELLBUTRIN XL', 'بوپروپیون'], ['bupropionlike']],
  ['hyperkalemia', ['spironolactone', 'ALDACTONE', 'اسپیرونولاکتون'], ['spironolactonelike']],
  ['addison', ['spironolactone', 'ALDACTONE', 'اسپیرونولاکتون'], ['spironolactonelike']],
  ['ischemic-cad', ['sumatriptan', 'IMITREX', 'سوماتریپتان'], ['sumatriptanlike']],
  ['stroke-tia', ['sumatriptan', 'IMITREX', 'سوماتریپتان'], ['sumatriptanlike']],
  ['peripheral-vascular', ['sumatriptan', 'IMITREX', 'سوماتریپتان'], ['sumatriptanlike']],
  ['uncontrolled-hypertension', ['sumatriptan', 'IMITREX', 'سوماتریپتان'], ['sumatriptanlike']],
  ['epilepsy', ['metoclopramide', 'REGLAN', 'متوکلوپرامید'], ['metoclopramidelike']],
  ['gi-obstruction', ['metoclopramide', 'REGLAN', 'متوکلوپرامید'], ['metoclopramidelike']],
  ['active-gi-bleeding', ['metoclopramide', 'REGLAN', 'متوکلوپرامید'], ['metoclopramidelike']],
  ['pheochromocytoma', ['metoclopramide', 'REGLAN', 'متوکلوپرامید'], ['metoclopramidelike']],
  ['active-gi-bleeding', ['Acetylsalicylic acid', 'Acetyl salicylic acid', 'آسپیرین', 'ASA 81 mg'], ['5-ASA', 'Mesalazine (۵-ASA)', 'Mesalamine 5 ASA', 'Asacol']],
  ['heart-failure', ['Motrin', 'Brufen', 'ژلوفن', 'Aleve', 'Voltaren'], ['Voltaren/gel', 'Motrinlike', 'Voltaren/eye drops']],
  ['chronic-kidney-disease', ['Ibuprofen', 'ناپروکسن', 'Metformin', 'Advil'], ['Diclofenac/gel', 'Ketorolac/eye drops', 'Metoprolol']],
  ['advanced-kidney-disease', ['Glucophage', 'متفورمین', 'Meloxicam', 'Sitagliptin + Metformin'], ['Diclofenac/ژل', 'Loratadine']],
  ['hepatic-disease', ['Metformin', 'Glucophage'], ['Timolol', 'Saline']],
  ['active-peptic-ulcer', ['Aspirin', 'Celecoxib', 'دیکلوفناک'], ['Ketorolac/ophthalmic', 'Omeprazole']],
  ['active-gi-bleeding', ['Warfarin', 'Eliquis', 'ریواروکسابان', 'ASA', 'Naproxen'], ['Pantoprazole', 'Diclofenac/gel']],
  ['asthma', ['Timolol/eye drops', 'پروپرانولول', 'Nadolol', 'Inderal'], ['Salbutamol', 'Budesonide', 'Paracetamol']],
  ['uncontrolled-hypertension', ['Pseudoephedrine', 'فنیل افرین', 'Phenylephrine'], ['Phenylephrine/eye drops', 'Saline']],
  ['heart-failure', ['Ibuprofen/soft gel', 'Piroxicam', 'Ketorolac/injection'], ['Ibuprofen/gel', 'Diclofenac/ophthalmic solution', 'Furosemide']],
];

let tp = 0, tn = 0, fp = 0, fn = 0;
for (const [condition, positives, negatives] of groups) {
  for (const expected of [true, false]) {
    for (const entry of expected ? positives : negatives) {
      const [name, dosageForm = 'tablet'] = entry.split('/');
      const fa = /[آ-ی]/.test(name);
      const drug = { genericName: fa ? '' : name, persianName: fa ? name : '', dosageForm } as MedicationItem;
      const alert = evaluateDrugDiseaseInteractions([drug], [condition]).some(r => r.condition === condition);
      if (alert !== expected) console.log({ condition, entry, expected, alert });
      if (expected) alert ? tp++ : fn++;
      else alert ? fp++ : tn++;
    }
  }
}
const total = tp + tn + fp + fn;
console.log('Synthetic screening only', { total, tp, tn, fp, fn,
  accuracy: (tp + tn) / total, sensitivity: tp / (tp + fn),
  specificity: tn / (tn + fp), precision: tp / (tp + fp) });
if (fp || fn) process.exitCode = 1;
