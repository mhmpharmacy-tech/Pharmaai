import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { LOCAL_DRUG_FORMULARY } from '../data/localDrugFormulary';
import {
  buildMissedDoseGuide,
  detectDosingFrequency,
  evaluateMissedDoseScenario,
} from './missedDoseGuide';
import { MissedDoseGuideCard } from '../components/MissedDoseGuideCard';
import { ClinicalMonographView } from '../components/ClinicalMonographView';

test('detectDosingFrequency handles Persian and English schedules accurately', () => {
  assert.equal(detectDosingFrequency('هر ۸ ساعت ۱ عدد'), 'three_times_daily');
  assert.equal(detectDosingFrequency('روزی ۲ بار همراه غذا'), 'twice_daily');
  assert.equal(detectDosingFrequency('هر ۱۲ ساعت یک قرص'), 'twice_daily');
  assert.equal(detectDosingFrequency('هر ۶ ساعت ۵ سی‌سی'), 'four_times_daily');
  assert.equal(detectDosingFrequency('یک‌بار در هفته دوشنبه‌ها'), 'weekly');
  assert.equal(detectDosingFrequency('بر حسب نیاز هنگام درد قفسه سینه'), 'prn');
  assert.equal(detectDosingFrequency('روزی یک عدد صبح ناشتا'), 'once_daily');
});

test('all 224 formulary drugs produce complete missed-dose guides with non-empty safety rules', () => {
  for (const drug of LOCAL_DRUG_FORMULARY) {
    const guide = buildMissedDoseGuide(drug);
    assert.ok(guide.takeNowRule.trim().length > 0, `${drug.id} missing takeNowRule`);
    assert.ok(guide.skipRule.trim().length > 0, `${drug.id} missing skipRule`);
    assert.ok(guide.neverDoubleRule.trim().length > 0, `${drug.id} missing neverDoubleRule`);
    assert.ok(guide.escalationRule.trim().length > 0, `${drug.id} missing escalationRule`);
  }
});

test('critical special-interval and high-alert drugs carry exact safety overrides', () => {
  const byId = new Map(LOCAL_DRUG_FORMULARY.map((d) => [d.id, d]));

  const mtx = buildMissedDoseGuide(byId.get('db-methotrexate-2.5')!);
  assert.equal(mtx.isCurated, true);
  assert.equal(mtx.riskTier, 'high_alert');
  assert.equal(mtx.detectedFrequency, 'weekly');
  assert.match(mtx.neverDoubleRule, /هفتگی/);

  const lamotrigine = buildMissedDoseGuide(byId.get('db-lamotrigine-50')!);
  assert.equal(lamotrigine.riskTier, 'high_alert');
  assert.match(lamotrigine.escalationRule, /۵ روز/);

  const coc = buildMissedDoseGuide(byId.get('db-coc-ld')!);
  assert.equal(coc.riskTier, 'strict_interval');
  assert.match(coc.escalationRule, /۷ روز/);

  const ntg = buildMissedDoseGuide(byId.get('db-nitroglycerin-04')!);
  assert.equal(ntg.riskTier, 'as_needed');
  assert.equal(ntg.detectedFrequency, 'prn');
  assert.match(ntg.escalationRule, /۱۱۵/);

  const amox = byId.get('db-amoxicillin-500')!;
  const scannedCoAmox = { ...amox, id: 'scan-1', genericName: 'Amoxicillin / Clavulanate' };
  assert.equal(buildMissedDoseGuide(scannedCoAmox).drugId, 'db-coamoxiclav-625');
});

test('activeSchedule overrides default frequency and scenario verdict behaves deterministically', () => {
  const drug = LOCAL_DRUG_FORMULARY.find((d) => d.id === 'db-amlodipine-5')!;
  const guide = buildMissedDoseGuide(drug, 'هر ۸ ساعت نصف قرص');
  assert.equal(guide.detectedFrequency, 'three_times_daily');

  const early = evaluateMissedDoseScenario(guide, 'three_times_daily', 'early');
  assert.equal(early.tone, 'action');

  const near = evaluateMissedDoseScenario(guide, 'three_times_daily', 'near_next');
  assert.equal(near.tone, 'skip');

  const multi = evaluateMissedDoseScenario(guide, 'three_times_daily', 'multiple_missed');
  assert.equal(multi.tone, 'urgent');

  const prn = buildMissedDoseGuide(LOCAL_DRUG_FORMULARY.find((d) => d.id === 'db-nitroglycerin-04')!);
  assert.equal(evaluateMissedDoseScenario(prn, 'prn', 'early').tone, 'neutral');
});

test('MissedDoseGuideCard and ClinicalMonographView render guide cleanly inside dosing section', () => {
  const warfarin = LOCAL_DRUG_FORMULARY.find((d) => d.id === 'db-warfarin-5')!;
  const cardHtml = renderToStaticMarkup(
    createElement(MissedDoseGuideCard, { medication: warfarin, activeSchedule: 'شبی یک عدد' })
  );
  assert.match(cardHtml, /راهنمای بالینی مدیریت دوز فراموش‌شده/);
  assert.match(cardHtml, /وارفارین/);
  assert.match(cardHtml, /INR/);

  const monoHtml = renderToStaticMarkup(
    createElement(ClinicalMonographView, {
      medication: warfarin,
      allInteractions: [],
      onUpdateDosingSchedule: () => {},
      onOpenInteractionsTab: () => {},
    })
  );
  assert.match(monoHtml, /missed-dose-guide/);
  assert.ok(
    monoHtml.indexOf('monograph-custom-schedule') < monoHtml.indexOf('missed-dose-guide'),
    'Missed-dose guide should appear right inside the dosing planning section after the custom schedule form'
  );
});
