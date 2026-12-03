/* C86 · Add videos: specific videos from any resource, added to a unit or a custom schedule.
 *
 * A plan's resource switches and systems decide what it schedules. Plan → View / edit now has
 * an Add videos card (Dylan, 2026-12-03) that adds a whole system, a section or single videos
 * from any resource on top, whether or not that resource's switch is on. What has to hold:
 *   - a Brody unit schedules an added video in the week the unit teaches it; anything else in
 *     the week you were in when you added it, which you can move from Plan;
 *   - a custom schedule puts it with its system, or after everything else;
 *   - what the plan already schedules reads as in, is never added twice, and a broader pick
 *     takes the place of narrower ones; leaving one out and taking a pick out both work;
 *   - added videos count in the weekly loads and in "Videos in this plan";
 *   - an edit through setup keeps them, a new plan starts without, the plan you leave keeps
 *     them in Your plans; a Dedicated plan is untouched; the profile merges with itself.
 */
import { openApp, checker } from '../harness.mjs';

const { page: p, errors, close } = await openApp();
const { chk, report } = checker('Add videos: specific videos in a unit or custom schedule');
const J = o => JSON.stringify(o);

await p.evaluate(() => {
  window.__base = today => { AUTHED = true; todayISO = () => today;
    S.settings = { seenBrodyHelp: true, seenUpdate: LATEST_UPDATE };
    PRACTICE_KEYS.forEach(k => { S[k] = { total: null, blocks: {} }; });
    Object.assign(S, { vdone: {}, vskip: {}, vdoneDate: {}, vdoneAt: {}, vundone: {}, akdone: {}, vshaky: {}, notes: {}, streak: { days: {} }, assessments: {}, uwq: {}, uwt: {}, _resetAt: 0 }); };
  // the GI unit, with Sketchy Pharm off
  window.__gi = () => { const b = brodyBlockById('gi-multisystem');
    S.cfgs = { step1: null, nbme: { examType: 'nbme', brody: b.id, examLabel: b.name, examISO: b.shelf, startISO: b.weeks[0].start, restDays: [0], catEd: CAT_CURRENT_ED,
      resources: { bnb: true, pathoma: true }, systems: b.systems.slice(), brodyReviewDays: 3, brodyJoinWk: 1, brodyJoinDate: b.weeks[0].start, brodyPace: 2.5 } };
    normalizeCfg(S.cfgs.nbme, 'nbme'); activate('nbme'); S.active = 'nbme'; VIEW = 'today'; CAL_SEL = null; reflow(); render(); };
  window.__edit = () => { VIEW = 'adjust'; ADJ_VIEW = 'edit'; render(); };
  window.__card = () => [...document.querySelectorAll('.card')].find(c => { const h = c.querySelector('.cardhd'); return h && h.textContent === 'Add videos'; });
  window.__wk = id => { const it = SCHED.byId[id]; return it ? it.wk : null; };
  window.__ids = () => SCHED.planItems.map(x => x.id);
  window.__search = q => { const i = document.getElementById('cp_q'); i.value = q; i.dispatchEvent(new Event('input')); return document.getElementById('cp_res'); };
  window.__row = (root, name, sub) => [...root.querySelectorAll('.cprow')].find(r => r.querySelector('.skname') && r.querySelector('.skname').textContent.indexOf(name) === 0 && (!sub || r.textContent.indexOf(sub) >= 0));
});

// ---------- 1. the card on a unit ----------
const s1 = await p.evaluate(() => { __base('2026-12-02'); __gi(); __edit(); const c = __card();
  return { has: !!c, txt: c ? c.innerText.replace(/\s+/g, ' ') : '', added: c ? /You added/.test(c.innerText) : null, search: !!document.getElementById('cp_q') }; });
chk('C86-1 a unit\'s Plan editor has Add videos, saying where added videos go',
  s1.has && s1.search && !s1.added && /whether or not its switch is on/.test(s1.txt) && /goes in its Brody week/.test(s1.txt), s1.txt.slice(0, 200));

// ---------- 2. a video the unit teaches, from a resource that's off: its own week ----------
const s2 = await p.evaluate(() => {
  const v = catVideos().find(x => x.res === 'skpharm' && x.sys === 'Gastroenterology' && x.name === 'Laxatives'); const id = itemId(v);
  const before = { inPlan: __ids().includes(id), wk1: brodyWeekLoads(S.cfg, SCHED.brody)[0].count };
  S.cfg.brodyPace = 9.5;   // a pace set by hand: adding work re-derives it
  const r = __row(__search('Laxatives'), 'Laxatives', 'Sketchy Pharm');
  const btn = r && r.querySelector('[data-cpadd]'); if (btn) btn.click();
  return { id, before, extra: S.cfg.extra, wk: __wk(id), inPlan: __ids().includes(id), wk1: brodyWeekLoads(S.cfg, SCHED.brody)[0].count,
    paced: S.cfg.brodyPace !== 9.5 && S.cfg.brodyPace === brodyRecPace(S.cfg, SCHED.brody), card: /You added/.test(__card().innerText), sel: !!__card().querySelector('[data-exwk]') };
});
chk('C86-2 searching and adding a Sketchy Pharm video the unit teaches (Pharm off) schedules it in its own week, 1',
  !s2.before.inPlan && s2.inPlan && s2.wk === 1 && s2.extra.length === 1 && s2.extra[0].r === 'skpharm' && s2.extra[0].n === 'Laxatives', J({ wk: s2.wk, extra: s2.extra }));
chk('C86-3 it counts in that week\'s load, the pace is re-derived, and a video with its own week offers no week to choose',
  s2.wk1 === s2.before.wk1 + 1 && s2.paced && s2.card && !s2.sel, J({ b: s2.before.wk1, a: s2.wk1, sel: s2.sel }));

// ---------- 3. a video the unit doesn't teach, by browsing: the week you're in, movable ----------
const s3 = await p.evaluate(() => {
  const v = catVideos().find(x => x.res === 'bnb' && x.sys === 'Cardiology'); const id = itemId(v);
  CP_RTAB = 'bnb'; FOLDS['ex_browse'] = true; CPOPEN['bnb\u0001Cardiology'] = true; CPOPEN['bnb\u0001Cardiology\u0001' + (v.cat || '')] = true; render();
  const card = __card(); const fold = card.querySelector('[data-fold="ex_browse"]');
  const r = [...card.querySelectorAll('.cprow')].find(x => x.querySelector('.skname').textContent.indexOf(v.name) === 0);
  r.querySelector('[data-cpadd]').click();
  const out = { id, name: v.name, fold: !!fold, w: S.cfg.extra[1] && S.cfg.extra[1].w, wk: __wk(id) };
  const sel = __card().querySelector('[data-exwk="1"]'); out.selVal = sel ? sel.value : null; out.opts = sel ? sel.options.length : 0;
  if (sel) { sel.value = '5'; sel.dispatchEvent(new Event('change')); }
  out.wk2 = __wk(id); out.w2 = S.cfg.extra[1].w;
  // the first open day it can land on is in or after week 4 (Nov 30), and after the move, in week 5
  const day = SCHED.days.find(d => d.items.some(x => x.id === id)); out.day = day ? day.iso : null;
  return out;
});
chk('C86-4 browsing to a B&B Cardiology video and adding it puts it in the week you\'re in (4 of 5)',
  s3.fold && s3.w === 4 && s3.wk === 4 && s3.selVal === '4' && s3.opts === 5, J(s3));
chk('C86-5 Due with moves it to week 5, and the calendar follows', s3.w2 === 5 && s3.wk2 === 5 && s3.day >= '2026-12-07', J({ w: s3.w2, wk: s3.wk2, day: s3.day }));

// ---------- 4. what the unit already schedules reads as in, and is never added twice ----------
const s4 = await p.evaluate(() => {
  const v = catVideos().find(x => x.res === 'bnb' && x.sys === 'Gastroenterology' && x.name === 'Gastrointestinal Hormones');
  const res = __search('Gastrointestinal Hormones'); const r = __row(res, 'Gastrointestinal Hormones', 'Boards');
  const btns = r ? [...r.querySelectorAll('button')].map(b => b.textContent) : [];
  const toasts = []; const t0 = window.toast; window.toast = m => toasts.push(m);
  const ans = cpAdd(S.cfg, { r: 'bnb', s: 'Gastroenterology', c: v.cat, n: v.name }); window.toast = t0;
  // the GI section of Sketchy Pharm, which holds Laxatives: one pick takes its place
  const ans2 = cpAdd(S.cfg, { r: 'skpharm', s: 'Gastroenterology', c: 'GI' }); save(); reflow();
  const sec = catVideos().filter(x => x.res === 'skpharm' && x.sys === 'Gastroenterology' && x.cat === 'GI').map(itemId);
  const ids = __ids();
  return { btns, ans, ans2, extra: S.cfg.extra.map(q => cpPickLabel(q)), secIn: sec.every(id => ids.includes(id)), secN: sec.length, uniq: new Set(ids).size === ids.length,
    wks: sec.map(__wk) };
});
chk('C86-6 a video the unit already schedules shows Leave out, not Add, and adding it again changes nothing',
  J(s4.btns) === '["Leave out"]' && s4.ans === 'have', J({ b: s4.btns, a: s4.ans }));
chk('C86-7 adding the whole section replaces the single video in the list; every video once, each in its unit week',
  s4.ans2 === 'added' && s4.extra.length === 2 && /^Cardiology · /.test(s4.extra[0]) && s4.extra[1] === 'Gastroenterology · GI'
    && s4.secIn && s4.uniq && s4.wks.every(w => w === 1) && s4.secN >= 4,
  J({ extra: s4.extra, n: s4.secN, wks: s4.wks }));

// ---------- 5. leaving one out, putting it back, taking a pick out ----------
const s5 = await p.evaluate((cardioId) => {
  const v = catVideos().find(x => x.res === 'skpharm' && x.name === 'Laxatives'); const id = itemId(v);
  __edit(); let r = __row(__search('Laxatives'), 'Laxatives', 'Sketchy Pharm'); r.querySelector('[data-cpout]').click();
  const out = { left: !!(S.cfg.skip && S.cfg.skip[id]), gone: !__ids().includes(id) };
  r = __row(__search('Laxatives'), 'Laxatives', 'Sketchy Pharm'); r.querySelector('[data-cpback]').click();
  out.back = __ids().includes(id);
  // "Videos in this plan" lists added videos too
  out.inSkip = planVideosFor(S.cfg).some(x => itemId(x) === cardioId);
  const n0 = SCHED.planItems.length;
  __card().querySelector('[data-exrm="0"]').click();   // the Cardiology pick
  out.cardioGone = !__ids().includes(cardioId); out.drop = n0 - SCHED.planItems.length; out.left2 = S.cfg.extra.length;
  out.inSkip2 = planVideosFor(S.cfg).some(x => itemId(x) === cardioId);
  return out;
}, s3.id);
chk('C86-8 Leave out in the finder takes an added video off the calendar, and Put back returns it', s5.left && s5.gone && s5.back, J(s5));
chk('C86-9 ✕ takes a pick out of the plan; Videos in this plan lists added videos while they\'re in',
  s5.cardioGone && s5.drop === 1 && s5.left2 === 1 && s5.inSkip && !s5.inSkip2, J(s5));

// ---------- 6. a custom schedule ----------
const s6 = await p.evaluate(() => {
  const c = { examType: 'nbme', examLabel: 'Cardio-renal shelf', examISO: '2027-01-29', startISO: '2026-12-02', systems: ['Cardiology', 'Renal'], resources: { bnb: true }, catEd: CAT_CURRENT_ED,
    restDays: [0], reviewDays: 7, wkdayHrs: 4, wkendHrs: 4 };
  normalizeCfg(c, 'nbme'); S.cfgs.nbme = c; activate('nbme'); reflow(); __edit();
  const card = __card(); const txt = card ? card.innerText.replace(/\s+/g, ' ') : '';
  const ph = catVideos().find(x => x.res === 'skpharm' && x.sys === 'Cardiology');
  const pu = catVideos().find(x => x.res === 'bnb' && x.sys === 'Pulmonary');
  cpAdd(c, { r: 'skpharm', s: 'Cardiology', c: ph.cat || '', n: ph.name }); cpAdd(c, { r: 'bnb', s: 'Pulmonary', c: pu.cat || '', n: pu.name }); save(); reflow(); __edit();
  const bl = buildBacklog().map(x => ({ id: x.id, sys: x.sys, ex: !!x.extra }));
  const iPh = bl.findIndex(x => x.id === itemId(ph)), iPu = bl.findIndex(x => x.id === itemId(pu));
  const lastCardio = bl.map(x => x.ex ? '' : x.sys).lastIndexOf('Cardiology'), firstRenal = bl.findIndex(x => x.sys === 'Renal');
  return { txt, iPh, iPu, n: bl.length, lastCardio, firstRenal, sel: !!__card().querySelector('[data-exwk]'), sched: SCHED.planItems.some(x => x.id === itemId(pu)),
    you: /You added/.test(__card().innerText) };
});
chk('C86-10 a custom schedule offers Add videos, saying added videos go with their system',
  /with its system, or after everything else/.test(s6.txt) && s6.you && !s6.sel, s6.txt.slice(0, 160));
chk('C86-11 there, an added video goes after the last of its system, and one from a system outside the plan goes last',
  s6.iPh === s6.lastCardio + 1 && s6.lastCardio > 0 && s6.firstRenal === s6.iPh + 1 && s6.iPu === s6.n - 1 && s6.sched, J(s6));

// ---------- 7. setup, a new plan, Your plans, a Dedicated plan, sync ----------
const s7 = await p.evaluate(() => {
  const out = {};
  __gi(); cpAdd(S.cfg, { r: 'skpharm', s: 'Gastroenterology', c: 'GI', n: 'Laxatives' }); save(); reflow();
  const ob = defaultsForHub('nbme', false); out.obCopy = JSON.stringify(ob.extra) === JSON.stringify(S.cfg.extra) && ob.extra !== S.cfg.extra;
  // an edit through setup keeps them
  startOnboard('nbme'); commitOnboard(); out.kept = (S.cfgs.nbme.extra || []).length;
  // a new plan starts without them; the unit keeps them in Your plans
  const tu = window.toastUndo; window.toastUndo = () => {};
  startOnboard('nbme', true); _ob.step = 0; renderOnboard(); document.querySelector('[data-oplan="exam"]').click();
  _ob.examLabel = 'Next shelf'; _ob.examISO = '2027-02-26'; _ob.systems = ['Cardiology']; _ob.resources = { bnb: true }; _ob.step = obSteps(_ob).length - 1; renderOnboard(); commitOnboard();
  window.toastUndo = tu;
  out.fresh = S.cfgs.nbme.extra === undefined; out.archived = (planOthers()[0].cfg.extra || []).length;
  // a Dedicated plan ignores it, and its own Add still goes to its list
  const d = { custom: true, picks: [{ r: 'bnb', s: 'Renal' }], extra: [{ r: 'bnb', s: 'Cardiology' }], catEd: CAT_CURRENT_ED };
  out.dedEx = exList(d).length; out.dedAdd = cpAdd(d, { r: 'bnb', s: 'Pulmonary' }); out.dedPicks = d.picks.length; out.dedExtra = d.extra.length;
  const x = persistObj(); const m = mergeState(x, x); out.same = JSON.stringify(m) === JSON.stringify(x);
  out.diff = []; const diff = (a, b, path) => { if (JSON.stringify(a) === JSON.stringify(b)) return; if (a && b && typeof a === 'object' && typeof b === 'object') new Set(Object.keys(a).concat(Object.keys(b))).forEach(k => diff(a[k], b[k], path + '.' + k)); else out.diff.push(path + ': ' + String(JSON.stringify(a)).slice(0, 60) + ' vs ' + String(JSON.stringify(b)).slice(0, 60)); };
  diff(x, m, '');
  const e = CHANGELOG.find(x => /Add any video/.test(x.title)) || CHANGELOG[0]; out.wn = e.title + ' | ' + e.items.join(' ');
  return out;
});
chk('C86-12 an edit through setup keeps added videos; a new plan starts without them, and the plan you left keeps them',
  s7.obCopy && s7.kept === 1 && s7.fresh && s7.archived === 1, J(s7));
chk('C86-13 a Dedicated plan is untouched: no added videos, and Add still goes to its list',
  s7.dedEx === 0 && s7.dedAdd === 'added' && s7.dedPicks === 2 && s7.dedExtra === 1, J(s7));
chk('C86-14 a profile with added videos merges with itself unchanged', s7.same, J(s7.diff.slice(0, 6)));
chk('C86-15 What\'s new explains Add videos', /^Add any video to your unit or custom schedule/.test(s7.wn) && /switch is on/.test(s7.wn) && /Brody week/.test(s7.wn), s7.wn.slice(0, 140));

chk('C86-16 no page errors', errors.length === 0, errors.join(' | '));
await close();
process.exit(report() ? 1 : 0);
