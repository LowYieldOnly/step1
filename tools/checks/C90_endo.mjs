/* C90 · The Endocrine & Reproductive Brody block (SYST 9600, Term 3, Jan 4 – Jan 25, 2027).
 *
 * The sixth block (Dylan, 2026-12-05), from the M2 2026-2027 Term 3 calendar. Two systems,
 * Endocrinology and Reproductive. It went live without Bootcamp or UWorld Videos; both came back as
 * switches the same day (Dylan, 2026-12-05), off to start: Bootcamp by section, UWorld by the map. Three teaching weeks after the winter break:
 * week 1 endocrine, week 2 MEN, the female tract and pregnancy, week 3 genetics, breast, the
 * male tract and the STIs. Extended Quizzes 12 and 13 (Fri Jan 8, Jan 15); Exam 6 Mon Jan 25.
 * Lectures outside the two systems are served by targeted includes: cytogenetics (B&B
 * Genetics), the STIs (Sketchy Micro with their B&B pairs), CF, carcinoid, calcium and bone.
 */
import { openApp, checker } from '../harness.mjs';

const { page: p, errors, mobilePage, close } = await openApp();
const { chk, report } = checker('Brody block — Endocrine & Reproductive');
const J = o => JSON.stringify(o);

await p.evaluate(() => { window.__mk = (opts) => {
  opts = opts || {};
  const blk = brodyBlockById('endo-repro');
  AUTHED = true; todayISO = () => (opts.today || blk.weeks[0].start);
  S.settings = { seenBrodyHelp: true, seenUpdate: LATEST_UPDATE };
  PRACTICE_KEYS.forEach(k => { S[k] = { total: null, blocks: {} }; });
  Object.assign(S, { vdone: {}, vdoneDate: {}, vdoneAt: {}, vundone: {}, vskip: {}, vshaky: {}, akdone: {},
    notes: {}, streak: { days: {} }, assessments: {}, _resetAt: 0 });
  S.cfgs.nbme = { examType: 'nbme', brody: blk.id, examLabel: blk.name, examISO: blk.shelf,
    startISO: blk.weeks[0].start, restDays: [0],
    resources: Object.assign({ bnb: true, pathoma: true, skpharm: true, skmicro: true }, opts.res || {}),
    systems: blk.systems.slice(), brodyReviewDays: 3,
    brodyJoinWk: opts.join || 1, brodyJoinDate: blk.weeks[(opts.join || 1) - 1].start };
  if (opts.off) S.cfgs.nbme.contentOff = opts.off;
  if (opts.bc) S.cfgs.nbme.bcBack = 1;   // a switch chosen since Bootcamp came back
  if (opts.ed !== null) S.cfgs.nbme.catEd = opts.ed || CAT_CURRENT_ED;
  normalizeCfg(S.cfgs.nbme, 'nbme'); activate('nbme'); S.active = 'nbme'; VIEW = 'today';
  delete S.cfg.brodyPace; reflow();
};
window.__wkOf = k => { const v = catVideos().find(x => brodyKey(x) === k); return v ? (SCHED.planItems.find(i => i.id === itemId(v)) || {}).wk : undefined; };
window.__hero = () => paceHero().replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(); });

// ---------- 1. registered and dated ----------
const reg = await p.evaluate(() => {
  const b = brodyBlockById('endo-repro'), ids = BRODY_BLOCKS.map(x => x.id), shelves = BRODY_BLOCKS.map(x => x.shelf);
  const dow = iso => isoToDate(iso).getDay();
  return { found: !!b, name: b && b.name, systems: b && b.systems, noRes: b && b.noRes,
    starts: b && b.weeks.map(w => w.start), ns: b && b.weeks.map(w => w.n), allMon: b && b.weeks.every(w => dow(w.start) === 1),
    shelf: b && b.shelf, shelfDow: b && dow(b.shelf), cps: b && b.checkpoints, cpDow: b && b.checkpoints.map(dow),
    last: ids[ids.length - 1], sorted: shelves.every((s, i) => i === 0 || shelves[i - 1] < s), dupes: ids.length !== new Set(ids).size, ids,
    lect: b && b.weeks.map(w => w.lectures.length), titled: b && b.weeks.every(w => w.lectures.every(l => l.title && l.disc)) };
});
chk('C90-1 the block is registered, named, and last in shelf order',
  reg.found && reg.name === 'Endocrine & Reproductive' && reg.last === 'endo-repro' && reg.sorted && !reg.dupes, J(reg.ids));
chk('C90-2 two systems, Endocrinology and Reproductive; Bootcamp and UWorld Videos carried (behind their switches)',
  J(reg.systems) === '["Endocrinology","Reproductive"]' && !(reg.noRes && reg.noRes.length), J([reg.systems, reg.noRes]));
chk('C90-3 three weeks after the winter break, each starting on a Monday', J(reg.starts) === '["2027-01-04","2027-01-11","2027-01-18"]' && reg.allMon && J(reg.ns) === '[1,2,3]', J(reg.starts));
chk('C90-4 the exam is Monday 2027-01-25 (Exam 6)', reg.shelf === '2027-01-25' && reg.shelfDow === 1, reg.shelf);
chk('C90-5 two Friday checkpoints, Extended Quizzes 12 and 13', J(reg.cps) === '["2027-01-08","2027-01-15"]' && reg.cpDow.every(d => d === 5), J(reg.cps));
chk('C90-6 50 lectures transcribed (19 / 19 / 12), each titled and disciplined', J(reg.lect) === '[19,19,12]' && reg.titled, J(reg.lect));

// ---------- 2. the content map ----------
const audit = await p.evaluate(() => {
  const a = auditBlock(brodyBlockById('endo-repro'));
  return { unmapped: a.unmapped.map(v => v.res + '|' + v.name), orphans: a.orphans, bcOrphans: a.bcOrphans, perWeek: a.weeks.map(w => w.vids.length) };
});
chk('C90-7 nothing falls through to the last week: every video is explicitly mapped', audit.unmapped.length === 0, audit.unmapped.slice(0, 4).join(' ; '));
chk('C90-8 no mapping points at a video that left the catalog', audit.orphans.length === 0 && audit.bcOrphans.length === 0, J([audit.orphans, audit.bcOrphans]).slice(0, 200));
chk('C90-9 all three weeks carry content (' + audit.perWeek.join(' / ') + ')', audit.perWeek.every(n => n >= 30), J(audit.perWeek));
const other = await p.evaluate(() => BRODY_BLOCKS.filter(b => b.id !== 'endo-repro').map(b => {
  const a = auditBlock(b); return { id: b.id, bad: a.unmapped.length + a.orphans.length + a.bcOrphans.length }; }));
chk('C90-10 adding a sixth block left the first five audit-clean', other.length === 5 && other.every(o => o.bad === 0), J(other));

// ---------- 3. Bootcamp and UWorld Videos, behind their switches ----------
const nr = await p.evaluate(() => {
  window.__mk({ res: { bootcamp: true } });   // a Bootcamp switch never shown on this unit: reset once
  const reset = { on: !!S.cfg.resources.bootcamp, n: SCHED.planItems.filter(v => v.res === 'bootcamp').length };
  window.__mk({ res: { bootcamp: true, uwvid: true }, bc: true });
  const b = brodyBlockById('endo-repro'), wkOf = n => (SCHED.planItems.find(v => v.name === n && (v.res === 'uwvid' || v.res === 'bootcamp')) || {}).wk;
  const bcSec = {}; SCHED.planItems.filter(v => v.res === 'bootcamp').forEach(v => { bcSec[v.sys + '|' + v.fa] = v.wk; });
  const out = { bc: SCHED.planItems.filter(v => v.res === 'bootcamp').length, uw: SCHED.planItems.filter(v => v.res === 'uwvid').length,
    catBc: catVideos().filter(v => v.res === 'bootcamp' && ['Endocrinology', 'Reproductive'].includes(v.sys)).length,
    catUw: catVideos().filter(v => v.res === 'uwvid' && ['Endocrinology', 'Reproductive'].includes(v.sys)).length, reset,
    bcAtWeek: Object.entries(bcSec).every(([k, w]) => b.bcWeek[k] === w), endoBc: [...new Set(Object.entries(bcSec).filter(([k]) => k.startsWith('Endocrinology|')).map(([, w]) => w))],
    uwWeeks: ['Sheehan syndrome', 'Graves disease', 'Normal labor', 'Placenta previa', 'Prostate cancer', 'Bacterial vaginosis'].map(wkOf) };
  VIEW = 'adjust'; ADJ_VIEW = 'edit'; render();
  out.bcBtn = !!document.querySelector('[data-res="bootcamp"]'); out.uwBtn = !!document.querySelector('[data-res="uwvid"]');
  out.addCard = [...document.querySelectorAll('.cardhd')].some(h => h.textContent === 'Add videos');
  ADJ_VIEW = null; VIEW = 'today'; render(); return out;
});
chk('C90-11 switched on, all ' + nr.catBc + ' Bootcamp and ' + nr.catUw + ' UWorld videos are scheduled: Bootcamp by section (the endocrine ones week 1), UWorld beside its topic',
  nr.bc === nr.catBc && nr.uw === nr.catUw && nr.catBc > 150 && nr.catUw > 50 && nr.bcAtWeek && J(nr.endoBc) === '[1]' && J(nr.uwWeeks) === '[1,1,2,2,3,3]', J(nr));
chk('C90-12 Plan offers both switches and Add videos; a Bootcamp switch carried over unseen is turned off, once',
  nr.bcBtn && nr.uwBtn && nr.addCard && nr.reset.on === false && nr.reset.n === 0, J({ b: nr.bcBtn, u: nr.uwBtn, reset: nr.reset }));

// ---------- 4. the weeks ----------
const wk = await p.evaluate(() => {
  window.__mk({}); const items = SCHED.planItems;
  const wkSet = f => [...new Set(items.filter(f).map(v => v.wk))].sort();
  const cats = (sys, c) => wkSet(v => v.res === 'bnb' && v.sys === sys && v.fa === c);
  const pa = ch => wkSet(v => v.res === 'pathoma' && new RegExp('^' + ch + '\\.').test(v.name));
  return {
    thyroid: cats('Endocrinology', 'Thyroid'), adrenals: cats('Endocrinology', 'Adrenals'), pancreas: cats('Endocrinology', 'Pancreas'),
    men: __wkOf('bnb|Endocrinology|Other Topics|MEN Syndromes'),
    female: wkSet(v => v.res === 'bnb' && v.sys === 'Reproductive' && ['Vagina, Cervix, Uterus', 'Ovary', 'Pregnancy'].includes(v.fa)),
    male: wkSet(v => v.res === 'bnb' && v.sys === 'Reproductive' && ['Breast', 'Male Disorders'].includes(v.fa)),
    fHormones: ['Reproductive Hormones', 'Female Reproductive Hormones', 'Menstrual Cycle', 'Contraceptives'].map(n => __wkOf('bnb|Endocrinology|Reproductive|' + n)),
    mHormones: __wkOf('bnb|Endocrinology|Reproductive|Male Reproductive Hormones'),
    pathoma: { 15: pa(15), 13: pa(13), 14: pa(14), 16: pa(16) },
    skpharmEndo: wkSet(v => v.res === 'skpharm' && v.sys === 'Endocrinology'),
  };
});
chk('C90-13 week 1 is all the endocrine glands: thyroid, adrenal, pancreas, Pathoma 15 and the endocrine drugs',
  J(wk.thyroid) === '[1]' && J(wk.adrenals) === '[1]' && J(wk.pancreas) === '[1]' && J(wk.pathoma[15]) === '[1]' && J(wk.skpharmEndo) === '[1]', J(wk));
chk('C90-14 MEN opens week 2, with the female tract, pregnancy, Pathoma 13 and the female hormones',
  wk.men === 2 && J(wk.female) === '[2]' && J(wk.pathoma[13]) === '[2]' && wk.fHormones.every(w => w === 2), J({ men: wk.men, f: wk.female, h: wk.fHormones }));
chk('C90-15 week 3 is breast and the male tract (Pathoma 14 and 16), with the male hormones and androgens',
  J(wk.male) === '[3]' && J(wk.pathoma[14]) === '[3]' && J(wk.pathoma[16]) === '[3]' && wk.mHormones === 3, J({ m: wk.male, h: wk.mHormones }));

// ---------- 5. the lectures from outside the two systems ----------
const inc = await p.evaluate(() => {
  window.__mk({}); const items = SCHED.planItems;
  const gen = ['Down Syndrome', 'Trisomies', 'Turner and Klinefelter Syndromes', 'Deletion Syndromes', 'Meiosis', 'Imprinting'];
  const id = items.filter(v => v.sys === 'Infectious Disease');
  const want = ['Neisseria gonorrhoeae', 'Treponema pallidum', 'Herpes Simplex Virus Types 1 & 2 (Herpesviridae)', 'Human Papillomavirus (Papillomaviridae)', 'Trichomonas vaginalis', 'Gardnerella vaginalis'];
  const unwanted = ['Neisseria meningitidis', 'Mycobacterium tuberculosis', 'Cytomegalovirus (Herpesviridae)', 'Epstein-Barr Virus (Herpesviridae)', 'HIV', 'Candida albicans'];
  return {
    genetics: gen.map(n => (items.find(v => v.sys === 'Genetics' && v.name === n) || {}).wk), geneticsAll: items.filter(v => v.sys === 'Genetics').length,
    idN: id.length, idAll: catVideos().filter(v => v.sys === 'Infectious Disease').length,
    got: want.filter(n => id.some(v => v.name === n)).length, wantN: want.length,
    leaked: unwanted.filter(n => id.some(v => v.name === n)), idWeeks: [...new Set(id.map(v => v.wk))].sort(),
    bnbPairs: id.filter(v => v.res === 'bnb').map(v => v.name).sort(),
    cf: __wkOf('bnb|Pulmonary|Other Pulmonary Topics|Cystic Fibrosis'),
    bone: ['bnb|Renal|Electrolytes|Calcium, Phosphate and Magnesium', 'bnb|Musculoskeletal|Pathology|Osteoporosis', 'bnb|Musculoskeletal|Pathology|Osteoporosis Drugs'].map(__wkOf),
    carcinoid: __wkOf('bnb|Gastroenterology|Clinical Gastroenterology|Carcinoid Tumors'),
    teratogens: ['Teratogens I', 'Teratogens II'].map(n => __wkOf('bnb|Reproductive|Embryology|' + n)),
  };
});
chk('C90-16 cytogenetics brings B&B Genetics in week 3: Down, the trisomies, Turner and Klinefelter, deletions, meiosis, imprinting, and no more',
  inc.genetics.every(w => w === 3) && inc.geneticsAll === 6, J(inc.genetics));
chk('C90-17 the STI lectures bring their organisms in week 3, with their B&B pairs, and nothing else of microbiology',
  inc.got === inc.wantN && inc.leaked.length === 0 && J(inc.idWeeks) === '[3]' && inc.idN < inc.idAll * 0.1 && inc.bnbPairs.length >= 4,
  inc.idN + ' of ' + inc.idAll + ' ID videos; ' + inc.got + '/' + inc.wantN + ' expected; leaked ' + J(inc.leaked) + '; B&B ' + J(inc.bnbPairs));
chk('C90-18 CF with congenital anomalies (week 2); calcium, osteoporosis and carcinoid with the week-1 lectures; teratogens week 2',
  inc.cf === 2 && inc.bone.every(w => w === 1) && inc.carcinoid === 1 && inc.teratogens.every(w => w === 2), J(inc));

// ---------- 6. it schedules ----------
const sch = await p.evaluate(() => {
  window.__mk({});
  const dayOf = {}; SCHED.days.forEach(d => d.items.forEach(i => dayOf[i.id] = d.iso));
  const b = brodyBlockById('endo-repro');
  return { n: SCHED.stats.totalItems, h: Math.round(SCHED.stats.totalMin / 6) / 10,
    expect: catVideos().filter(v => !isArticle(v) && brodyInBlock(b, v) && ['bnb', 'pathoma', 'skpharm', 'skmicro'].includes(v.res)).length,
    placed: SCHED.planItems.filter(i => dayOf[i.id]).length,
    pace: SCHED.brodyPace, feasible: SCHED.stats.feasible, heavy: SCHED.weekLoad.filter(w => w.heavy).map(w => w.n),
    onOrAfterShelf: SCHED.planItems.filter(i => dayOf[i.id] && dayOf[i.id] >= b.shelf).length,
    inBuffer: SCHED.planItems.filter(i => dayOf[i.id] && dayOf[i.id] >= SCHED.reviewCutoff).length,
    beforeStart: SCHED.planItems.filter(i => dayOf[i.id] && dayOf[i.id] < b.weeks[0].start).length,
    sundays: SCHED.days.filter(d => isoToDate(d.iso).getDay() === 0 && d.items.length).length,
    deadlines: brodyWeekLoads(S.cfg, b).map(w => w.quiz), hero: __hero() };
});
chk('C90-19 all ' + sch.n + ' videos (' + sch.h + ' h) get a day', sch.placed === sch.n && sch.n === sch.expect && sch.n > 120, sch.placed + ' placed of ' + sch.n + '; the unit has ' + sch.expect);
chk('C90-20 nothing before Jan 4, on or after the exam, in the review buffer, or on a rest day',
  sch.beforeStart === 0 && sch.onOrAfterShelf === 0 && sch.inBuffer === 0 && sch.sundays === 0, J(sch));
chk('C90-21 week deadlines: quiz 12, quiz 13, then Exam 6 for week 3', J(sch.deadlines) === '["2027-01-08","2027-01-15","2027-01-25"]', J(sch.deadlines));
chk('C90-22 feasible at the default pace, and Today says so', sch.feasible === true && sch.heavy.length === 0 && sch.pace <= 6 && /On pace/.test(sch.hero), 'pace ' + sch.pace + ' · ' + sch.hero);
const eds = await p.evaluate(() => {
  window.__mk({}); const cur = SCHED.planItems.length, curId = SCHED.planItems.filter(v => v.sys === 'Infectious Disease').length;
  window.__mk({ ed: null });
  const items = SCHED.planItems, a = auditBlock(brodyBlockById('endo-repro'));
  const r = { cur, first: items.length, firstEd: catEdition(S.cfg), curId, firstId: items.filter(v => v.sys === 'Infectious Disease').length,
    unmapped: a.unmapped.length, idWeeks: [...new Set(items.filter(v => v.sys === 'Infectious Disease').map(v => v.wk))].sort() };
  window.__mk({}); return r;
});
chk('C90-23 a plan still on the first catalog edition gets the unit in that edition\'s titles, every video mapped, the STIs in week 3',
  eds.firstEd === '2026.1' && eds.unmapped === 0 && J(eds.idWeeks) === '[3]' && eds.firstId >= eds.curId - 1 && eds.first >= eds.cur - 3, J(eds));

// ---------- 7. content depth ----------
const depth = await p.evaluate(() => {
  window.__mk({}); const full = SCHED.planItems.map(v => v.id);
  window.__mk({ off: { anat: true, hist: true, embryo: true, physio: true } }); const min = SCHED.planItems.map(v => v.id);
  const has = (ids, k) => { const v = catVideos().find(x => brodyKey(x) === k); return !!v && ids.includes(itemId(v)); };
  const dropped = ['bnb|Endocrinology|Thyroid|Thyroid Anatomy & Physiology', 'bnb|Reproductive|Embryology|Embryogenesis',
    'bnb|Reproductive|Breast|Breast Tissue', 'bnb|Endocrinology|Reproductive|Menstrual Cycle'].filter(k => !has(min, k)).length;
  const kept = ['bnb|Endocrinology|Thyroid|Hyperthyroidism', 'bnb|Endocrinology|Thyroid|Thyroid Hormone Synthesis & Labs',
    'bnb|Reproductive|Embryology|Teratogens I', 'pathoma|Endocrinology|Endocrine Pathology|15.3 Thyroid Gland',
    'bnb|Genetics|Genetic Disorders|Down Syndrome'].filter(k => has(min, k)).length;
  return { full: full.length, min: min.length, subset: min.every(i => full.includes(i)), dropped, kept };
});
chk('C90-24 Minimal drops the normal physiology and embryology, and keeps the disease, the labs, the teratogens and the genetics',
  depth.min < depth.full && depth.subset && depth.dropped === 4 && depth.kept === 5, J(depth));

// ---------- 8. it is the next unit ----------
const roll = await p.evaluate(() => {
  const real = todayISO, out = {};
  ['2026-12-11', '2026-12-12', '2027-01-04', '2027-01-25'].forEach(d => { todayISO = () => d; out[d] = brodyCurrentBlockId(); });
  todayISO = real; return out;
});
chk('C90-25 the current unit is GI through its Dec 11 exam, then this one to Jan 25',
  roll['2026-12-11'] === 'gi-multisystem' && roll['2026-12-12'] === 'endo-repro' && roll['2027-01-04'] === 'endo-repro' && roll['2027-01-25'] === 'endo-repro', J(roll));
const setup = await p.evaluate(() => {
  window.__mk({ today: '2026-12-05' });
  S.cfgs = { step1: null, nbme: null }; S.cfg = null; S.active = null;   // a first plan: nothing carried over
  startOnboard('nbme', true); _ob.step = 0; renderOnboard();
  const plan = document.querySelector('[data-oplan="brody"]'); if (plan) plan.click();
  _ob.step = obSteps(_ob).indexOf('block'); renderOnboard();
  const chip = document.querySelector('[data-oblk="endo-repro"]'); const out = { chip: !!chip, label: chip ? chip.textContent : '' };
  if (chip) chip.click();
  _ob.step = obSteps(_ob).indexOf('resources'); renderOnboard(); out.setupSw = ['bootcamp', 'uwvid'].map(k => !!document.querySelector('[data-ores="' + k + '"]'));
  out.picked = _ob.brody; _ob.resources = { bnb: true, pathoma: true, bootcamp: true }; _ob.step = obSteps(_ob).length - 1; renderOnboard(); commitOnboard();
  const first = SCHED.days.find(d => d.items.length); out.first = first && first.iso; out.unit = S.cfg.brody;
  normalizeCfg(S.cfgs.nbme, 'nbme'); reflow();   // and after the app next loads it
  out.bcKept = !!S.cfg.resources.bootcamp && SCHED.planItems.some(v => v.res === 'bootcamp');
  return out;
});
chk('C90-26 setup offers it as a unit, with both switches; made today with Bootcamp on, it keeps Bootcamp, and its videos start on Jan 4',
  setup.chip && setup.label === 'Endocrine & Reproductive' && setup.picked === 'endo-repro' && setup.unit === 'endo-repro' && setup.first === '2027-01-04'
    && J(setup.setupSw) === '[true,true]' && setup.bcKept, J(setup));
const late = await p.evaluate(() => {
  const b = brodyBlockById('endo-repro'); window.__mk({ today: b.weeks[1].start, join: 2 });
  const first = SCHED.days.find(d => d.items.length);
  return { wks: [...new Set(SCHED.planItems.map(v => v.wk))].sort(), first: first && first.items[0].wk, firstDay: first && first.iso, t: b.weeks[1].start };
});
chk('C90-27 starting in week 2 still schedules week 1, first', J(late.wks) === '[1,2,3]' && late.first === 1 && late.firstDay === late.t, J(late));

const m = await mobilePage();
const mob = await m.evaluate(() => {
  const blk = brodyBlockById('endo-repro');
  AUTHED = true; todayISO = () => blk.weeks[0].start; S.settings = { seenBrodyHelp: true, seenUpdate: LATEST_UPDATE };
  PRACTICE_KEYS.forEach(k => { S[k] = { total: null, blocks: {} }; });
  S.cfgs.nbme = { examType: 'nbme', brody: blk.id, examLabel: blk.name, examISO: blk.shelf, startISO: blk.weeks[0].start, restDays: [0],
    resources: { bnb: true, pathoma: true, skpharm: true, skmicro: true }, systems: blk.systems.slice(), brodyReviewDays: 3, brodyJoinWk: 1, brodyJoinDate: blk.weeks[0].start };
  normalizeCfg(S.cfgs.nbme, 'nbme'); activate('nbme'); S.active = 'nbme'; reflow();
  const out = {};
  ['today', 'adjust'].forEach(v => { VIEW = v; if (v === 'adjust') ADJ_VIEW = 'edit'; render(); out[v] = { sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }; });
  return out;
});
chk('C90-28 Today and Plan do not overflow sideways on a phone', mob.today.sw <= mob.today.cw + 1 && mob.adjust.sw <= mob.adjust.cw + 1, J(mob));
const wn = await p.evaluate(() => { const e = CHANGELOG.find(z => /Endocrine & Reproductive/.test(z.title)) || { title: '', items: [] }; return e.title + ' | ' + e.items.join(' '); });
chk('C90-29 What\'s new announces the unit, its dates and what it holds', /Endocrine & Reproductive/.test(wn) && /Jan 25/.test(wn) && /Exam 6/.test(wn) && /Add videos/.test(wn), wn.slice(0, 160));

chk('C90-30 no page errors anywhere in this run', errors.length === 0, errors.join(' | '));
await close();
process.exit(report() ? 1 : 0);
