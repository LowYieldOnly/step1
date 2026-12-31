/* C93 · The Sketchy preclinical library: five more courses, and Pharm's foundations.
 *
 * Dylan supplied Sketchy's whole preclinical list (2026-12-31, data/sketchy-preclinical.json) to
 * catalog, map and set up as resources. What has to hold:
 *   1. The catalog holds every video of the five new courses (Pathophysiology, Biochemistry,
 *      Physiology, Anatomy, Biostats & Epi) and Pharm's 12 foundations, with Sketchy's titles,
 *      sections and runtimes, each under one of the app's systems; Micro, Immunology and the rest
 *      of Pharm are unchanged; mk_sketchy.js has nothing left to change.
 *   2. Editions: a plan keeps its list. A 2026.2 plan schedules exactly what it did on the live
 *      2026.2 catalog and doesn't gain the foundations, but can switch a new course on; a new plan
 *      is stamped 2026.3 and gets them.
 *   3. Each course is its own switch, off to start. Endocrine & Reproductive offers the four it
 *      holds and maps their videos week by week; the units whose exams have passed don't carry
 *      them; a plan built by system can use them for any system.
 *   4. Minimal leaves out Sketchy Anatomy and Physiology. Labels, badges, the finder, the Content
 *      map, What's new, sync and the phone layout.
 */
import { openApp, checker, REPO } from '../harness.mjs';
import { spawnSync } from 'child_process';
import fs from 'fs';
import path from 'path';

const { page: p, errors, mobilePage, close } = await openApp();
const { chk, report } = checker('Sketchy preclinical — five more courses and Pharm’s foundations');
const J = o => JSON.stringify(o);
const NEW = { Pathophysiology: 'skpath', Biochemistry: 'skbiochem', Physiology: 'skphys', Anatomy: 'skanat', 'Biostatistics & Epidemiology': 'skbiostat' };
const LIST = JSON.parse(fs.readFileSync(path.join(REPO, 'tools/generators/data/sketchy-preclinical.json'), 'utf8')).videos;
const CAT = path.join(REPO, 'catalog.json');

// ---------- 1. the catalog ----------
const cat = JSON.parse(fs.readFileSync(CAT, 'utf8'));
const counts = Object.entries(NEW).map(([course, res]) => {
  const want = LIST.filter(r => r.course === course), got = cat.videos.filter(v => v.res === res);
  const same = want.length === got.length && want.every((r, i) => got[i].name === r.name && got[i].cat === r.cat && got[i].min === r.min);
  return { res, want: want.length, got: got.length, h: Math.round(got.reduce((a, v) => a + v.min, 0) / 6) / 10, same };
});
chk('C93-1 every video of the five new courses is in the catalog, in Sketchy’s order, with its title, section and runtime',
  counts.every(c => c.same && c.got > 0) && J(counts.map(c => c.got)) === '[155,86,82,52,22]', J(counts));
const found = LIST.filter(r => r.unit === 'Pharmacology Foundations');
const fGot = cat.videos.filter(v => v.res === 'skpharm' && v.sys === 'Basic Pharmacology');
chk('C93-2 Sketchy Pharm gains its 12 Pharmacology Foundations videos, under Basic Pharmacology',
  fGot.length === 12 && found.every(r => fGot.some(v => v.name === r.name && v.cat === r.cat && v.min === r.min)), fGot.length + ' found');
const appSrc = fs.readFileSync(path.join(REPO, 'index.html'), 'utf8');
const SYS = JSON.parse(appSrc.match(/\nconst SYS=(\[.*?\]);/)[1]);
const newRows = cat.videos.filter(v => Object.values(NEW).includes(v.res));
const keys = newRows.map(v => v.res + ':' + v.sys + ':' + v.name);
chk('C93-3 each new video is filed under one of the app’s systems, with a unique id', newRows.every(v => SYS.includes(v.sys)) && new Set(keys).size === keys.length,
  J(newRows.filter(v => !SYS.includes(v.sys)).slice(0, 3)));
const spot = n => (cat.videos.find(v => v.name === n && Object.values(NEW).includes(v.res)) || {}).sys;
chk('C93-4 the system rule puts each video where its unit teaches it (spot checks)',
  spot('Large & Medium Vessel Vasculitides') === 'Cardiology' && spot('Multiple Endocrine Neoplasia (MEN)') === 'Endocrinology' && spot('Breast & Axilla') === 'Reproductive'
  && spot('Sphingolipidoses: Fabry Disease') === 'Biochemistry' && spot('Down\'s Syndrome') === 'Genetics' && spot('Pharynx') === 'Gastroenterology'
  && spot('Audition') === 'Neurology' && spot('The Retina & Phototransduction') === 'Ophthalmology' && spot('Odds Ratio & Hazard Ratio') === 'Biostats/Epi',
  J(['Large & Medium Vessel Vasculitides', 'Breast & Axilla', 'Pharynx', 'Audition'].map(spot)));
const before = fs.readFileSync(CAT, 'utf8'), appBefore = appSrc;
const gen = spawnSync('node', [path.join(REPO, 'tools/generators/mk_sketchy.js')], { encoding: 'utf8' });
chk('C93-5 mk_sketchy.js checks Micro, Immunology and Pharm against the list, and has nothing left to change',
  gen.status === 0 && /nothing to change/.test(gen.stdout) && fs.readFileSync(CAT, 'utf8') === before && fs.readFileSync(path.join(REPO, 'index.html'), 'utf8') === appBefore,
  (gen.stdout + gen.stderr).slice(0, 300));

// fixtures
await p.evaluate(() => {
  window.J = o => JSON.stringify(o);
  window.__base = () => { AUTHED = true; todayISO = () => '2026-12-31';
    S.settings = { seenBrodyHelp: true, seenUpdate: LATEST_UPDATE };
    PRACTICE_KEYS.forEach(k => { S[k] = { total: null, blocks: {} }; });
    Object.assign(S, { vdone: {}, vdoneDate: {}, vdoneAt: {}, vundone: {}, vskip: {}, vshaky: {}, akdone: {}, notes: {}, streak: { days: {} }, assessments: {}, uwq: {}, uwt: {}, _resetAt: 0 }); };
  // a plan built by system (Step 1)
  window.__step = (res, systems, ed, extra) => { __base();
    S.cfgs = { step1: Object.assign({ examType: 'step1', examLabel: 'Step 1', examISO: '2027-06-01', startISO: '2026-12-31', restDays: [0], reviewDays: 14, wkdayHrs: 6, wkendHrs: 4,
      resources: res, systems: systems || SYS.slice() }, ed ? { catEd: ed } : {}, extra || {}), nbme: null };
    normalizeCfg(S.cfgs.step1, 'step1'); activate('step1'); S.active = 'step1'; reflow(); };
  // a Brody unit
  window.__unit = (id, res, ed) => { __base(); const b = brodyBlockById(id);
    S.cfgs = { step1: null, nbme: Object.assign({ examType: 'nbme', brody: b.id, examLabel: b.name, examISO: b.shelf, startISO: b.weeks[0].start, restDays: [0],
      resources: res, systems: b.systems.slice(), brodyReviewDays: 3, brodyJoinWk: 1, brodyJoinDate: b.weeks[0].start }, ed ? { catEd: ed } : {}) };
    normalizeCfg(S.cfgs.nbme, 'nbme'); activate('nbme'); S.active = 'nbme'; reflow(); };
  window.__byRes = () => { const o = {}; SCHED.planItems.forEach(v => { o[v.res] = (o[v.res] || 0) + 1; }); return o; };
  window.__sig = () => SCHED.planItems.map(v => v.id).join('\u0001');
  window.__NEW = ['skpath', 'skphys', 'skbiochem', 'skanat', 'skbiostat'];
});

// ---------- 2. editions ----------
const ed = await p.evaluate(async () => {
  const out = { cur: CAT_CURRENT_ED, version: CATALOG.version };
  const all = { bnb: true, pathoma: true, skmicro: true, skpharm: true, skimmuno: true, bootcamp: true };
  __step(all, null, '2026.2'); const live = __sig(); out.oldFound = SCHED.planItems.filter(v => v.res === 'skpharm' && v.sys === 'Basic Pharmacology').length;
  // the catalog exactly as it was live on 2026.2
  const frozen = await (await fetch('tools/generators/data/catalog-2026.2.json')).json();
  const keep = CATALOG; CATALOG = { version: '2026.2', videos: frozen.videos }; __step(all, null, '2026.2'); const then = __sig(); CATALOG = keep;
  out.same = live === then; out.n = live.split('\u0001').length;
  // the 2026.2 view: the old list, then the new courses only
  const view = catView('2026.2');
  out.viewOld = J(view.slice(0, frozen.videos.length)) === J(frozen.videos);
  out.viewNew = [...new Set(view.slice(frozen.videos.length).map(v => v.res))];
  // an existing plan can switch a new course on
  __step({ bnb: true, skpath: true }, ['Cardiology'], '2026.2'); out.oldOn = __byRes().skpath || 0;
  // a new plan through setup: stamped 2026.3, foundations included
  startOnboard('step1', true); _ob.examISO = '2027-06-01'; _ob.systems = ['Basic Pharmacology']; _ob.resources = { skpharm: true }; commitOnboard();
  out.stamp = S.cfg.catEd; out.freshFound = SCHED.planItems.filter(v => v.res === 'skpharm' && v.sys === 'Basic Pharmacology').length;
  return out;
});
chk('C93-6 the current edition is 2026.3, in the app and in catalog.json', ed.cur === '2026.3' && ed.version === '2026.3', J(ed));
chk('C93-7 a plan made on 2026.2 schedules exactly what it did on the live 2026.2 catalog, without the foundations', ed.same && ed.n > 500 && ed.oldFound === 0, J({ same: ed.same, n: ed.n, found: ed.oldFound }));
chk('C93-8 the 2026.2 view is the old list exactly, then the five new courses and nothing else', ed.viewOld && J(ed.viewNew.sort()) === J(['skanat', 'skbiochem', 'skbiostat', 'skpath', 'skphys']), J(ed.viewNew));
chk('C93-9 an existing plan can switch a new course on (Cardiology: 21 Sketchy Pathophysiology videos)', ed.oldOn === 21, String(ed.oldOn));
chk('C93-10 a new plan is stamped 2026.3 and gets Pharm’s 12 foundations', ed.stamp === '2026.3' && ed.freshFound === 12, J(ed));

// ---------- 3. switches, units and the Endocrine mapping ----------
const un = await p.evaluate(() => {
  const out = {};
  const sw = () => [...document.querySelectorAll('[data-res]')].map(b => b.dataset.res + (b.classList.contains('on') ? '+' : '-')).filter(k => /^sk/.test(k));
  // a plan built by system: every course offered, the new ones off
  __step({ bnb: true, skpharm: true }); VIEW = 'adjust'; ADJ_VIEW = 'edit'; render(); out.stepSw = sw();
  // Endocrine & Reproductive: the four it holds
  __unit('endo-repro', { bnb: true, pathoma: true }); const base = __sig(), baseIds = new Set(SCHED.planItems.map(v => v.id));
  VIEW = 'adjust'; ADJ_VIEW = 'edit'; render(); out.endoSw = sw();
  document.querySelector('[data-res="skpath"]').click();
  out.pathOn = __byRes().skpath; out.othersKept = [...baseIds].every(id => SCHED.planItems.some(v => v.id === id));
  S.cfg.resources = Object.assign({}, S.cfg.resources, { skphys: true, skbiochem: true, skanat: true, skbiostat: true }); reflow();
  const r = __byRes(); out.all = __NEW.map(k => r[k] || 0);
  const blk = brodyBlockById('endo-repro');
  const wk = n => { const v = catVideos().find(x => x.name === n && __NEW.includes(x.res)); return v ? brodyVideoWeek(blk, v) : null; };
  out.weeks = ['Hyperpituitarism', 'Insulin', 'Osteoporosis & Paget Disease of Bone', 'Carcinoid Tumor & Small Bowel Neoplasms', 'Multiple Endocrine Neoplasia (MEN)', 'Gestational Disorders',
    'Collagen: Overview & Synthesis', 'Breast Cancer', 'Inguinal Canal', "Down's Syndrome", 'Nondisjunction'].map(wk);
  const a = auditBlock(blk); out.unmapped = a.unmapped.length; out.orphans = a.orphans.length;
  out.planWeeks = SCHED.planItems.filter(v => __NEW.includes(v.res)).every(v => v.wk >= 1 && v.wk <= 3);
  // the finished units carry none of them, even with every switch on
  out.past = ['heme-renal', 'cardiopulm', 'neuro-sensory', 'msk-skin', 'gi-multisystem'].map(id => {
    __unit(id, { bnb: true, skpath: true, skphys: true, skbiochem: true, skanat: true, skbiostat: true });
    const rr = __byRes(); VIEW = 'adjust'; ADJ_VIEW = 'edit'; render();
    return { id, n: __NEW.reduce((t, k) => t + (rr[k] || 0), 0), sw: sw().filter(x => __NEW.includes(x.slice(0, -1))).length }; });
  // by system, anywhere
  __step({ skbiostat: true }, ['Biostats/Epi']); out.biostat = __byRes().skbiostat;
  __step({ skanat: true, skphys: true, skpath: true }, ['Cardiology', 'Pulmonary']); out.cp = __byRes();
  return out;
});
chk('C93-11 a plan built by system offers every Sketchy course; the five new ones start off',
  J(un.stepSw) === J(['skpharm+', 'skmicro-', 'skimmuno-', 'skpath-', 'skphys-', 'skbiochem-', 'skanat-', 'skbiostat-']), J(un.stepSw));
chk('C93-12 Endocrine & Reproductive offers the four courses it holds, off to start, and not Biostats',
  J(un.endoSw.filter(x => /^sk(path|phys|biochem|anat|biostat)/.test(x))) === J(['skpath-', 'skphys-', 'skbiochem-', 'skanat-']), J(un.endoSw));
chk('C93-13 switching Sketchy Pathophysiology on adds its 38 videos and keeps everything else', un.pathOn === 38 && un.othersKept, J(un));
chk('C93-14 all four together: 38 + 11 + 6 + 3, Biostats none, every one in a week of the unit',
  J(un.all) === '[38,11,6,3,0]' && un.planWeeks, J(un.all));
chk('C93-15 each lands in the week of the lecture it answers to (pituitary, insulin, bone, carcinoid in 1; MEN, pregnancy, collagen in 2; breast, inguinal, cytogenetics in 3)',
  J(un.weeks) === '[1,1,1,1,2,2,2,3,3,3,3]', J(un.weeks));
chk('C93-16 the unit’s map stays clean: nothing defaulted, nothing orphaned', un.unmapped === 0 && un.orphans === 0, J([un.unmapped, un.orphans]));
chk('C93-17 the units whose exams have passed carry none of them and offer no switch for them', un.past.every(x => x.n === 0 && x.sw === 0), J(un.past));
chk('C93-18 a plan built by system uses them anywhere (Biostats 22; Cardiology + Pulmonary from Pathophysiology, Physiology, Anatomy)',
  un.biostat === 22 && un.cp.skpath === 31 && un.cp.skphys === 33 && un.cp.skanat === 12, J([un.biostat, un.cp]));

// ---------- 4. Minimal, labels, finder, Content map, What's new, sync ----------
const misc = await p.evaluate(() => {
  const out = {};
  // Minimal is a Brody unit's setting
  __unit('endo-repro', { bnb: true, skanat: true, skphys: true, skpath: true, skbiochem: true }); const full = __byRes();
  setContentPreset(S.cfg, true); reflow(); const min = __byRes();
  out.minimal = { full, min };
  out.labels = __NEW.map(k => resLabel(k)); out.badges = __NEW.map(k => resBadge(k).replace(/<[^>]+>/g, ''));
  // the Dedicated finder offers them as tabs
  out.finder = cpResAvail({ custom: true, catEd: '2026.3' }).map(r => r[0]).filter(k => __NEW.includes(k));
  // the Content map for Endocrine & Reproductive shows their groups
  __unit('endo-repro', { bnb: true }); CMAP_UNIT = 'endo-repro'; renderContentMap(); wireChrome();
  out.cmap = [...new Set([...document.querySelectorAll('#ca_root .ca-reslab')].map(e => (e.textContent.match(/Sketchy [A-Za-z& ]+?(?=\s*\d|$)/) || [''])[0].trim()))].filter(t => /Sketchy (Path|Phys|Bio|Anat)/.test(t));
  out.defaulted = document.querySelectorAll('#ca_root .ca-v.def').length;
  const e = CHANGELOG.find(x => x.title === 'Five more Sketchy courses'); out.news = !!e && e.items.length >= 4;
  // the plan editor counts what a switched-on course brings (planWants), and nothing from one that's off
  __step({ bnb: true, skpath: true }, ['Cardiology']); const w = planWants(S.cfg);
  out.wants = { skpath: catVideos().filter(v => v.res === 'skpath' && w(v)).length, skphys: catVideos().filter(v => v.res === 'skphys' && w(v)).length };
  __step({ skpath: true, skbiostat: true }); const a = JSON.stringify(persistObj());
  out.idem = JSON.stringify(mergeState(JSON.parse(a), JSON.parse(a))) === a;
  return out;
});
chk('C93-19 Minimal (Endocrine & Reproductive) leaves out Sketchy Anatomy and Physiology and keeps Pathophysiology and Biochemistry',
  misc.minimal.full.skanat > 0 && misc.minimal.full.skphys > 0 && !misc.minimal.min.skanat && !misc.minimal.min.skphys
  && misc.minimal.min.skpath === misc.minimal.full.skpath && misc.minimal.min.skbiochem === misc.minimal.full.skbiochem, J(misc.minimal));
chk('C93-20 each course has its name and its badge',
  J(misc.labels) === J(['Sketchy Pathophysiology', 'Sketchy Physiology', 'Sketchy Biochemistry', 'Sketchy Anatomy', 'Sketchy Biostats & Epi']) && J(misc.badges) === J(['SkPa', 'SkPh', 'SkB', 'SkA', 'SkBs']), J([misc.labels, misc.badges]));
chk('C93-21 the finder (Dedicated plans, Add videos) offers all five', J(misc.finder) === J(['skpath', 'skphys', 'skbiochem', 'skanat', 'skbiostat']), J(misc.finder));
chk('C93-22 the Content map shows them in Endocrine & Reproductive, nothing defaulted',
  J(misc.cmap.sort()) === J(['Sketchy Anatomy', 'Sketchy Biochemistry', 'Sketchy Pathophysiology', 'Sketchy Physiology']) && misc.defaulted === 0, J(misc.cmap));
chk('C93-23 What’s new says so', misc.news, '');
chk('C93-24 mergeState(x,x) === x with the new switches on', misc.idem, '');
chk('C93-25 the plan editor counts a switched-on course (all 155 Pathophysiology videos) and none from one that is off', misc.wants.skpath === 155 && misc.wants.skphys === 0, J(misc.wants));

// ---------- 5. phone ----------
const m = await mobilePage();
const phone = await m.evaluate(() => {
  AUTHED = true; todayISO = () => '2026-12-31'; S.settings = { seenBrodyHelp: true, seenUpdate: LATEST_UPDATE };
  S.cfgs = { step1: { examType: 'step1', examLabel: 'Step 1', examISO: '2027-06-01', startISO: '2026-12-31', restDays: [0], reviewDays: 14, wkdayHrs: 6, wkendHrs: 4,
    resources: { bnb: true, skpath: true }, systems: SYS.slice() }, nbme: null };
  normalizeCfg(S.cfgs.step1, 'step1'); activate('step1'); S.active = 'step1'; reflow(); VIEW = 'adjust'; ADJ_VIEW = 'edit'; render();
  const b = document.querySelector('[data-res="skbiostat"]');
  return { sw: document.documentElement.scrollWidth, vw: innerWidth, fits: !!b && b.getBoundingClientRect().right <= innerWidth + 1 };
});
chk('C93-26 phone: the eight Sketchy switches wrap to fit, nothing scrolls sideways', phone.sw <= phone.vw && phone.fits, J(phone));

chk('C93-27 no uncaught page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
await close();
process.exit(report() ? 1 : 0);
