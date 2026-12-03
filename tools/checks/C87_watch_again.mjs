/* C87 · Watch again: videos checked off in an earlier unit, back on a unit or custom schedule.
 *
 * Checkmarks belong to the video, so a video watched in an earlier unit comes into a plan
 * already done. Watch again (Dylan, 2026-12-03) schedules it again in this plan as a fresh pass
 * with its own checkmark, leaving the checkmark on the video alone. What has to hold:
 *   - adding a video you've already watched marks it, and says so;
 *   - a video already in the plan that's checked off offers Watch again, and a section whose
 *     videos are all in offers it for everything checked off in it, with undo;
 *   - the fresh pass is scheduled on a day ahead, in its week, and counts in the week's load;
 *     ticking it never touches the earlier checkmark;
 *   - Count as done (one, or all) puts it back the way it was, and the fresh-pass tick waits;
 *   - leaving one out still leaves it out; taking a pick out drops what it marked;
 *   - a custom schedule does the same; setup keeps it on an edit, a new plan starts without;
 *     a Dedicated plan ignores it; the profile merges with itself.
 */
import { openApp, checker } from '../harness.mjs';

const { page: p, errors, close } = await openApp();
const { chk, report } = checker('Watch again: videos from an earlier unit');
const J = o => JSON.stringify(o);

await p.evaluate(() => {
  window.__base = today => { AUTHED = true; todayISO = () => today;
    S.settings = { seenBrodyHelp: true, seenUpdate: LATEST_UPDATE };
    PRACTICE_KEYS.forEach(k => { S[k] = { total: null, blocks: {} }; });
    Object.assign(S, { vdone: {}, vskip: {}, vdoneDate: {}, vdoneAt: {}, vundone: {}, akdone: {}, vshaky: {}, notes: {}, streak: { days: {} }, assessments: {}, uwq: {}, uwt: {}, _resetAt: 0 }); };
  window.__gi = () => { const b = brodyBlockById('gi-multisystem');
    S.cfgs = { step1: null, nbme: { examType: 'nbme', brody: b.id, examLabel: b.name, examISO: b.shelf, startISO: b.weeks[0].start, restDays: [0], catEd: CAT_CURRENT_ED,
      resources: { bnb: true, pathoma: true }, systems: b.systems.slice(), brodyReviewDays: 3, brodyJoinWk: 1, brodyJoinDate: b.weeks[0].start, brodyPace: 2.5 } };
    normalizeCfg(S.cfgs.nbme, 'nbme'); activate('nbme'); S.active = 'nbme'; VIEW = 'today'; CAL_SEL = null; reflow(); render(); };
  window.__earlier = (id, iso) => { markDone(id, iso); S.vdoneAt[id] = Date.parse(iso + 'T12:00:00Z'); };
  window.__edit = () => { VIEW = 'adjust'; ADJ_VIEW = 'edit'; render(); };
  window.__card = () => [...document.querySelectorAll('.card')].find(c => { const h = c.querySelector('.cardhd'); return h && h.textContent === 'Add videos'; });
  window.__search = q => { __edit(); const i = document.getElementById('cp_q'); i.value = q; i.dispatchEvent(new Event('input')); return document.getElementById('cp_res'); };
  window.__row = (root, name, sub) => [...root.querySelectorAll('.cprow')].find(r => r.querySelector('.skname') && r.querySelector('.skname').textContent.indexOf(name) === 0 && (!sub || r.textContent.indexOf(sub) >= 0));
  window.__ids = () => SCHED.planItems.map(x => x.id);
  window.__day = id => { const d = SCHED.days.find(d => d.items.some(x => x.id === id)); return d ? d.iso : null; };
  window.__msgs = []; window.__undo = null;
  window.toast = m => __msgs.push(m); window.toastUndo = (m, f) => { __msgs.push(m); window.__undo = f; };
  window.__v = (res, sys, name) => catVideos().find(x => x.res === res && x.sys === sys && (!name || x.name === name));
});

// ---------- 1. adding a video you watched in an earlier unit ----------
const s1 = await p.evaluate(() => {
  __base('2026-12-03'); __gi();
  const v = __v('bnb', 'Cardiology', 'Cardiac Anatomy'); const id = itemId(v); __earlier(id, '2026-09-20');
  const r0 = __row(__search('Cardiac Anatomy'), 'Cardiac Anatomy', 'Boards'); const tag0 = r0.innerText.replace(/\s+/g, ' ');
  __msgs.length = 0; r0.querySelector('[data-cpadd]').click();
  const rw = 'rw:' + S.cfg.againPass + ':' + id;
  const r1 = __row(__search('Cardiac Anatomy'), 'Cardiac Anatomy', 'Boards');
  return { id, rw, tag0, msg: __msgs.join(' | '), again: !!(S.cfg.again && S.cfg.again[id]), inRw: __ids().includes(rw), inPlain: __ids().includes(id), day: __day(rw),
    rwDone: isDone(rw), origDone: isDone(id), origDate: S.vdoneDate[id], row: r1.innerText.replace(/\s+/g, ' ') };
});
chk('C87-1 a watched video reads as watched in the finder; adding it schedules it again, and says so',
  /watched/.test(s1.tag0) && s1.again && s1.inRw && !s1.inPlain && /already watched it, so it’s scheduled again with its own checkmark/.test(s1.msg), J({ msg: s1.msg, inRw: s1.inRw }));
chk('C87-2 the fresh pass is on a day ahead and unticked; the earlier checkmark and its date are untouched',
  s1.day >= '2026-12-03' && !s1.rwDone && s1.origDone && s1.origDate === '2026-09-20' && /watching again/.test(s1.row) && /Count as done/.test(s1.row), J(s1));

// ---------- 2. ticking it, Count as done, Watch again ----------
const s2 = await p.evaluate(({ id, rw }) => {
  const d0 = SCHED.stats.doneItems; toggleItems([rw], todayISO());
  const out = { ticked: isDone(rw), orig: isDone(id), done: SCHED.stats.doneItems - d0 };
  __row(__search('Cardiac Anatomy'), 'Cardiac Anatomy', 'Boards').querySelector('[data-exonce]').click();
  out.plainBack = __ids().includes(id) && !__ids().includes(rw); out.waiting = isDone(rw); out.markGone = !(S.cfg.again && S.cfg.again[id]);
  const r = __row(__search('Cardiac Anatomy'), 'Cardiac Anatomy', 'Boards'); out.btn = [...r.querySelectorAll('button')].map(b => b.textContent);
  r.querySelector('[data-exagain]').click();
  out.rwBack = __ids().includes(rw) && isDone(rw);
  return out;
}, s1);
chk('C87-3 ticking the fresh pass counts it done in the plan and leaves the earlier checkmark alone', s2.ticked && s2.orig && s2.done === 1, J(s2));
chk('C87-4 Count as done puts the video back as done; Watch again brings the fresh pass back with its tick',
  s2.plainBack && s2.waiting && s2.markGone && J(s2.btn) === '["Watch again"]' && s2.rwBack, J(s2));

// ---------- 3. a video already in the unit, watched in an earlier one ----------
const s3 = await p.evaluate(() => {
  const v = __v('bnb', 'Hematology', 'Antimetabolites'); const id = itemId(v); __earlier(id, '2026-10-15'); reflow();
  const w3 = brodyWeekLoads(S.cfg, SCHED.brody)[2].count;
  const r = __row(__search('Antimetabolites'), 'Antimetabolites', 'Boards'); const btn = [...r.querySelectorAll('button')].map(b => b.textContent);
  __msgs.length = 0; r.querySelector('[data-exagain]').click();
  const rw = 'rw:' + S.cfg.againPass + ':' + id;
  return { id, rw, btn, msg: __msgs.join(' | '), wk: (SCHED.byId[rw] || {}).wk, day: __day(rw), inPlain: __ids().includes(id),
    w3: brodyWeekLoads(S.cfg, SCHED.brody)[2].count - w3, extra: (S.cfg.extra || []).length };
});
chk('C87-5 a unit video checked off in an earlier unit shows Watch again; tapping it schedules it again in its own week (3), with undo',
  J(s3.btn) === '["Watch again"]' && /Scheduled again with its own checkmark/.test(s3.msg) && s3.wk === 3 && s3.day >= '2026-12-03' && !s3.inPlain && s3.extra === 1, J(s3));
chk('C87-6 the fresh pass counts in its week\'s load', s3.w3 === 1, J({ w3: s3.w3 }));

// ---------- 4. a whole section, with undo ----------
const s4 = await p.evaluate(() => {
  const sec = catVideos().filter(x => x.res === 'bnb' && x.sys === 'Gastroenterology' && x.cat === 'GI Physiology');
  sec.slice(0, 3).forEach(v => __earlier(itemId(v), '2026-10-01')); reflow();
  CP_RTAB = 'bnb'; FOLDS['ex_browse'] = true; CPOPEN['bnb\u0001Gastroenterology'] = true; __search('');
  const sum = [...__card().querySelectorAll('summary')].find(x => /GI Physiology/.test(x.textContent));
  const btn = sum ? [...sum.querySelectorAll('button,.cpin')].map(b => b.textContent) : [];
  __msgs.length = 0; sum.querySelector('[data-exagain]').click();
  const marked = sec.filter(v => S.cfg.again && S.cfg.again[itemId(v)]).length;
  const msg = __msgs.join(' | ');
  const sum2 = [...__card().querySelectorAll('summary')].find(x => /GI Physiology/.test(x.textContent)); const btn2 = [...sum2.querySelectorAll('button,.cpin')].map(b => b.textContent);
  __undo(); const after = sec.filter(v => S.cfg.again && S.cfg.again[itemId(v)]).length;
  return { n: sec.length, btn, marked, msg, btn2, after };
});
chk('C87-7 a section all in the plan offers Watch again for what\'s checked off in it, and only that',
  s4.n > 3 && J(s4.btn) === '["Watch again"]' && s4.marked === 3 && /Scheduled 3 videos again, each with its own checkmark/.test(s4.msg) && J(s4.btn2) === '["✓ In"]', J(s4));
chk('C87-8 its undo counts them as done again', s4.after === 0, J({ after: s4.after }));

// ---------- 5. left out stays out; Count them all as done; taking a pick out ----------
const s5 = await p.evaluate(({ a, b }) => {
  const out = {};
  setSkipId(S.cfg, b.id, true); save(); reflow(); out.outGone = !__ids().includes(b.rw) && !__ids().includes(b.id);
  setSkipId(S.cfg, b.id, false); save(); reflow(); out.back = __ids().includes(b.rw);
  __edit(); const sumLine = __card().querySelector('.exag'); out.line = sumLine ? sumLine.innerText.replace(/\s+/g, ' ') : '';
  __msgs.length = 0; sumLine.querySelector('[data-agclr]').click(); out.cleared = !S.cfg.again; out.msg = __msgs.join(' | ');
  out.plain = __ids().includes(a.id) && __ids().includes(b.id);
  __undo(); out.restored = !!(S.cfg.again && S.cfg.again[a.id] && S.cfg.again[b.id]);
  // taking the Cardiology pick out drops its mark; the unit's own video keeps its
  __edit(); __card().querySelector('[data-exrm="0"]').click();
  out.aMark = !!(S.cfg.again && S.cfg.again[a.id]); out.bMark = !!(S.cfg.again && S.cfg.again[b.id]);
  return out;
}, { a: s1, b: s3 });
chk('C87-9 leaving a video out leaves it out while it\'s marked to watch again', s5.outGone && s5.back, J(s5));
chk('C87-10 the card counts what\'s scheduled again, and Count them all as done clears it, with undo',
  /2 videos you’d checked off are scheduled again/.test(s5.line) && s5.cleared && s5.plain && /Counted as done/.test(s5.msg) && s5.restored, J(s5));
chk('C87-11 taking a pick out drops what it marked, and leaves the rest', !s5.aMark && s5.bMark, J(s5));

// ---------- 6. a custom schedule ----------
const s6 = await p.evaluate(() => {
  const c = { examType: 'nbme', examLabel: 'Cardio shelf', examISO: '2027-01-29', startISO: '2026-12-03', systems: ['Cardiology'], resources: { bnb: true }, catEd: CAT_CURRENT_ED,
    restDays: [0], reviewDays: 7, wkdayHrs: 4, wkendHrs: 4 };
  normalizeCfg(c, 'nbme'); S.cfgs.nbme = c; activate('nbme'); reflow();
  const v = __v('bnb', 'Cardiology', 'Cardiac Anatomy'); const id = itemId(v);
  const before = { plain: __ids().includes(id), day: __day(id) };
  __row(__search('Cardiac Anatomy'), 'Cardiac Anatomy', 'Boards').querySelector('[data-exagain]').click();
  const rw = 'rw:' + c.againPass + ':' + id;
  return { before, inBl: buildBacklog().some(x => x.id === rw), day: __day(rw), plain: __ids().includes(id) };
});
chk('C87-12 a custom schedule: a video already in it and checked off can be watched again, and is scheduled',
  s6.before.plain && s6.inBl && s6.day >= '2026-12-03' && !s6.plain, J(s6));

// ---------- 7. setup, a new plan, a Dedicated plan, sync, What's new ----------
const s7 = await p.evaluate(() => {
  const out = {}; const c0 = S.cfg; const pass = c0.againPass; const n0 = Object.keys(c0.again || {}).length;
  startOnboard('nbme'); commitOnboard(); out.kept = Object.keys(S.cfgs.nbme.again || {}).length === n0 && S.cfgs.nbme.againPass === pass && n0 > 0;
  startOnboard('nbme', true); _ob.step = 0; renderOnboard(); document.querySelector('[data-oplan="exam"]').click();
  _ob.examLabel = 'Next shelf'; _ob.examISO = '2027-02-26'; _ob.systems = ['Renal']; _ob.resources = { bnb: true }; _ob.step = obSteps(_ob).length - 1; renderOnboard(); commitOnboard();
  out.fresh = S.cfgs.nbme.again === undefined && S.cfgs.nbme.againPass === undefined;
  out.archived = Object.keys(planOthers()[0].cfg.again || {}).length === n0;
  const d = { custom: true, picks: [{ r: 'bnb', s: 'Cardiology' }], again: { 'b:Cardiac Anatomy': true }, againPass: 'x1', catEd: CAT_CURRENT_ED };
  out.ded = agId(d, 'b:Cardiac Anatomy') === 'b:Cardiac Anatomy';
  const x = persistObj(); out.same = JSON.stringify(mergeState(x, x)) === JSON.stringify(x);
  const e = CHANGELOG.find(z => /Watch videos again/.test(z.title)) || CHANGELOG[0]; out.wn = e.title + ' | ' + e.items.join(' ');
  return out;
});
chk('C87-13 an edit through setup keeps what you\'re watching again; a new plan starts without it, and the plan you left keeps it',
  s7.kept && s7.fresh && s7.archived, J(s7));
chk('C87-14 a Dedicated plan keeps its own rewatch and ignores this', s7.ded, '');
chk('C87-15 a profile with videos to watch again merges with itself unchanged', s7.same, '');
chk('C87-16 What\'s new explains Watch again', /^Watch videos again from an earlier unit/.test(s7.wn) && /Watch again/.test(s7.wn) && /Count as done/.test(s7.wn), s7.wn.slice(0, 140));

chk('C87-17 no page errors', errors.length === 0, errors.join(' | '));
await close();
process.exit(report() ? 1 : 0);
