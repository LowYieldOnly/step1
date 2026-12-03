/* C85 · Your plans: every plan you make is one you can switch back to.
 *
 * The M2 Scheduler has one plan open and keeps the rest in a list. Starting a new plan used
 * to read as replacing the one you had ("Open old plans"); now it adds the new plan and keeps
 * the old one a tap away (Dylan, 2026-12-02). What has to hold:
 *   - Plan → Your plans, the ⋮ menu and a "Switch plan" link on Study all reach the list;
 *     with one plan there's nothing to switch to and the menu says so;
 *   - starting a Dedicated plan while a unit plan is open keeps the unit plan in the list;
 *   - switching opens the other plan, puts the one you were on in the list, can be undone,
 *     and never duplicates or loses a plan however often you switch;
 *   - each plan keeps its own settings, and checkmarks are the same whichever plan is open;
 *   - the list keeps 24; deleting a plan says (truthfully) that checkmarks stay;
 *   - a profile with several plans merges with itself unchanged; What's new says so.
 */
import { openApp, checker } from '../harness.mjs';

const { page: p, errors, close } = await openApp();
const { chk, report } = checker('Your plans: switching between plans');
const J = o => JSON.stringify(o);

await p.evaluate(() => {
  window.__base = today => { AUTHED = true; todayISO = () => today;
    S.settings = { seenBrodyHelp: true, seenUpdate: LATEST_UPDATE };
    PRACTICE_KEYS.forEach(k => { S[k] = { total: null, blocks: {} }; });
    Object.assign(S, { vdone: {}, vdoneDate: {}, vdoneAt: {}, vundone: {}, vskip: {}, vshaky: {}, akdone: {}, notes: {}, streak: { days: {} }, assessments: {}, uwq: {}, uwt: {}, _resetAt: 0 }); };
  // the GI unit plan, open
  window.__gi = () => { const b = brodyBlockById('gi-multisystem');
    S.cfgs = { step1: null, nbme: { examType: 'nbme', brody: b.id, examLabel: b.name, examISO: b.shelf, startISO: b.weeks[0].start, restDays: [0], catEd: CAT_CURRENT_ED,
      resources: { bnb: true, pathoma: true }, systems: b.systems.slice(), brodyReviewDays: 3, brodyJoinWk: 1, brodyJoinDate: b.weeks[0].start, brodyPace: 2.5 } };
    normalizeCfg(S.cfgs.nbme, 'nbme'); activate('nbme'); S.active = 'nbme'; VIEW = 'today'; CAL_SEL = null; reflow(); render(); };
  // a Dedicated plan built through setup
  window.__dedicated = () => { let msg = null; const tu = window.toastUndo; window.toastUndo = (m, f) => { msg = m; window.__undoNew = f; };
    startOnboard('nbme', true); _ob.step = 0; renderOnboard(); document.querySelector('[data-oplan="custom"]').click();
    _ob.examISO = '2027-02-26'; cpAdd(_ob, { r: 'bnb', s: 'Cardiology' }); cpSetEvent(_ob, '2026-12-19', 'nbme');
    _ob.step = obSteps(_ob).length - 1; renderOnboard(); const btn = document.getElementById('o_next').textContent; commitOnboard();
    window.toastUndo = tu; return { msg, btn }; };
  window.__menu = () => { VIEW = 'adjust'; ADJ_VIEW = null; render(); const e = document.getElementById('pm_old');
    return { txt: e ? e.innerText.replace(/\s+/g, ' ') : '', dis: e ? e.disabled : null, nw: (document.getElementById('pm_new') || {}).innerText || '' }; };
  window.__labels = () => [unitLabel(S.cfgs.nbme)].concat(planOthers().map(u => u.label));
});

// ---------- 1. one plan: nothing to switch to ----------
const s1 = await p.evaluate(() => { __base('2026-12-02'); __gi(); const m = __menu(); VIEW = 'today'; render();
  return { m, link: !!document.getElementById('planSwitch') }; });
chk('C85-1 with one plan, Your plans says so and Study offers no switch',
  /Your plans Just this one so far/.test(s1.m.txt) && s1.m.dis === true && !s1.link && /stays in Your plans/.test(s1.m.nw), J(s1));

// ---------- 2. a Dedicated plan next to the unit plan ----------
const s2 = await p.evaluate(() => {
  const gi = SCHED.planItems[0]; toggleItems([gi.id], todayISO());   // a GI video ticked
  const r = __dedicated();
  const m = __menu(); VIEW = 'today'; render();
  return { r, m, open: unitLabel(S.cfgs.nbme), list: planOthers().map(u => u.label), link: !!document.getElementById('planSwitch'), giTick: isDone(gi.id), giId: gi.id };
});
chk('C85-2 starting a Dedicated plan keeps the unit plan in Your plans, and setup says "Start this plan"',
  s2.open === 'Dedicated · Step 1' && J(s2.list) === '["GI, Nutrition & Multisystem"]' && /Start this plan/.test(s2.r.btn)
    && /GI, Nutrition & Multisystem is in Your plans; switch back any time/.test(s2.r.msg || ''), J({ open: s2.open, list: s2.list, msg: s2.r.msg }));
chk('C85-3 Plan → Your plans counts both, and Study offers Switch plan', /2 plans · switch between them/.test(s2.m.txt) && s2.m.dis === false && s2.link, J(s2.m));

// ---------- 3. switching from Study, with undo ----------
const s3 = await p.evaluate(() => {
  const out = {};
  const rw = SCHED.planItems[0]; toggleItems([rw.id], todayISO());   // a fresh-pass tick in the Dedicated plan
  document.getElementById('planSwitch').click();
  const sheet = document.getElementById('overlay'); out.sheet = sheet.innerText.replace(/\s+/g, ' ');
  let undo = null; const tu = window.toastUndo; window.toastUndo = (m, f) => { undo = f; out.msg = m; };
  sheet.querySelector('[data-reopen2="0"]').click();
  out.msg1 = out.msg;
  out.now = unitLabel(S.cfgs.nbme); out.list = planOthers().map(u => u.label);
  out.giTick = isDone(window.__giId || SCHED.planItems[0].id); out.giPace = S.cfg.brodyPace; out.study = VIEW;
  undo(); window.toastUndo = tu;
  out.back = unitLabel(S.cfgs.nbme); out.rwTick = isDone(rw.id); out.events = Object.keys(S.cfg.events || {}).length;
  return out;
});
chk('C85-4 Study\'s Switch plan opens Your plans, with the open plan marked',
  /your plans/i.test(s3.sheet) && /Dedicated · Step 1 .*open now/.test(s3.sheet) && /GI, Nutrition & Multisystem .*Switch/.test(s3.sheet), s3.sheet.slice(0, 200));
chk('C85-5 switching opens the other plan with its own settings, and puts the one you were on in the list',
  s3.now === 'GI, Nutrition & Multisystem' && J(s3.list) === '["Dedicated · Step 1"]' && s3.giPace === 2.5 && s3.study === 'today'
    && /Switched to GI, Nutrition & Multisystem\. Dedicated · Step 1 is in Your plans\./.test(s3.msg1), J({ now: s3.now, list: s3.list, msg: s3.msg1 }));
chk('C85-6 undo switches straight back, the Dedicated plan\'s days and ticks intact',
  s3.back === 'Dedicated · Step 1' && s3.rwTick && s3.events === 1, J({ back: s3.back, rw: s3.rwTick, ev: s3.events }));

// ---------- 4. hopping back and forth ----------
const s4 = await p.evaluate((giId) => {
  const tu = window.toastUndo; window.toastUndo = () => {};
  for (let k = 0; k < 7; k++) reopenUnit(0);
  window.toastUndo = tu;
  const labels = __labels();
  // each plan still has its own settings and the shared ticks
  const findGi = () => S.cfgs.nbme.brody ? S.cfgs.nbme : planOthers().find(u => u.cfg.brody).cfg;
  const findDed = () => S.cfgs.nbme.custom ? S.cfgs.nbme : planOthers().find(u => u.cfg.custom).cfg;
  return { labels, giPace: findGi().brodyPace, dedPicks: findDed().picks.length, dedPass: !!findDed().pass, giTick: isDone(giId) };
}, s2.giId);
chk('C85-7 seven switches later there are still exactly the two plans, each with its own settings',
  s4.labels.length === 2 && new Set(s4.labels).size === 2 && s4.giPace === 2.5 && s4.dedPicks === 1 && s4.dedPass && s4.giTick, J(s4));

// ---------- 5. the Plan editor and the ⋮ menu ----------
const s5 = await p.evaluate(() => {
  const out = {};
  VIEW = 'adjust'; ADJ_VIEW = 'edit'; render();
  const card = [...document.querySelectorAll('.card')].find(c => /^Your plans/.test(c.querySelector('.cardhd') ? c.querySelector('.cardhd').textContent : ''));
  out.card = card ? card.innerText.replace(/\s+/g, ' ') : '';
  out.another = /Another plan\?/.test(document.body.innerText);
  // the first row is the open plan, marked Open
  const firstRow = card && card.querySelector('.purow');
  out.openRow = !!firstRow && !!firstRow.querySelector('.puopen') && firstRow.querySelector('.pumeta b').textContent === unitLabel(S.cfgs.nbme);
  const tu = window.toastUndo; window.toastUndo = () => {};
  const before = unitLabel(S.cfgs.nbme); card.querySelector('[data-reopen="0"]').click(); window.toastUndo = tu;
  out.switched = unitLabel(S.cfgs.nbme) !== before;
  openMenu && openMenu(); out.menu = [...document.querySelectorAll('#overlay .mrow')].map(b => b.textContent).filter(t => /plans|schedules/i.test(t));
  const ov = document.getElementById('overlay'); if (ov) ov.remove();
  return out;
});
chk('C85-8 the Plan editor lists Your plans, the open one marked, and switches from there',
  /your plans/i.test(s5.card) && s5.openRow && /Switch/.test(s5.card) && s5.another && s5.switched, s5.card.slice(0, 160));
chk('C85-9 the ⋮ menu says Your plans', J(s5.menu) === '["Your plans"]', J(s5.menu));

// ---------- 6. deleting, and the size of the list ----------
const s6 = await p.evaluate((giId) => {
  const out = {};
  let msg = ''; const ms = window.modalSheet; window.modalSheet = o => { msg = o.msg; o.onOk(); };
  const n0 = planOthers().length; deletePastUnit(0, () => {}); window.modalSheet = ms;
  out.msg = msg; out.deleted = n0 - planOthers().length; out.giTick = isDone(giId);
  // 30 plans made in a row: the list keeps 24
  const tu = window.toastUndo; window.toastUndo = () => {};
  for (let k = 0; k < 30; k++) { startOnboard('nbme', true); _ob.step = 0; renderOnboard(); document.querySelector('[data-oplan="exam"]').click();
    _ob.examLabel = 'Shelf ' + k; _ob.examISO = '2027-02-26'; _ob.systems = ['Cardiology']; _ob.resources = { bnb: true }; _ob.step = obSteps(_ob).length - 1; renderOnboard(); commitOnboard(); }
  window.toastUndo = tu;
  out.kept = planOthers().length; out.newest = planOthers()[0].label;
  const x = persistObj(); out.same = JSON.stringify(mergeState(x, x)) === JSON.stringify(x);
  const e = CHANGELOG.find(x => /Switch between your plans/.test(x.title)); out.wn = e.title + ' | ' + e.items.join(' ');
  return out;
}, s2.giId);
chk('C85-10 deleting a plan says checkmarks stay, and they do',
  s6.deleted === 1 && /What you’ve checked off stays checked/.test(s6.msg) && s6.giTick, s6.msg.slice(0, 140));
chk('C85-11 Your plans keeps 24, newest first', s6.kept === 24 && s6.newest === 'Shelf 28', J({ kept: s6.kept, newest: s6.newest }));
chk('C85-12 a profile with many plans merges with itself unchanged', s6.same, '');
chk('C85-13 What\'s new explains switching', /^Switch between your plans/.test(s6.wn) && /Your plans/.test(s6.wn) && /GI plan/.test(s6.wn) && /undone/.test(s6.wn), s6.wn.slice(0, 120));

chk('C85-14 no page errors', errors.length === 0, errors.join(' | '));
await close();
process.exit(report() ? 1 : 0);
