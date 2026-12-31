import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import type {
  DrugInteraction,
  MedicationItem,
  PrescriptionRiskSummary,
} from '../types/pharmacy';
import { ClinicalMonographView } from './ClinicalMonographView';
import {
  ClinicalPrintReport,
  sortInteractionsBySeverity,
} from './ClinicalPrintReport';
import { InteractionMatrixView } from './InteractionMatrixView';
import { summarizePrescriptionRisk } from '../utils/pharmacyLogic';
import { evaluateDrugDiseaseInteractions, restoreConditions, LEGACY_GI } from '../utils/drugDiseaseInteractions';
import { PrescriptionBasket } from './PrescriptionBasket';

const warfarin: MedicationItem = {
  id: 'med-warfarin',
  persianName: 'وارفارین',
  genericName: 'Warfarin',
  strength: '5 mg',
  dosageForm: 'قرص',
  therapeuticClass: 'ضدانعقاد',
  sourceType: 'prescription',
  verificationStatus: 'unverified-ai',
  customDosingSchedule: 'هر شب ساعت ۲۰ نصف قرص',
  dosing: {
    adultDose: 'طبق INR و نظر پزشک',
    pediatricDose: 'نیازمند ارزیابی تخصصی',
    maxDailyDose: 'وابسته به پایش INR',
    renalHepaticAdjustment: 'تنظیم دوز در نارسایی کبدی',
    prescribedRegimen: 'نصف قرص روزانه',
  },
  safety: {
    criticalWarnings: ['خطر خونریزی شدید'],
    pregnancyLactation: 'منع مصرف در بارداری',
    commonSideEffects: ['کبودی', 'خونریزی لثه'],
    monitoring: ['INR'],
    highAlert: true,
  },
  usage: {
    withFood: 'با یا بدون غذا، به‌صورت یکنواخت',
    timing: 'عصر یا شب در ساعت ثابت',
    dosageFormsAndVariations: ['قرص ۱، ۲ و ۵ میلی‌گرم'],
    patientCounseling: ['ثبات در مصرف سبزیجات برگ‌سبز'],
    missedDose: 'در همان روز در صورت یادآوری مصرف شود؛ دوز را دو برابر نکنید.',
  },
};

const aspirin: MedicationItem = {
  id: 'med-aspirin',
  persianName: 'آسپرین',
  genericName: 'Aspirin',
  strength: '80 mg',
  dosageForm: 'قرص',
  therapeuticClass: 'ضدپلاکت',
  sourceType: 'prescription',
  verificationStatus: 'unverified-legacy',
  dosing: {
    adultDose: '۸۰ میلی‌گرم روزانه طبق اندیکاسیون',
    pediatricDose: 'احتیاط به‌دلیل سندرم ری',
    maxDailyDose: '۴ گرم (ضد درد)',
    renalHepaticAdjustment: 'احتیاط در نارسایی شدید کلیوی',
    prescribedRegimen: 'روزی ۱ عدد بعد از ناهار',
  },
  safety: {
    criticalWarnings: ['خطر خونریزی گوارشی'],
    pregnancyLactation: 'بررسی تخصصی در بارداری',
    commonSideEffects: ['سوزش معده'],
    monitoring: ['علائم خونریزی گوارشی'],
    highAlert: false,
  },
  usage: {
    withFood: 'پس از غذا مصرف شود',
    timing: 'همراه یا بعد از ناهار',
    dosageFormsAndVariations: ['قرص ۸۰ و ۱۰۰ میلی‌گرم انتریک کوتد'],
    patientCounseling: ['در صورت مدفوع تیره فوراً اطلاع دهید'],
    missedDose: 'اگر نزدیک دوز بعدی است از دوز فراموش‌شده صرف‌نظر کنید.',
  },
};

const metformin: MedicationItem = {
  id: 'med-metformin',
  persianName: 'متفورمین',
  genericName: 'Metformin',
  strength: '500 mg',
  dosageForm: 'قرص',
  therapeuticClass: 'ضددیابت',
  sourceType: 'manual',
  dosing: {
    adultDose: '۵۰۰ میلی‌گرم همراه غذا',
    pediatricDose: 'طبق اندیکاسیون پزشکی',
    maxDailyDose: '۲۰۰۰ تا ۲۵۵۰ میلی‌گرم',
    renalHepaticAdjustment: 'تنظیم بر اساس eGFR',
  },
  safety: {
    criticalWarnings: ['اسیدوز لاکتیک در نارسایی کلیوی'],
    pregnancyLactation: 'ارزیابی پزشک',
    commonSideEffects: ['تهوع'],
    monitoring: ['eGFR و ویتامین B12'],
  },
  usage: {
    withFood: 'همراه غذا',
    timing: 'صبح و شب',
    dosageFormsAndVariations: ['قرص ۵۰۰ و ۱۰۰۰ میلی‌گرم'],
    patientCounseling: ['مصرف با غذا برای کاهش عوارض گوارشی'],
    missedDose: 'دوز بعدی را دو برابر نکنید.',
  },
};

const interactions: DrugInteraction[] = [
  {
    id: 'int-minor',
    drugA: 'Metformin',
    drugB: 'Aspirin',
    severity: 'minor',
    mechanism: 'اثر خفیف بر قند خون',
    clinicalEffect: 'تغییر خفیف قند خون در دوزهای بالا',
    management: 'پایش معمول قند خون',
  },
  {
    id: 'int-major',
    drugA: 'Warfarin',
    drugB: 'Aspirin',
    severity: 'major',
    mechanism: 'اثر هم‌افزای ضدانعقاد و ضدپلاکت',
    clinicalEffect: 'افزایش قابل‌توجه خطر خونریزی',
    management: 'تماس با پزشک تجویزکننده و پایش INR',
  },
  {
    id: 'int-mod',
    drugA: 'Warfarin',
    drugB: 'Metformin',
    severity: 'moderate',
    mechanism: 'تداخل احتمالی در پایش',
    clinicalEffect: 'نیازمند توجه بالینی',
    management: 'پایش منظم پارامترهای بالینی',
  },
];

const riskSummary: PrescriptionRiskSummary = {
  totalMedications: 3,
  majorCount: 1,
  moderateCount: 1,
  minorCount: 1,
  highAlertCount: 1,
  overallLevel: 'critical',
};

const unverifiedRiskSummary: PrescriptionRiskSummary = {
  totalMedications: 1,
  majorCount: 0,
  moderateCount: 0,
  minorCount: 0,
  highAlertCount: 0,
  overallLevel: 'unverified',
};

const fixedDate = new Date('2026-05-10T10:30:00.000Z');

test('sortInteractionsBySeverity orders major, moderate, then minor without mutating input', () => {
  const originalIds = interactions.map((i) => i.id);
  const sorted = sortInteractionsBySeverity(interactions);
  assert.deepEqual(
    sorted.map((i) => i.severity),
    ['major', 'moderate', 'minor']
  );
  assert.deepEqual(
    interactions.map((i) => i.id),
    originalIds
  );
});

test('ClinicalPrintReport returns empty markup when medications list is empty', () => {
  const html = renderToStaticMarkup(
    createElement(ClinicalPrintReport, {
      mode: 'full',
      medications: [],
      selectedMedication: null,
      interactions: [],
      riskSummary: {
        totalMedications: 0,
        majorCount: 0,
        moderateCount: 0,
        minorCount: 0,
        highAlertCount: 0,
        overallLevel: 'empty',
      },
      clinicalSummary: '',
      printedAt: fixedDate,
    })
  );
  assert.equal(html, '');
});

test('ClinicalPrintReport full mode renders RTL report, dosing schedules, sorted interactions, monographs, and sign-off footer', () => {
  const html = renderToStaticMarkup(
    createElement(ClinicalPrintReport, {
      mode: 'full',
      medications: [warfarin, aspirin, metformin],
      selectedMedication: warfarin,
      interactions,
      riskSummary,
      clinicalSummary: 'وجود تداخل پرخطر نیازمند بررسی داروساز.',
      printedAt: fixedDate,
    })
  );

  assert.match(html, /data-print-mode="full"/);
  assert.match(html, /dir="rtl"/);
  assert.match(html, /گزارش بالینی نسخه، تداخل‌ها و دستور مصرف/);
  assert.match(html, /هر شب ساعت ۲۰ نصف قرص/);
  assert.match(html, /نصف قرص روزانه/);
  assert.match(html, /روزی ۱ عدد بعد از ناهار/);
  assert.match(html, /محتوای AI — در انتظار تأیید/);
  assert.match(html, /تأیید و امضای داروساز مسئول فنی/);

  const majorIdx = html.indexOf('شدید (Major)');
  const modIdx = html.indexOf('متوسط (Moderate)');
  const minorIdx = html.indexOf('خفیف (Minor)');
  assert.ok(majorIdx > -1 && modIdx > majorIdx && minorIdx > modIdx);
});

test('ClinicalPrintReport full mode preserves limited-screening safety caveat when no interactions exist', () => {
  const html = renderToStaticMarkup(
    createElement(ClinicalPrintReport, {
      mode: 'full',
      medications: [metformin],
      selectedMedication: metformin,
      interactions: [],
      riskSummary: unverifiedRiskSummary,
      clinicalSummary: '',
      printedAt: fixedDate,
    })
  );

  assert.match(html, /نبود هشدار در غربالگری محدود به معنی تأیید ایمنی نسخه نیست/);
  assert.match(html, /نتیجهٔ خالی به معنی عدم وجود تداخل یا تأیید ایمنی ترکیب نیست/);
});

test('ClinicalPrintReport monograph mode prints only the selected medication and its related interactions', () => {
  const html = renderToStaticMarkup(
    createElement(ClinicalPrintReport, {
      mode: 'monograph',
      medications: [warfarin, aspirin, metformin],
      selectedMedication: aspirin,
      interactions,
      riskSummary,
      clinicalSummary: '',
      printedAt: fixedDate,
    })
  );

  assert.match(html, /data-print-mode="monograph"/);
  assert.match(html, /مونوگراف بالینی دارو: آسپرین/);
  assert.match(html, /Warfarin \+ Aspirin/);
  assert.match(html, /Metformin \+ Aspirin/);
  assert.doesNotMatch(html, /Warfarin \+ Metformin/);
  assert.doesNotMatch(html, /۱\. فهرست داروهای نسخه فعال و دستور مصرف/);
  assert.match(html, /تأیید و امضای داروساز مسئول فنی/);
});

test('Print action buttons render in PrescriptionBasket, ClinicalMonographView, and InteractionMatrixView', () => {
  const basketHtml = renderToStaticMarkup(
    createElement(PrescriptionBasket, {
      medications: [warfarin],
      interactions: [],
      riskSummary: unverifiedRiskSummary,
      selectedMedicationId: warfarin.id,
      clinicalSummary: '',
      onSelectMedication: () => {},
      onRemoveMedication: () => {},
      onUpdateDosingSchedule: () => {},
      onOpenInteractionsTab: () => {},
      onPrintFullReport: () => {},
    })
  );
  assert.match(basketHtml, /چاپ گزارش کامل/);

  const monographHtml = renderToStaticMarkup(
    createElement(ClinicalMonographView, {
      medication: warfarin,
      allInteractions: interactions,
      onUpdateDosingSchedule: () => {},
      onOpenInteractionsTab: () => {},
      onPrintMonograph: () => {},
      onPrintFullReport: () => {},
    })
  );
  assert.match(monographHtml, /چاپ مونوگراف/);
  assert.match(monographHtml, /چاپ نسخه و تداخل‌ها/);

  const matrixHtml = renderToStaticMarkup(
    createElement(InteractionMatrixView, {
      medications: [warfarin, aspirin],
      interactions,
      isChecking: false,
      onRecheckWithAi: async () => {},
      onPrintFullReport: () => {},
    })
  );
  assert.match(matrixHtml, /چاپ گزارش تداخل‌ها/);
});

test('interaction matrix reports missing local rules even when another pair has an alert', () => {
  const html = renderToStaticMarkup(createElement(InteractionMatrixView, {
    medications: [warfarin, aspirin, {
      ...aspirin,
      id: 'unknown',
      genericName: 'Unlisted ingredient',
      persianName: 'داروی ناشناخته',
      safety: { ...aspirin.safety, highAlert: true },
    }],
    interactions,
    isChecking: false,
    onRecheckWithAi: async () => {},
  }));
  assert.match(html, /داروهای فاقد قاعده در بانک محلی/);
  assert.match(html, /داروی ناشناخته/);
  assert.match(html, /۲ از ۳ قلم دارو/);
  assert.match(html, /۱ قلم داروی پرخطر در نسخه، قاعده تداخل محلیِ منطبق ندارد/);
  assert.match(html, /۳ زوج بالقوهٔ دارویی/);
  assert.match(html, /۳ هشدار زوجی/);
  assert.match(html, /۰ هشدار چنددارویی/);
  assert.match(html, /نبود هشدار به معنی تأیید ایمنی نیست/);
});

test('interaction matrix evaluates selected patient conditions and exposes disease-specific evidence', () => {
  const html = renderToStaticMarkup(createElement(InteractionMatrixView, {
    medications: [metformin],
    interactions: [],
    conditions: ['chronic-kidney-disease'],
    onConditionsChange: () => {},
    isChecking: false,
    onRecheckWithAi: async () => {},
  }));
  assert.match(html, /بیماری‌های بیمار برای غربالگری/);
  assert.match(html, /۱ هشدار دارو و بیماری/);
  assert.match(html, /متفورمین/);
  assert.match(html, /eGFR/);
  assert.match(html, /dailymed2026-metformin-er/);
});

test('systemic disease warning asks the user to confirm an undocumented dosage form', () => {
  const ibuprofen = { ...metformin, id: 'ibuprofen', genericName: 'Ibuprofen', persianName: 'ایبوپروفن', dosageForm: '' };
  const html = renderToStaticMarkup(createElement(InteractionMatrixView, {
    medications: [ibuprofen],
    interactions: [],
    conditions: ['chronic-kidney-disease'],
    isChecking: false,
    onRecheckWithAi: async () => {},
  }));
  assert.match(html, /شکل یا مسیر مصرف ثبت نشده است/);
});

test('full clinical print report includes drug-disease screening findings', () => {
  const html = renderToStaticMarkup(createElement(ClinicalPrintReport, {
    mode: 'full',
    medications: [metformin],
    selectedMedication: metformin,
    interactions: [],
    patientConditions: ['chronic-kidney-disease'],
    riskSummary: { totalMedications: 1, majorCount: 0, moderateCount: 0, minorCount: 0, highAlertCount: 0, overallLevel: 'unverified' },
    clinicalSummary: '',
  }));
  assert.match(html, /print-drug-disease-interactions/);
  assert.match(html, /بیماری مزمن کلیه/);
  assert.match(html, /eGFR/);
});

test('active prescription view exposes action filters and counts matching pairs', () => {
  const items = [
    { ...interactions[0], actionLevel: 'monitor' as const },
    { ...interactions[1], actionLevel: 'contraindicated' as const },
    { ...interactions[2], actionLevel: 'avoid' as const },
  ];
  const html = renderToStaticMarkup(createElement(InteractionMatrixView, {
    medications: [warfarin, aspirin],
    interactions: items,
    isChecking: false,
    onRecheckWithAi: async () => {},
  }));
  assert.match(html, /فیلتر سطح اقدام تداخل‌های نسخه فعال/);
  assert.match(html, /منع مصرف \(۱\)/);
  assert.match(html, /پرهیز هم‌زمان \(۱\)/);
  assert.match(html, /نیازمند پایش \(۱\)/);
  assert.match(html, /همه اقدام‌ها \(۳\)/);
});

test('active interaction cards expose each preserved local rule and source', () => {
  const interaction: DrugInteraction = {
    ...interactions[1],
    actionLevel: 'contraindicated',
    ruleEvidence: [
      { id: 'one', ruleId: 'rule-clopidogrel-ppi', severity: 'major', actionLevel: 'avoid', mechanism: 'مهار آنزیم یک', clinicalEffect: 'کاهش اثر', management: 'پایش INR', sourceRef: 'مرجع الف' },
      { id: 'two', ruleId: 'rule-cyp-interaction', severity: 'moderate', actionLevel: 'monitor', mechanism: 'افزایش غلظت دو', clinicalEffect: 'افزایش خطر', management: 'بررسی علائم', sourceRef: 'مرجع ب' },
      { id: 'three', ruleId: 'rule-without-citation', severity: 'minor', mechanism: 'مکانیسم سوم', clinicalEffect: 'اثر سوم', management: 'اقدام سوم' },
    ],
  };
  const html = renderToStaticMarkup(createElement(InteractionMatrixView, {
    medications: [warfarin, aspirin],
    interactions: [interaction],
    isChecking: false,
    onRecheckWithAi: async () => {},
  }));
  assert.match(html, /شواهد قواعد محلی \(۳\)/);
  assert.match(html, /rule-clopidogrel-ppi/);
  assert.match(html, /rule-cyp-interaction/);
  assert.match(html, /مرجع الف/);
  assert.match(html, /مرجع ب/);
  assert.match(html, /ارجاع منبع ثبت نشده/);
});

test('one medication can have a critical disease finding without a drug pair', () => {
  const alerts = evaluateDrugDiseaseInteractions([metformin], ['advanced-kidney-disease']);
  const summary = summarizePrescriptionRisk([metformin], alerts);
  assert.equal(summary.overallLevel, 'critical');
  assert.equal(summary.majorCount, 1);
  const html = renderToStaticMarkup(createElement(ClinicalPrintReport, {
    mode: 'full', medications: [metformin], selectedMedication: metformin, interactions: [],
    patientConditions: ['advanced-kidney-disease'], riskSummary: summary, clinicalSummary: '',
  }));
  assert.match(html, /۱ تداخل ثبت‌شده/);
  assert.match(html, /دارای تداخل شدید/);
  assert.match(html, /تداخل بین دو دارو گزارش نشد/);
  assert.equal(summarizePrescriptionRisk([metformin], [...alerts, interactions[1]]).majorCount, 2);
});

test('print includes overlapping alerts once and scopes them to the selected medication', () => {
  const medications = ['Losartan', 'Furosemide', 'Ibuprofen', 'Naproxen', 'Loratadine']
    .map(name => ({ ...metformin, id: name, genericName: name, persianName: '', brandName: '' }));
  const render = (index: number) => renderToStaticMarkup(createElement(ClinicalPrintReport, {
    mode: index < 0 ? 'full' : 'monograph', medications, selectedMedication: medications[index] ?? null,
    interactions: [], riskSummary, clinicalSummary: '',
  }));
  assert.match(render(-1), /۲ تداخل ثبت‌شده/);
  assert.match(render(0), /Triple Whammy/);
  assert.match(render(0), /۱ تداخل ثبت‌شده/);
  assert.match(render(2), /۲ تداخل ثبت‌شده/);
  assert.doesNotMatch(render(4), /Triple Whammy/);
});

test('legacy combined GI history prompts review without assuming active bleeding', () => {
  const conditions = restoreConditions([LEGACY_GI, LEGACY_GI, null, 'unknown', 'asthma']);
  assert.deepEqual(conditions, [LEGACY_GI, 'asthma']);
  assert.deepEqual(restoreConditions('asthma'), []);
  const medications = [warfarin, aspirin];
  const alerts = evaluateDrugDiseaseInteractions(medications, conditions);
  assert.equal(alerts.length, 2);
  assert.ok(alerts.every(a => a.condition === LEGACY_GI));
  assert.equal(evaluateDrugDiseaseInteractions(medications, [...conditions, 'active-gi-bleeding']).length, 2);
  assert.equal(evaluateDrugDiseaseInteractions([warfarin], ['active-peptic-ulcer']).length, 0);
  const html = renderToStaticMarkup(createElement(ClinicalPrintReport, {
    mode: 'full', medications, selectedMedication: null, interactions: [], patientConditions: conditions,
    riskSummary, clinicalSummary: '',
  }));
  assert.match(html, /به‌صورت مشترک ثبت شده است/);
});

test('restored epilepsy surfaces both contraindications and direct label links', () => {
  const conditions = restoreConditions(['epilepsy', 'epilepsy', 'unrecognized']);
  assert.deepEqual(conditions, ['epilepsy']);
  const medications = ['Wellbutrin XL', 'Reglan'].map(genericName =>
    ({ ...metformin, id: genericName, genericName, persianName: '', brandName: '' }));
  const alerts = evaluateDrugDiseaseInteractions(medications, conditions);
  assert.equal(alerts.length, 2);
  const html = renderToStaticMarkup(createElement(InteractionMatrixView, {
    medications, interactions: [], conditions, onConditionsChange: () => {},
    isChecking: false, onRecheckWithAi: async () => {},
  }));
  for (const alert of alerts) {
    assert.equal(alert.actionLevel, 'contraindicated');
    assert.equal(alert.severity, 'major');
    assert.ok(alert.sourceUrl?.startsWith('https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid='));
    assert.ok(html.includes('href="' + alert.sourceUrl + '"'));
  }
});

test('renal screening and print show the same restored metformin guidance', () => {
  const conditions = restoreConditions(['egfr-30-to-under-45']);
  const medications = [metformin];
  const matrix = renderToStaticMarkup(createElement(InteractionMatrixView, {
    medications, interactions: [], conditions, isChecking: false, onRecheckWithAi: async () => {},
  }));
  const report = renderToStaticMarkup(createElement(ClinicalPrintReport, {
    mode: 'full', medications, selectedMedication: metformin, interactions: [], patientConditions: conditions,
    riskSummary: { totalMedications: 1, majorCount: 0, moderateCount: 1, minorCount: 0, highAlertCount: 0, overallLevel: 'unverified' },
    clinicalSummary: '',
  }));
  for (const html of [matrix, report]) {
    assert.match(html, /شروع متفورمین در این بازه توصیه نمی‌شود/);
    assert.match(html, /103080cb-6381-44f6-8a31-1fc81e7c890f/);
  }
});

test('diet selections survive restore and show linked findings in screening and print', () => {
  const conditions = restoreConditions(['grapefruit', 'st-johns-wort', 'grapefruit']);
  assert.deepEqual(conditions, ['grapefruit', 'st-johns-wort']);
  const drug = { ...metformin, genericName: 'Latuda', persianName: '', brandName: '', dosageForm: 'tablet' };
  const medications = [drug];
  const findings = evaluateDrugDiseaseInteractions(medications, conditions);
  assert.deepEqual(findings.map(a => a.actionLevel).sort(), ['avoid', 'contraindicated']);
  const matrix = renderToStaticMarkup(createElement(InteractionMatrixView, {
    medications, interactions: [], conditions, isChecking: false, onRecheckWithAi: async () => {},
  }));
  const print = renderToStaticMarkup(createElement(ClinicalPrintReport, {
    mode: 'full', medications, selectedMedication: drug, interactions: [], patientConditions: conditions,
    riskSummary: { totalMedications: 1, majorCount: 1, moderateCount: 1, minorCount: 0, highAlertCount: 0, overallLevel: 'unverified' },
    clinicalSummary: '',
  }));
  for (const html of [matrix, print]) {
    assert.match(html, /گل راعی/);
    assert.match(html, /گریپ‌فروت/);
    assert.match(html, /afad3051-9df2-4c54-9684-e8262a133af8/);
  }
  const topical = { ...drug, genericName: 'Tacrolimus', dosageForm: 'ointment' };
  assert.deepEqual(evaluateDrugDiseaseInteractions([topical], conditions), []);
  assert.deepEqual(evaluateDrugDiseaseInteractions(medications, ['high-tyramine']), []);
});

test('restored older adult and child selections show label-specific guidance in screening and print', () => {
  const drug = { ...metformin, genericName: 'Reglan', persianName: '', brandName: '', dosageForm: 'tablet' };
  const medications = [drug];
  for (const age of ['older-adult', 'two-to-eleven']) {
    const conditions = restoreConditions([age, age]);
    assert.deepEqual(conditions, [age]);
    const matrix = renderToStaticMarkup(createElement(InteractionMatrixView, {
      medications, interactions: [], conditions, isChecking: false, onRecheckWithAi: async () => {},
    }));
    const print = renderToStaticMarkup(createElement(ClinicalPrintReport, {
      mode: 'full', medications, selectedMedication: drug, interactions: [], patientConditions: conditions,
      riskSummary: { totalMedications: 1, majorCount: 0, moderateCount: 1, minorCount: 0, highAlertCount: 0, overallLevel: 'unverified' },
      clinicalSummary: '',
    }));
    for (const html of [matrix, print]) {
      assert.ok(html.includes(age === 'older-adult' ? 'نیاز به کاهش دوز' : 'مصرف در کودکان را توصیه نمی‌کند'));
      assert.ok(html.includes('de55c133-eb08-4a35-91a2-5dc093027397'));
    }
  }
});
