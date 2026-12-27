import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { LOCAL_DRUG_FORMULARY } from '../data/localDrugFormulary';
import { LanguageProvider, formatLocaleDigits, UI_COPY } from './LanguageContext';
import { TopBar } from '../components/TopBar';
import { ClinicalMonographView } from '../components/ClinicalMonographView';

test('formatLocaleDigits formats Persian digits in fa mode and Western digits in en mode', () => {
  assert.equal(formatLocaleDigits(123, 'fa'), '۱۲۳');
  assert.equal(formatLocaleDigits('40.5', 'fa'), '۴۰.۵');
  assert.equal(formatLocaleDigits(123, 'en'), '123');
  assert.equal(formatLocaleDigits('40.5', 'en'), '40.5');
});

test('TopBar renders localized navigation and FA/EN switcher', () => {
  const baseProps = {
    activeTab: 'monograph' as const,
    onSelectTab: () => {},
    onStartNewPrescription: () => {},
    medicationCount: 2,
    majorInteractionCount: 1,
    historyCount: 3,
    formularyCount: 50,
  };

  const faHtml = renderToStaticMarkup(
    createElement(LanguageProvider, {
      initialLocale: 'fa',
      children: createElement(TopBar, baseProps),
    })
  );
  assert.match(faHtml, /data-testid="language-switcher"/);
  assert.match(faHtml, /دارویار/);
  assert.match(faHtml, /نسخه جدید/);
  assert.match(faHtml, /مونوگراف دارو/);
  assert.match(faHtml, />FA</);
  assert.match(faHtml, />EN</);

  const enHtml = renderToStaticMarkup(
    createElement(LanguageProvider, {
      initialLocale: 'en',
      children: createElement(TopBar, baseProps),
    })
  );
  assert.match(enHtml, /data-testid="language-switcher"/);
  assert.match(enHtml, /Daruyar/);
  assert.match(enHtml, /New Rx/);
  assert.match(enHtml, /Monograph/);
  assert.match(enHtml, /Formulary/);
  assert.match(enHtml, /Interactions/);
});

test('ClinicalMonographView defaults to Persian outside provider and switches chrome safely in English mode', () => {
  const metformin = LOCAL_DRUG_FORMULARY.find((d) => d.id === 'db-metformin-500er')!;
  const monoProps = {
    medication: metformin,
    allInteractions: [],
    onUpdateDosingSchedule: () => {},
    onOpenInteractionsTab: () => {},
  };

  // Safe default without LanguageProvider
  const defaultFaHtml = renderToStaticMarkup(createElement(ClinicalMonographView, monoProps));
  assert.match(defaultFaHtml, /دوزینگ و رژیم درمانی/);
  assert.match(defaultFaHtml, /جدول تفکیکی عوارض جانبی/);
  assert.match(defaultFaHtml, /راهنمای بالینی مدیریت دوز فراموش‌شده/);
  assert.match(defaultFaHtml, /محاسبه‌گر کلیرنس کراتینین/);

  // English mode: English chrome, primary generic name, honest bilingual notice, verbatim Persian clinical text preserved
  const enHtml = renderToStaticMarkup(
    createElement(LanguageProvider, {
      initialLocale: 'en',
      children: createElement(ClinicalMonographView, monoProps),
    })
  );
  assert.ok(enHtml.indexOf(metformin.genericName) < enHtml.indexOf(metformin.persianName));
  assert.match(enHtml, /Dosing &amp; Regimen/);
  assert.match(enHtml, /Safety &amp; ADRs/);
  assert.match(enHtml, /Clinical monograph body text is preserved verbatim in Persian/);
  assert.match(enHtml, /Common &amp; Serious Adverse Drug Reactions \(ADR\)/);
  assert.match(enHtml, /CIOMS/);
  assert.match(enHtml, /Clinical Missed-Dose Management Guide/);
  assert.match(enHtml, /Creatinine Clearance \(CrCl\) &amp; Organ Dose Adjustment/);
  assert.match(enHtml, /Class A \(Mild\)/);
  assert.match(enHtml, /Class C \(Severe\)/);
  // Verbatim Persian monograph clinical content remains intact (no fabricated translation)
  assert.ok(enHtml.includes(metformin.persianName));
});

test('UI_COPY dictionaries share complete matching keys across fa and en', () => {
  assert.deepEqual(Object.keys(UI_COPY.fa.nav).sort(), Object.keys(UI_COPY.en.nav).sort());
  assert.deepEqual(Object.keys(UI_COPY.fa.monograph).sort(), Object.keys(UI_COPY.en.monograph).sort());
  assert.deepEqual(Object.keys(UI_COPY.fa.adr.cioms).sort(), Object.keys(UI_COPY.en.adr.cioms).sort());
  assert.deepEqual(Object.keys(UI_COPY.fa.missedDose.frequencies).sort(), Object.keys(UI_COPY.en.missedDose.frequencies).sort());
  assert.deepEqual(Object.keys(UI_COPY.fa.renal.childPugh).sort(), Object.keys(UI_COPY.en.renal.childPugh).sort());
  assert.deepEqual(Object.keys(UI_COPY.fa.renal.stages).sort(), Object.keys(UI_COPY.en.renal.stages).sort());
  assert.deepEqual(Object.keys(UI_COPY.fa.renal.statuses).sort(), Object.keys(UI_COPY.en.renal.statuses).sort());
});
