/* C92 · Step 1 Dedicated folds into the Dedicated plan, with trends and NBME content areas.
 *
 * Dylan, 2026-12-05: the Step 1 Dedicated hub isn't needed any more (the Dedicated plan does most
 * of it); the Dedicated plan should track trends from UWorld, ScholarRx, AMBOSS and the NBME
 * self-assessments; and since NBME's own portal shows content areas one exam at a time, the app
 * should track each discipline, system and competency across exams.
 *
 *   1. The hub is gone from the home screen. A profile still on it lands in its plan (Stats on a
 *      Dedicated plan, Study on any other), or on the home screen with no plan. Nothing it held is
 *      lost: its scores and its question blocks show in the Dedicated plan's Stats.
 *   2. Practice exams: the trend, logging from Stats (into the same scope as before), removing with
 *      undo, and the Study tracker's way there.
 *   3. Content areas: entered per exam from its score report (outline names, plus any the report
 *      names differently), checked, undoable; lined up across exams by category, weakest latest
 *      first, below-overall marked, change from first to latest, the areas below overall on every
 *      exam and the biggest gain called out.
 *   4. Question banks over time: every block from every hub, week by week on one scale, before the
 *      plan began and since; subject accuracy and the review queue read every hub too, on a
 *      Dedicated plan only.
 *   5. Sync, phone, What's new.
 */
import { openApp, checker } from '../harness.mjs';

const { page: p, errors, mobilePage, close } = await openApp();
const { chk, report } = checker('Dedicated plan — practice exams, content areas, question banks');
const J = o => JSON.stringify(o);

const fixture = () => {
  window.__base = today => { AUTHED = true; todayISO = () => today;
    S.settings = { seenBrodyHelp: true, seenUpdate: LATEST_UPDATE };
    PRACTICE_KEYS.forEach(k => { S[k] = { total: null, blocks: {} }; });
    Object.assign(S, { vdone: {}, vdoneDate: {}, vdoneAt: {}, vundone: {}, vskip: {}, vshaky: {}, akdone: {}, notes: {}, streak: { days: {} }, assessments: {}, uwq: {}, uwt: {}, _resetAt: 0 }); };
  // a Dedicated plan from Dec 28 to Feb 26, NBMEs on Jan 2, 16 and 30
  window.__ded = (today, opts) => { opts = opts || {}; __base(today || '2027-01-20');
    S.cfgs = { step1: null, nbme: null }; S.cfg = null; S.active = null;
    startOnboard('nbme', true); _ob.step = 0; renderOnboard();
    document.querySelector('[data-oplan="custom"]').click();
    _ob.examLabel = 'Step 1'; _ob.examISO = '2027-02-26'; _ob.startISO = '2026-12-28';
    if (!opts.noVideos) cpAdd(_ob, { r: 'bnb', s: 'Renal' });
    cpSetEvent(_ob, '2027-01-02', 'nbme'); cpSetEvent(_ob, '2027-01-16', 'nbme'); cpSetEvent(_ob, '2027-01-30', 'nbme');
    _ob.step = obSteps(_ob).length - 1; renderOnboard(); commitOnboard();
    if (opts.data !== false) {
      const d = (iso, src, sys, q, c, hub) => addPracticeBlock(src, { sys, q, correct: c, dateISO: iso }, hub);
      d('2026-10-10', 'uworld', 'Cardiology', 40, 24, 'nbme');      // M2, long before
      d('2026-12-21', 'uworld', 'Renal', 40, 26, 'nbme');           // M2, the week before the plan
      d('2026-12-29', 'uworld', 'Pulmonary', 40, 25, 'nbme');
      d('2027-01-05', 'uworld', 'Renal', 40, 28, 'nbme');
      d('2027-01-12', 'uworld', 'Cardiology', 40, 30, DSCOPE);      // logged in the old hub
      d('2027-01-19', 'uworld', 'Gastroenterology', 40, 31, 'nbme');
      d('2027-01-04', 'amboss', 'Immunology', 30, 18, 'nbme');
      d('2027-01-14', 'amboss', 'Biochemistry', 30, 21, 'nbme');
      d('2027-01-06', 'scholarrx', 'Pharmacology', 25, 15, DSCOPE);
      d('2027-01-18', 'scholarrx', 'Pharmacology', 25, 19, 'nbme');
      addAssessment({ form: 'NBME 26', dateISO: '2027-01-02', pct: 61 }, DSCOPE);
      addAssessment({ form: 'NBME 27', dateISO: '2027-01-16', pct: 67 }, DSCOPE);
    }
    reflow(); VIEW = 'today'; render(); };
  window.__card = t => [...document.querySelectorAll('.card')].find(c => { const h = c.querySelector('.cardhd'); return h && h.firstChild && h.firstChild.textContent === t; });
  window.__ids = () => assessList(DSCOPE).map(a => a.id);
};
await p.evaluate(fixture);

// ---------- 1. the hub is gone, and nothing it held is lost ----------
const hub = await p.evaluate(() => {
  const out = {};
  __ded('2027-01-20');
  renderWelcome(); out.home = [...document.querySelectorAll('.hubcard .hubname')].map(e => e.textContent);
  out.stepdButtons = document.querySelectorAll('[data-stepd]').length;
  out.fns = ['renderStepHub', 'enterStepD', 'stepDHubCard'].filter(f => typeof window[f] === 'function');
  // a profile saved on the old hub
  S.active = 'stepd'; S.cfg = null; render(); out.ded = [S.active, VIEW, !!document.querySelector('#app .navb.on') && document.querySelector('#app .navb.on').dataset.view];
  const c = __card('Practice exams'); out.exams = c ? c.querySelectorAll('.arow').length : -1;
  const q = __card('Question banks over time'); out.banks = q ? [...q.querySelectorAll('.qbhd')].map(e => e.textContent) : [];
  // on a Brody plan it lands on Study
  const blk = brodyBlockById('endo-repro');
  S.cfgs.nbme = { examType: 'nbme', brody: blk.id, examLabel: blk.name, examISO: blk.shelf, startISO: blk.weeks[0].start, restDays: [0],
    resources: { bnb: true }, systems: blk.systems.slice(), brodyReviewDays: 3, brodyJoinWk: 1, brodyJoinDate: blk.weeks[0].start, catEd: CAT_CURRENT_ED };
  normalizeCfg(S.cfgs.nbme, 'nbme');
  S.active = 'stepd'; S.cfg = null; VIEW = 'stats'; render(); out.brody = [S.active, VIEW];
  out.brodyExams = !!__card('Practice exams');
  // with no plan at all, the home screen
  S.cfgs = { step1: null, nbme: null }; S.active = 'stepd'; S.cfg = null; render();
  out.none = [S.active, !!document.querySelector('.welcome')];
  return out;
});
chk('C92-1 the home screen has no Step 1 Dedicated card, and its screens are gone',
  !hub.home.some(n => /Dedicated/.test(n)) && hub.stepdButtons === 0 && hub.fns.length === 0, J(hub.home) + ' ' + J(hub.fns));
chk('C92-2 a profile still on the old hub lands on its Dedicated plan’s Stats', J(hub.ded) === '["nbme","stats","stats"]', J(hub.ded));
chk('C92-3 …where everything it held is: its scores, and the blocks logged in it', hub.exams === 2 && hub.banks.some(t => /^UWorld\s*240 Qs/.test(t)) && hub.banks.some(t => /^ScholarRx\s*50 Qs/.test(t)), J(hub));
chk('C92-4 on a Brody plan it lands on Study, and Brody Stats are unchanged (no practice exams there)', J(hub.brody) === '["nbme","today"]' && !hub.brodyExams, J(hub.brody));
chk('C92-5 with no plan, it lands on the home screen', J(hub.none) === '[null,true]', J(hub.none));

// ---------- 2. practice exams ----------
const ex = await p.evaluate(() => {
  const out = {};
  __ded('2027-01-20'); VIEW = 'stats'; render();
  let c = __card('Practice exams');
  out.trend = !!c.querySelector('svg.pacesvg circle title') && /NBME 26 · Jan 2 · 61%/.test(c.querySelector('svg.pacesvg circle title').textContent);
  out.latest = c.querySelector('.status').textContent;
  out.rows = [...c.querySelectorAll('.arow .aform')].map(e => e.textContent);
  // log one from Stats
  DXDRAFT.dateISO = '2027-01-19'; render(); c = __card('Practice exams');
  c.querySelector('#dx_form').value = 'UWSA 2'; c.querySelector('#dx_form').dispatchEvent(new Event('change'));
  c.querySelector('#dx_pct').value = '140'; c.querySelector('#dx_save').click(); out.rejected = assessList(DSCOPE).length;
  c.querySelector('#dx_pct').value = '71'; c.querySelector('#dx_save').click();
  out.logged = assessList(DSCOPE).map(a => [a.form, a.dateISO, a.pct, a.hub]);
  out.nbmeScope = assessList('nbme').length;
  // remove, then undo
  c = __card('Practice exams'); const del = [...c.querySelectorAll('[data-dxdel]')][0]; del.click();
  out.afterDel = assessList(DSCOPE).length;
  const undo = document.getElementById('tu'); if (undo) undo.click();
  out.afterUndo = assessList(DSCOPE).map(a => a.form);
  // the Study tracker leads here
  VIEW = 'today'; render(); document.getElementById('cp_trends').click(); out.trends = VIEW;
  return out;
});
chk('C92-6 Stats shows the practice-exam trend, each point saying which exam it is', ex.trend && /Latest: 67% on NBME 27/.test(ex.latest), J(ex));
chk('C92-7 a score logged from Stats goes where the hub kept them, and a bad one is refused',
  ex.rejected === 2 && J(ex.logged) === J([['NBME 26', '2027-01-02', 61, 'step1'], ['NBME 27', '2027-01-16', 67, 'step1'], ['UWSA 2', '2027-01-19', 71, 'step1']]) && ex.nbmeScope === 0, J(ex.logged));
chk('C92-8 removing a score can be undone', ex.afterDel === 2 && J(ex.afterUndo) === '["NBME 26","NBME 27","UWSA 2"]', J([ex.afterDel, ex.afterUndo]));
chk('C92-9 the Study tracker’s button opens the trends in Stats', ex.trends === 'stats', ex.trends);

// ---------- 3. content areas: entering them ----------
const ent = await p.evaluate(() => {
  const out = {};
  __ded('2027-01-20'); VIEW = 'stats'; render();
  const areas = () => __card('Content areas across exams');
  out.empty = /Add content areas for NBME 27/.test(areas().textContent);
  areas().querySelector('[data-caedit]').click();
  let sh = document.getElementById('casheet');
  out.title = sh.querySelector('.sheethd').textContent;
  out.sections = [...sh.querySelectorAll('[data-casec]')].map(d => d.querySelector('summary').textContent.replace(/\s+/g, ' ').trim());
  out.discOpen = sh.querySelector('[data-casec="d"]').open && !sh.querySelector('[data-casec="s"]').open;
  const set = (k, v) => { const i = document.querySelector('#casheet [data-ca="' + CSS.escape(k) + '"]'); i.value = v; i.dispatchEvent(new Event('input')); };
  set('d|Pathology', '66'); set('d|Pharmacology', '64'); set('d|Biochemistry & Nutrition', '53');
  // an area the report names differently
  const add = document.querySelector('#casheet [data-caaddin="s"]'); add.value = '  Nervous   System '; document.querySelector('#casheet [data-caadd="s"]').click();
  out.added = !!document.querySelector('#casheet [data-ca="s|Nervous System"]') && document.querySelector('#casheet [data-casec="s"]').open;
  out.typedKept = document.querySelector('#casheet [data-ca="d|Pathology"]').value;
  set('s|Nervous System', '58');
  const add2 = document.querySelector('#casheet [data-caaddin="d"]'); add2.value = 'pathology'; document.querySelector('#casheet [data-caadd="d"]').click();
  out.dupe = document.querySelectorAll('#casheet [data-casec="d"] [data-ca]').length;
  set('c|Patient Care: Diagnosis', '101'); document.getElementById('ca_save').click();
  out.refused = !!document.getElementById('casheet') && !assessList(DSCOPE)[1].areas;
  set('c|Patient Care: Diagnosis', '61.6'); document.getElementById('ca_save').click();
  out.saved = assessList(DSCOPE)[1].areas; out.closed = !document.getElementById('casheet');
  // undo
  const undo = document.getElementById('tu'); if (undo) undo.click(); out.undone = !assessList(DSCOPE)[1].areas;
  // the first exam's sheet offers the added area too
  const L = assessList(DSCOPE); S.assessments[L[1].id].areas = out.saved; save(); render();
  openAreasSheet(L[0].id); out.offered = !!document.querySelector('#casheet [data-ca="s|Nervous System"]');
  // clearing every value clears the areas
  document.getElementById('ca_cancel').click(); out.cancelled = !document.getElementById('casheet');
  openAreasSheet(L[1].id); document.querySelectorAll('#casheet [data-ca]').forEach(i => { i.value = ''; i.dispatchEvent(new Event('input')); });
  document.getElementById('ca_save').click(); out.cleared = !assessList(DSCOPE)[1].areas;
  return out;
});
chk('C92-10 with none logged, the card offers to add the latest exam’s content areas', ent.empty, '');
chk('C92-11 the sheet names the exam and holds the outline’s discipline, system and competency areas, Discipline open',
  /NBME 27 · Jan 16/.test(ent.title) && J(ent.sections) === J(['Discipline 0 of 10', 'System 0 of 11', 'Competency 0 of 4']) && ent.discOpen, J(ent.sections));
chk('C92-12 an area named differently on a report can be added (once, whatever its case), and what you typed stays',
  ent.added && ent.typedKept === '66' && ent.dupe === 10, J({ added: ent.added, typed: ent.typedKept, dupe: ent.dupe }));
chk('C92-13 a value outside 0–100 is refused; a good one saves rounded, and the sheet closes',
  ent.refused && J(ent.saved) === J({ 'd|Pathology': 66, 'd|Pharmacology': 64, 'd|Biochemistry & Nutrition': 53, 's|Nervous System': 58, 'c|Patient Care: Diagnosis': 62 }) && ent.closed, J(ent.saved));
chk('C92-14 saving can be undone, cancelling changes nothing, and emptying every box clears them', ent.undone && ent.cancelled && ent.cleared, J(ent));
chk('C92-15 an added area is offered again for every exam', ent.offered, '');

// ---------- 4. content areas across exams ----------
const tab = await p.evaluate(() => {
  const out = {};
  __ded('2027-01-20');
  const L = assessList(DSCOPE);
  S.assessments[L[0].id].areas = { 'd|Pathology': 58, 'd|Physiology': 66, 'd|Pharmacology': 52, 'd|Biochemistry & Nutrition': 49, 'd|Microbiology': 63, 'd|Immunology': 70, 's|Cardiovascular System': 55, 'c|Patient Care: Diagnosis': 57 };
  S.assessments[L[1].id].areas = { 'd|Pathology': 66, 'd|Physiology': 69, 'd|Pharmacology': 64, 'd|Biochemistry & Nutrition': 53, 'd|Microbiology': 61, 'd|Immunology': 74, 'd|Genetics': 59, 's|Cardiovascular System': 63 };
  save(); VIEW = 'stats'; CA_CAT = 'd'; render();
  const card = () => __card('Content areas across exams');
  const read = () => { const t = card().querySelector('table.catable');
    return { head: [...t.querySelectorAll('thead th')].map(e => e.textContent), rows: [...t.querySelectorAll('tbody tr')].map(r => [...r.children].map(c => c.textContent)),
      lo: [...t.querySelectorAll('tbody td.lo')].length, tabs: [...card().querySelectorAll('[data-cacat]')].map(b => b.textContent + (b.classList.contains('on') ? '*' : '')),
      note: card().querySelector('.cawk').textContent }; };
  out.d = read();
  card().querySelector('[data-cacat="s"]').click(); out.s = read();
  card().querySelector('[data-cacat="c"]').click(); out.c = read();
  out.areasLink = [...__card('Practice exams').querySelectorAll('[data-caedit]')].map(b => b.textContent);
  return out;
});
chk('C92-16 one column per exam, in order, with the overall score first and the change from first to latest',
  J(tab.d.head) === J(['Discipline', 'NBME 26Jan 2', 'NBME 27Jan 16', 'Change']) && J(tab.d.rows[0]) === J(['Overall', '61', '67', '▲ +6']), J([tab.d.head, tab.d.rows[0]]));
chk('C92-17 areas sorted by their latest score, weakest first; a missing one shows a dash',
  J(tab.d.rows.slice(1).map(r => r[0])) === J(['Biochemistry & Nutrition', 'Genetics', 'Microbiology', 'Pharmacology', 'Pathology', 'Physiology', 'Immunology'])
  && J(tab.d.rows[2]) === J(['Genetics', '–', '▾59', '–']) && J(tab.d.rows[3]) === J(['Microbiology', '63', '▾61', '▼ −2']), J(tab.d.rows));
chk('C92-18 every score below that exam’s overall is marked (3 on NBME 26, 5 on NBME 27)', tab.d.lo === 8, String(tab.d.lo));
chk('C92-19 it names the lowest, the areas below overall on every exam, and the biggest gain',
  /Lowest, by each area’s latest score: Biochemistry & Nutrition 53% · Genetics 59% · Microbiology 61%\./.test(tab.d.note)
  && /Below your overall score on every exam: Biochemistry & Nutrition, Pharmacology, Pathology\./.test(tab.d.note) && /Biggest gain: Pharmacology \+12\./.test(tab.d.note), tab.d.note);
chk('C92-20 System and Competency each line up on their own; an exam without that category drops out of its table',
  J(tab.s.tabs) === J(['Discipline', 'System*', 'Competency']) && J(tab.s.rows) === J([['Overall', '61', '67', '▲ +6'], ['Cardiovascular System', '▾55', '▾63', '▲ +8']])
  && J(tab.c.head) === J(['Competency', 'NBME 26Jan 2']) && J(tab.c.rows) === J([['Overall', '61'], ['Patient Care: Diagnosis', '▾57']]), J([tab.s.rows, tab.c.head, tab.c.rows]));
chk('C92-21 each exam under Practice exams says how many areas it has, or offers to add them', J(tab.areasLink) === J(['areas · 8', 'areas · 8']), J(tab.areasLink));

// ---------- 5. on the exam day ----------
const day = await p.evaluate(() => {
  const out = {};
  __ded('2027-01-16', { data: false }); CAL_SEL = '2027-01-16'; render();
  document.getElementById('cp_pct').value = '67'; document.getElementById('cp_log').click();
  const b = document.querySelector('.studywork [data-caedit]'); out.btn = b && b.textContent;
  out.copy = /It’s in Stats with your other practice exams/.test(document.querySelector('.studywork').innerText) && !/Step 1 Dedicated/.test(document.body.innerText);
  b.click(); out.sheet = /NBME 27 · Jan 16/.test(document.querySelector('#casheet .sheethd').textContent);
  document.getElementById('ca_cancel').click();
  return out;
});
chk('C92-22 once an exam day’s score is logged, Study offers its content areas', day.btn === 'Add content areas from your score report' && day.sheet && day.copy, J(day));

// ---------- 6. question banks over time, and subjects across every hub ----------
const qb = await p.evaluate(() => {
  const out = {};
  __ded('2027-01-20'); VIEW = 'stats'; render();
  const c = __card('Question banks over time');
  out.rows = [...c.querySelectorAll('.qbrow')].map(r => ({ hd: r.querySelector('.qbhd').textContent, split: [...r.querySelectorAll('.qbsplit span')].map(e => e.textContent).join(' | '),
    pts: [...r.querySelectorAll('circle.qbp title')].map(t => t.textContent) }));
  out.caption = c.querySelector('p').textContent;
  out.viewBoxes = [...c.querySelectorAll('svg.qbspark')].map(s => s.getAttribute('viewBox'));
  // the same accuracy sits at the same height in every bank's line (UWorld's Jan 4 week and AMBOSS's Jan 11 are both 70%)
  out.y70 = [...c.querySelectorAll('.qbrow')].map(r => { const pt = [...r.querySelectorAll('circle.qbp')].find(e => /: 70% of/.test(e.textContent)); return pt ? pt.getAttribute('cy') : null; });
  const sys = [...document.querySelectorAll('#u_sys option')].map(o => o.value).filter(Boolean);
  out.sys = sys.length; out.allSys = SYS_ORDER_DEFAULT.length;
  // subjects and the review queue
  const conf = __card('Accuracy by subject');
  out.cardio = [...conf.querySelectorAll('.bar')].map(b => b.textContent.replace(/\s+/g, ' ')).find(t => /Cardiology/.test(t));
  out.review = (__card('Review queue') || {}).textContent || '';
  // log a block from Stats: M2-style scope, counted here
  c.querySelector('#u_src').value = 'amboss'; c.querySelector('#u_src').dispatchEvent(new Event('change'));
  const c2 = __card('Question banks over time');
  c2.querySelector('#u_q').value = '20'; c2.querySelector('#u_c').value = '15'; c2.querySelector('#u_save').click();
  out.afterLog = [...__card('Question banks over time').querySelectorAll('.qbhd')].map(e => e.textContent).find(t => /AMBOSS/.test(t));
  return out;
});
const uw = qb.rows.find(r => /^UWorld/.test(r.hd)) || {};
chk('C92-23 one line per bank that has anything logged, from every hub (M2, the old hub, this plan)',
  J(qb.rows.map(r => r.hd)) === J(['UWorld240 Qs · 68%', 'AMBOSS60 Qs · 65%', 'ScholarRx50 Qs · 68%']), J(qb.rows.map(r => r.hd)));
chk('C92-24 …split at the day the plan began: before, and since',
  uw.split === 'Before 63% · 80 Qs | Since 71% · 160 Qs' && qb.rows[1].split === 'Before — | Since 65% · 60 Qs', J(qb.rows.map(r => r.split)));
chk('C92-25 …week by week from the first week with anything logged, each point saying its week, accuracy and count',
  J(uw.pts) === J(['UWorld · week of Dec 21: 65% of 40 Qs', 'UWorld · week of Dec 28: 63% of 40 Qs', 'UWorld · week of Jan 4: 70% of 40 Qs', 'UWorld · week of Jan 11: 75% of 40 Qs', 'UWorld · week of Jan 18: 78% of 40 Qs'])
  && /since Dec 21/.test(qb.caption), J([uw.pts, qb.caption]));
chk('C92-26 …every bank on the same scale, which the card states', /same 50–90% scale/.test(qb.caption) && new Set(qb.viewBoxes).size === 1
  && qb.y70[0] != null && qb.y70[0] === qb.y70[1], J([qb.caption, qb.y70]));
chk('C92-27 a block logged from Stats counts, and it can be tagged with any system', /AMBOSS80 Qs · 68%/.test(qb.afterLog || '') && qb.sys === qb.allSys, J([qb.afterLog, qb.sys, qb.allSys]));
chk('C92-28 accuracy by subject and the review queue count every hub on a Dedicated plan',
  /Cardiology\s*68%\s*\(80\)/.test(qb.cardio || '') && /Immunology 60%/.test(qb.review) && !/Cardiology 60%/.test(qb.review), J([qb.cardio, qb.review]));

const nov = await p.evaluate(() => {
  __ded('2027-01-20', { noVideos: true }); VIEW = 'stats'; render();
  const hds = [...document.querySelectorAll('.cardhd')].map(h => h.firstChild ? h.firstChild.textContent : '');
  const first = document.querySelector('.cols > div .cardhd');
  return { hds, first: first && first.firstChild.textContent };
});
chk('C92-29 a Dedicated plan with no videos shows no video progress; its practice exams lead',
  !nov.hds.some(h => /Video completion|Pacing/.test(h)) && nov.first === 'Practice exams' && nov.hds.includes('Question banks over time') && nov.hds.includes('Focus time'), J(nov));

// ---------- 7. sync, What's new ----------
const sync = await p.evaluate(() => {
  __ded('2027-01-20'); const L = assessList(DSCOPE);
  S.assessments[L[0].id].areas = { 'd|Pathology': 58, 's|Nervous System': 61 }; save();
  const a = JSON.stringify(persistObj()), m = JSON.stringify(mergeState(JSON.parse(a), JSON.parse(a)));
  const remote = JSON.parse(a); remote.assessments[L[1].id].areas = { 'd|Genetics': 59 }; remote._updatedAt = Date.now() + 5;
  const merged = mergeState(JSON.parse(a), remote);
  const e = CHANGELOG.find(x => x.title === 'Step 1 Dedicated is now part of your Dedicated plan');
  return { idem: a === m, kept: JSON.stringify(merged.assessments[L[0].id].areas), remote: JSON.stringify(merged.assessments[L[1].id].areas), news: !!e && e.items.length >= 3 };   // found by title, wherever later entries put it
});
chk('C92-30 content areas sync: mergeState(x,x) === x, and an exam’s areas from another device arrive', sync.idem && sync.kept === J({ 'd|Pathology': 58, 's|Nervous System': 61 }) && sync.remote === J({ 'd|Genetics': 59 }), J(sync));
chk('C92-31 What’s new says so', sync.news, '');

// ---------- 8. phone ----------
const m = await mobilePage();
await m.evaluate(fixture);
const phone = await m.evaluate(async () => {
  __ded('2027-01-20'); const L = assessList(DSCOPE);
  S.assessments[L[0].id].areas = { 'd|Pathology': 58, 'd|Biochemistry & Nutrition': 49 }; S.assessments[L[1].id].areas = { 'd|Pathology': 66, 'd|Biochemistry & Nutrition': 53 };
  VIEW = 'stats'; CA_CAT = 'd'; render(); await new Promise(r => setTimeout(r, 60));
  const wrap = document.querySelector('.catwrap'), first = document.querySelector('.catable tbody th');
  const out = { sw: document.documentElement.scrollWidth, vw: innerWidth, wrapFits: wrap.getBoundingClientRect().right <= innerWidth + 1, sticky: getComputedStyle(first).position };
  openAreasSheet(L[0].id); await new Promise(r => setTimeout(r, 60));
  const sh = document.querySelector('#casheet .sheet').getBoundingClientRect(), inp = document.querySelector('#casheet [data-ca]').getBoundingClientRect();
  out.sheetFits = sh.left >= 0 && sh.right <= innerWidth + 1 && inp.right <= sh.right; out.sw2 = document.documentElement.scrollWidth;
  document.getElementById('ca_cancel').click();
  return out;
});
chk('C92-32 phone: nothing scrolls sideways; the content-area table scrolls in its own box with the area names pinned',
  phone.sw <= phone.vw && phone.wrapFits && phone.sticky === 'sticky', J(phone));
chk('C92-33 phone: the content-areas sheet fits the screen', phone.sheetFits && phone.sw2 <= phone.vw, J(phone));

chk('C92-34 no uncaught page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
await close();
process.exit(report() ? 1 : 0);
