/* C88 · Dedicated plans: videos optional, rest days on any date.
 *
 * Dylan, 2026-12-04: "in the dedicated study mode, some people may not need to add videos.
 * also want to make sure that people can add rest days". What has to hold:
 *   - setup goes on with an empty list, and the plan is made; Study, Plan and the review say
 *     "no videos" instead of showing a pace or 0 % progress;
 *   - a Rest days card beside the exam and review days, in setup and in Plan: weekly rest days
 *     (there only, for a Dedicated plan) and rest days on dates, added, moved and removed;
 *     a date after the exam, an exam or review day, or one already a rest day is refused;
 *   - a rest day holds nothing, and its videos move to other days;
 *   - review-window days can be taken off from the calendar too;
 *   - an edit keeps the dates; a new plan doesn't inherit the last plan's days off.
 */
import { openApp, checker } from '../harness.mjs';

const { page: p, errors, close } = await openApp();
const { chk, report } = checker('Dedicated plans: videos optional, rest days on any date');
const J = o => JSON.stringify(o);

await p.evaluate(() => {
  window.__base = today => { AUTHED = true; todayISO = () => today;
    S.settings = { seenBrodyHelp: true, seenUpdate: LATEST_UPDATE };
    PRACTICE_KEYS.forEach(k => { S[k] = { total: null, blocks: {} }; });
    Object.assign(S, { vdone: {}, vskip: {}, vdoneDate: {}, vdoneAt: {}, vundone: {}, akdone: {}, vshaky: {}, notes: {}, streak: { days: {} }, assessments: {}, uwq: {}, uwt: {}, _resetAt: 0 }); };
  window.__txt = () => document.getElementById('app').innerText.replace(/\s+/g, ' ');
  window.__card = t => [...document.querySelectorAll('.card')].find(c => { const h = c.querySelector('.cardhd'); return h && h.textContent === t; });
  window.__msgs = []; window.toast = m => __msgs.push(m); window.toastUndo = (m, f) => { __msgs.push(m); window.__undo = f; };
  window.__pick = iso => { window.openDatePicker = o => o.onPick(iso); };
  window.__gi = () => { const b = brodyBlockById('gi-multisystem');
    S.cfgs = { step1: null, nbme: { examType: 'nbme', brody: b.id, examLabel: b.name, examISO: b.shelf, startISO: b.weeks[0].start, restDays: [0], catEd: CAT_CURRENT_ED,
      resources: { bnb: true, pathoma: true }, systems: b.systems.slice(), brodyReviewDays: 3, brodyJoinWk: 1, brodyJoinDate: b.weeks[0].start, brodyPace: 2.5, off: { '2026-12-09': true } } };
    normalizeCfg(S.cfgs.nbme, 'nbme'); activate('nbme'); S.active = 'nbme'; VIEW = 'today'; reflow(); render(); };
});

// ---------- 1. setup with no videos, and rest days ----------
const s1 = await p.evaluate(() => {
  __base('2026-12-04'); __gi(); const out = {};
  startOnboard('nbme', true); _ob.step = 0; renderOnboard(); document.querySelector('[data-oplan="custom"]').click();
  _ob.examISO = '2027-02-26';
  out.gate = obStepValid(_ob, 'content');
  _ob.step = obSteps(_ob).indexOf('content'); renderOnboard(); out.contentNote = /Not adding videos\? That’s fine/.test(__txt());
  _ob.step = obSteps(_ob).indexOf('days'); renderOnboard();
  out.daysHead = /Exam, review & rest days/.test(__txt()); const rc = __card('Rest days'); out.restCard = !!rc;
  document.querySelector('[data-cpdow="6"]').click(); out.sat = _ob.restDays.includes(6);
  cpSetEvent(_ob, '2026-12-19', 'nbme');
  __msgs.length = 0;
  __pick('2026-12-24'); document.querySelector('[data-cpoffadd]').click(); out.added = !!(_ob.off && _ob.off['2026-12-24']);
  __pick('2026-12-24'); document.querySelector('[data-cpoffadd]').click();
  __pick('2026-12-19'); document.querySelector('[data-cpoffadd]').click();
  __pick('2027-03-01'); document.querySelector('[data-cpoffadd]').click();
  out.refusals = __msgs.slice();
  out.offKeys = Object.keys(_ob.off).filter(k => _ob.off[k]).sort();
  out.listed = /Dec 24/.test(__card('Rest days').innerText);
  _ob.step = obSteps(_ob).indexOf('routine'); renderOnboard(); out.routineDow = !!document.querySelector('[data-odow]'); out.routineNote = /Rest days are on the step before/.test(__txt());
  out.glance = /No videos in this plan, so there’s no pace to keep/.test(__txt());
  _ob.step = obSteps(_ob).length - 1; renderOnboard(); out.review = __txt();
  commitOnboard();
  const c = S.cfgs.nbme; out.made = isCustomPlan(c) && (c.picks || []).length === 0;
  out.off = Object.keys(c.off || {}).filter(k => c.off[k]).sort(); out.rest = (c.restDays || []).slice().sort();
  reflow(); const d = SCHED.dayMap['2026-12-24'], sat = SCHED.dayMap['2026-12-12'];
  out.cal = { off: !!(d && d.off), sat: !!(sat && sat.rest) };
  return out;
});
chk('C88-1 an empty list can go on, and says videos are optional', s1.gate === true && s1.contentNote, J({ g: s1.gate }));
chk('C88-2 the days step is Exam, review & rest days, with a Rest days card; a weekly rest day toggles there',
  s1.daysHead && s1.restCard && s1.sat, J(s1));
chk('C88-3 + Add a rest day puts a date in, and lists it', s1.added && s1.listed, J(s1.offKeys));
chk('C88-4 a date already a rest day, an exam day, or one after the Step date is refused, each saying why',
  J(s1.offKeys) === '["2026-12-24"]' && /Dec 24 is already a rest day/.test(s1.refusals[0] || '') && /Dec 19 is already a practice exam/.test(s1.refusals[1] || '') && /Pick a day before Feb 26/.test(s1.refusals[2] || ''),
  J(s1.refusals));
chk('C88-5 the routine step no longer repeats the weekly rest days for a Dedicated plan, and the glance says there\'s no pace',
  !s1.routineDow && s1.routineNote && s1.glance, J({ dow: s1.routineDow, note: s1.routineNote, g: s1.glance }));
chk('C88-6 the review reads No videos, Step 1, the rest days with the date, and no Resources row',
  /YOUR LIST No videos/i.test(s1.review) && /EXAM Step 1/i.test(s1.review) && /REST DAYS Sun, Sat, plus 1 date/i.test(s1.review) && !/RESOURCES/i.test(s1.review) && !/WATCHED VIDEOS/i.test(s1.review),
  s1.review.slice(s1.review.search(/Your plan/i), s1.review.search(/Your plan/i) + 260));
chk('C88-7 the plan is made with no videos; its rest date and weekly rest days are on the calendar, and the last plan\'s day off isn\'t',
  s1.made && J(s1.off) === '["2026-12-24"]' && J(s1.rest) === '[0,6]' && s1.cal.off && s1.cal.sat, J({ off: s1.off, rest: s1.rest, cal: s1.cal }));

// ---------- 2. Study and Plan with no videos ----------
const s2 = await p.evaluate(() => {
  const out = {}; VIEW = 'today'; render(); out.today = __txt();
  VIEW = 'adjust'; ADJ_VIEW = 'edit'; render(); out.edit = __txt();
  out.banner = !!document.querySelector('.pacebanner'); out.feas = !!__card('Feasibility detail');
  out.dow = !!document.querySelector('[data-dow]'); out.cpdow = document.querySelectorAll('[data-cpdow]').length;
  // move the rest date, then remove it, from Plan
  __pick('2026-12-26'); document.querySelector('[data-cpoffdate="2026-12-24"]').click();
  out.moved = Object.keys(S.cfg.off).filter(k => S.cfg.off[k]).sort();
  document.querySelector('[data-cpoffrm="2026-12-26"]').click();
  out.removed = Object.keys(S.cfg.off || {}).filter(k => S.cfg.off[k]).length;
  return out;
});
chk('C88-8 Study says No videos in this plan, with no pace line or 0 %, and keeps the countdown and the tracker',
  /days to Step 1 No videos in this plan/.test(s2.today) && !/% complete/.test(s2.today) && !/All videos done/.test(s2.today) && /Step 1 tracker/.test(s2.today), s2.today.slice(0, 200));
chk('C88-9 Plan shows no pace banner or feasibility card, just a note, and the weekly rest days only in Rest days',
  !s2.banner && !s2.feas && /No videos in this plan, so there’s no pace to keep/.test(s2.edit) && !s2.dow && s2.cpdow === 7, J({ b: s2.banner, f: s2.feas, dow: s2.dow, cp: s2.cpdow }));
chk('C88-10 in Plan a rest date moves and comes out', J(s2.moved) === '["2026-12-26"]' && s2.removed === 0, J(s2));

// ---------- 3. with videos: a rest day holds nothing; review-window days can be taken off ----------
const s3 = await p.evaluate(() => {
  const out = {}; const c = S.cfg;
  cpAdd(c, { r: 'bnb', s: 'Cardiology' }); c.restDays = [0]; c.reviewDays = 5; save(); reflow();
  const day = SCHED.days.find(d => !d.past && d.items.length && !d.review && d.iso > todayISO()); out.day = day.iso; out.had = day.items.length;
  const n0 = SCHED.planItems.length; const sched0 = SCHED.days.reduce((a, d) => a + d.items.length, 0);
  VIEW = 'adjust'; ADJ_VIEW = 'edit'; render(); __pick(day.iso); document.querySelector('[data-cpoffadd]').click();
  const d2 = SCHED.dayMap[day.iso]; out.after = d2.items.length; out.isOff = d2.off;
  out.same = SCHED.planItems.length === n0 && SCHED.days.reduce((a, d) => a + d.items.length, 0) === sched0;
  // the review window at the end: the calendar offers Take this day off there too
  const rv = SCHED.days.filter(d => d.review && !d.past && !d.cpEv).map(d => d.iso); out.rv = rv.length;
  VIEW = 'plan'; CAL_SEL = rv[rv.length - 1]; render();
  const b = document.getElementById('d_off'); out.btn = !!b; if (b) b.click();
  out.rvOff = !!(S.cfg.off && S.cfg.off[rv[rv.length - 1]]);
  // and in a unit's review days
  __gi(); todayISO = () => '2026-12-04'; reflow(); const g = SCHED.days.filter(d => d.review && !d.past).map(d => d.iso);
  VIEW = 'plan'; CAL_SEL = g[0]; render(); out.giBtn = !!document.getElementById('d_off');
  return out;
});
chk('C88-11 a rest day on a study day holds nothing; its videos move to other days, none lost',
  s3.had > 0 && s3.after === 0 && s3.isOff && s3.same, J(s3));
chk('C88-12 a review-window day at the end can be taken off from the calendar (a Dedicated plan and a unit)',
  s3.rv > 0 && s3.btn && s3.rvOff && s3.giBtn, J(s3));

// ---------- 4. an edit keeps the dates; sync; What's new ----------
const s4 = await p.evaluate(() => {
  const out = {};
  startOnboard('nbme', true); _ob.step = 0; renderOnboard(); document.querySelector('[data-oplan="custom"]').click();
  _ob.examISO = '2027-02-26'; _ob.step = obSteps(_ob).length - 1; renderOnboard(); commitOnboard();
  const c = S.cfgs.nbme; out.cust = isCustomPlan(c); c.off = Object.assign({}, c.off, { '2027-01-01': true }); save();
  startOnboard('nbme'); out.obOff = !!(_ob.off && _ob.off['2027-01-01']); commitOnboard();
  out.kept = !!(S.cfgs.nbme.off && S.cfgs.nbme.off['2027-01-01']);
  const x = persistObj(); out.same = JSON.stringify(mergeState(x, x)) === JSON.stringify(x);
  const e = CHANGELOG.find(z => /videos optional/.test(z.title)) || CHANGELOG[0]; out.wn = e.title + ' | ' + e.items.join(' ');
  return out;
});
chk('C88-13 editing a Dedicated plan through setup keeps its rest dates', s4.cust && s4.obOff && s4.kept, J(s4));
chk('C88-14 the profile merges with itself unchanged', s4.same, '');
chk('C88-15 What\'s new explains both', /^Dedicated plans: videos optional, rest days on any date/.test(s4.wn) && /no longer needs videos/.test(s4.wn) && /Add a rest day|rest day on any date/.test(s4.wn), s4.wn.slice(0, 140));

chk('C88-16 no page errors', errors.length === 0, errors.join(' | '));
await close();
process.exit(report() ? 1 : 0);
