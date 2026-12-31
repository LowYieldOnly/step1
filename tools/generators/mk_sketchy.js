/* The Sketchy preclinical library: five more courses, and Pharm's foundations.
 *
 * PROVENANCE. data/sketchy-preclinical.json is the list Dylan supplied on 2026-12-31: Sketchy's
 * whole preclinical library, 667 videos across 8 courses. Three of those courses are already in
 * the catalog, and this script CHECKS them against it rather than re-adding them:
 *   Microbiology  → skmicro   (118, every title, section and runtime matches)
 *   Immunology    → skimmuno  (23, all match)
 *   Pharmacology  → skpharm   (117 match; the 12 "Pharmacology Foundations" videos are new and
 *                              are added here. Two titles differ only in a capital letter,
 *                              "5-fluorouracil" and "6-mercaptopurine": the catalog keeps its
 *                              spelling, so nobody's ticks move.)
 * The other five are new resources, each with its own switch, off to start:
 *   Pathophysiology → skpath · Biochemistry → skbiochem · Physiology → skphys
 *   Anatomy → skanat · Biostatistics & Epidemiology → skbiostat
 *
 * SYSTEM. The catalog files every video under ONE of the app's systems, and the system decides
 * which Brody unit takes it (a unit takes the whole of its systems) and where it falls in a plan
 * built by system. Sketchy files by its own units, so SYSTEM_OF below is the rule, most specific
 * first: title, then unit · chapter, then unit, then course. A video the rule can't place stops
 * the script. Where a call is debatable it follows how B&B, Pathoma or Bootcamp file the same
 * topic, so a video lands in the unit that teaches it (vasculitides with Cardiology, as Pathoma;
 * lysosomal storage with Biochemistry, as B&B; the pharynx with GI, as Bootcamp).
 *
 * UNITS. Endocrine & Reproductive maps its share of the new courses week by week (mk_endo.js).
 * The five earlier units had their exams before these courses arrived, so they don't carry them:
 * PAST_UNITS gets them in noRes, spliced into the shipped blocks here, and no switch for them is
 * offered on those units. A plan built by system, your own order, or a Dedicated plan can use
 * them anywhere.
 *
 * EDITIONS. Adding Pharm's foundations changes an existing resource's list, so this is catalog
 * edition 2026.3 (mk_editions.js, with data/catalog-2026.2.json frozen). A plan keeps the list it
 * was made with; the five new courses are in every edition, behind their own switch.
 *
 * Run order: mk_sketchy.js → mk_endo.js → mk_uwvid.js → mk_editions.js → mk_content_tags.js
 *
 *   node tools/generators/mk_sketchy.js
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const REPO = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const CAT = path.join(REPO, 'catalog.json');
const APP = path.join(REPO, 'index.html');
const LIST = JSON.parse(fs.readFileSync(path.join(REPO, 'tools/generators/data/sketchy-preclinical.json'), 'utf8')).videos;

const CHECKED = { 'Microbiology': 'skmicro', 'Immunology': 'skimmuno', 'Pharmacology': 'skpharm' };
const NEW = { 'Pathophysiology': 'skpath', 'Biochemistry': 'skbiochem', 'Anatomy': 'skanat', 'Physiology': 'skphys', 'Biostatistics & Epidemiology': 'skbiostat' };
export const NEW_RES = Object.values(NEW);
const PHARM_NEW_UNIT = 'Pharmacology Foundations';
const CASE_ONLY = new Set(['Methotrexate, Leucovorin, 5-fluorouracil, Hydroxyurea', 'Azathioprine, 6-mercaptopurine, Mycophenolate Mofetil']);
const PAST_UNITS = ['heme-renal', 'cardiopulm', 'neuro-sensory', 'msk-skin', 'gi-multisystem'];

/* ---- course · unit · chapter → system ---- */
const BY_TITLE = {
  // Biochemistry's DNA chapter is cell biology, except nucleotide metabolism (B&B files purines in Biochemistry)
  'Biochemistry|Purine (De Novo) & Pyrimidine Synthesis': 'Biochemistry',
  'Biochemistry|Purine Salvage Pathway': 'Biochemistry',
  'Biochemistry|Purine Salvage Deficiencies (Adenosine Deaminase Deficiency & Lesch-Nyhan Syndrome)': 'Biochemistry',
  'Physiology|Audition': 'Neurology',                              // the rest of Sensory Systems is the eye
  'Anatomy|Nasal Cavity & Paranasal Sinuses': 'Pulmonary',
  'Anatomy|Muscles of Mastication': 'Musculoskeletal',
  'Anatomy|Pharynx': 'Gastroenterology',                           // as Bootcamp's pharynx anatomy
  'Anatomy|Ear': 'Neurology',
  'Anatomy|Inguinal Canal': 'Reproductive',                        // as most of Bootcamp's inguinal anatomy
};
const BY_SECTION = {
  'Pathophysiology|Musculoskeletal & Derm|Bone': 'Musculoskeletal',
  'Pathophysiology|Musculoskeletal & Derm|Joint': 'Musculoskeletal',
  'Pathophysiology|Musculoskeletal & Derm|Muscle': 'Musculoskeletal',
  'Pathophysiology|Musculoskeletal & Derm|Dermatology': 'Dermatology',
  'Biochemistry|Cell Biology|Lysosomal Storage Diseases': 'Biochemistry',
  'Physiology|Cell Physiology|Diffusion Potential, Resting Membrane Potential, Action Potentials': 'Neurology',
  'Physiology|Cell Physiology|Neuromuscular & Synaptic Transmission': 'Neurology',
  'Physiology|Cell Physiology|Bone': 'Musculoskeletal',
  'Physiology|Cell Physiology|Skeletal Muscle': 'Musculoskeletal',
  'Physiology|Neurophysiology|Sensory Systems': 'Ophthalmology',
  'Anatomy|Head & Neck|Cranial Nerves': 'Neurology',
  'Anatomy|Head & Neck|Skull & Face': 'Neurology',
  'Anatomy|Head & Neck|Vasculature': 'Cardiology',
  'Anatomy|Head & Neck|Neck': 'Musculoskeletal',
  'Anatomy|Head & Neck|Larynx': 'Pulmonary',
  'Anatomy|Thorax|Chest Wall': 'Reproductive',                    // breast and axilla, taught with the breast
  'Anatomy|Thorax|Heart': 'Cardiology',
  'Anatomy|Thorax|Vasculature': 'Cardiology',
  'Anatomy|Thorax|Lungs': 'Pulmonary',
};
const BY_UNIT = {
  'Pathophysiology|Cardiac': 'Cardiology', 'Pathophysiology|Vascular': 'Cardiology',
  'Pathophysiology|Pulmonary': 'Pulmonary', 'Pathophysiology|Renal': 'Renal',
  'Pathophysiology|GI': 'Gastroenterology', 'Pathophysiology|Hepatobiliary': 'Gastroenterology',
  'Pathophysiology|Endocrine': 'Endocrinology', 'Pathophysiology|Reproductive & GU': 'Reproductive',
  'Pathophysiology|Blood & Coagulation': 'Hematology', 'Pathophysiology|Myeloid & Lymphoid': 'Hematology',
  'Pathophysiology|Immunology': 'Immunology', 'Pathophysiology|Neuro': 'Neurology',
  'Biochemistry|Metabolism': 'Biochemistry', 'Biochemistry|Vitamins & Minerals': 'Biochemistry',
  'Biochemistry|Clinical Genetics': 'Genetics', 'Biochemistry|Cell Biology': 'Cell Biology',
  'Biochemistry|Molecular Biology': 'Cell Biology',
  'Physiology|Autonomic Nervous System': 'Neurology', 'Physiology|Cardiovascular Physiology': 'Cardiology',
  'Physiology|Endocrine Physiology': 'Endocrinology', 'Physiology|Reproductive Physiology': 'Reproductive',
  'Physiology|Renal Physiology': 'Renal', 'Physiology|Respiratory Physiology': 'Pulmonary',
  'Physiology|Gastrointestinal Physiology': 'Gastroenterology', 'Physiology|Neurophysiology': 'Neurology',
  'Physiology|Hematology': 'Hematology',
  'Anatomy|Back': 'Musculoskeletal', 'Anatomy|Upper Extremity': 'Musculoskeletal',
  'Anatomy|Lower Extremity': 'Musculoskeletal', 'Anatomy|Abdomen': 'Gastroenterology',
  'Anatomy|Pelvis': 'Reproductive',
  'Pharmacology|Pharmacology Foundations': 'Basic Pharmacology',
};
const BY_COURSE = { 'Biostatistics & Epidemiology': 'Biostats/Epi' };
const systemOf = r => BY_TITLE[r.course + '|' + r.name] || BY_SECTION[r.course + '|' + r.unit + '|' + r.cat]
  || BY_UNIT[r.course + '|' + r.unit] || BY_COURSE[r.course] || null;

/* ================= build + validate ================= */
const cat = JSON.parse(fs.readFileSync(CAT, 'utf8'));
const before = JSON.stringify(cat);
const app0 = fs.readFileSync(APP, 'utf8');
const SYS = JSON.parse(app0.match(/\nconst SYS=(\[.*?\]);/)[1]);
const problems = [];

// 1. the three courses already here: every video must match the catalog (title, section, runtime)
Object.entries(CHECKED).forEach(([course, res]) => {
  const mine = cat.videos.filter(v => v.res === res);
  const theirs = LIST.filter(r => r.course === course && !(res === 'skpharm' && r.unit === PHARM_NEW_UNIT));
  const byName = new Map(mine.map(v => [v.name.toLowerCase(), v]));
  theirs.forEach(r => { const v = byName.get(r.name.toLowerCase());
    if (!v) { problems.push(course + ': not in the catalog: ' + r.name); return; }
    if (v.name !== r.name && !CASE_ONLY.has(r.name)) problems.push(course + ': title differs: ' + v.name + ' / ' + r.name);
    if ((v.cat || '') !== r.cat) problems.push(course + ': section differs for ' + r.name + ': ' + v.cat + ' / ' + r.cat);
    if (v.min !== r.min) problems.push(course + ': runtime differs for ' + r.name + ': ' + v.min + ' / ' + r.min); });
  const extra = mine.length - theirs.length - (res === 'skpharm' ? LIST.filter(r => r.unit === PHARM_NEW_UNIT).length : 0);
  if (res !== 'skpharm' && mine.length !== theirs.length) problems.push(course + ': catalog has ' + mine.length + ', the list ' + theirs.length);
  if (res === 'skpharm' && extra !== 0 && extra !== -LIST.filter(r => r.unit === PHARM_NEW_UNIT).length) problems.push('Pharmacology: unexpected count ' + mine.length);
});

// 2. the rows to add: Pharm's foundations, then the five new courses, in Sketchy's order
const rowOf = (r, res) => { const sys = systemOf(r);
  if (!sys) problems.push('no system for ' + r.course + ' · ' + r.unit + ' · ' + r.cat + ' · ' + r.name);
  else if (!SYS.includes(sys)) problems.push('not an app system: ' + sys + ' (' + r.name + ')');
  return { res, sys, cat: r.cat, name: r.name, min: r.min }; };
const want = LIST.filter(r => r.course === 'Pharmacology' && r.unit === PHARM_NEW_UNIT).map(r => rowOf(r, 'skpharm'))
  .concat(LIST.filter(r => NEW[r.course]).map(r => rowOf(r, NEW[r.course])));
const K = v => v.res + '|' + v.sys + '|' + (v.cat || '') + '|' + v.name;
const ids = new Set(); want.forEach(v => { if (ids.has(K(v))) problems.push('the same video twice: ' + K(v)); ids.add(K(v)); });
// every rule must still be used, or it describes a list that has changed
const usedRules = new Set(); LIST.forEach(r => { [ 'T:' + r.course + '|' + r.name, 'S:' + r.course + '|' + r.unit + '|' + r.cat, 'U:' + r.course + '|' + r.unit, 'C:' + r.course ]
  .forEach(k => usedRules.add(k)); });
Object.keys(BY_TITLE).forEach(k => { if (!usedRules.has('T:' + k)) problems.push('title rule matches nothing: ' + k); });
Object.keys(BY_SECTION).forEach(k => { if (!usedRules.has('S:' + k)) problems.push('section rule matches nothing: ' + k); });
Object.keys(BY_UNIT).forEach(k => { if (!usedRules.has('U:' + k)) problems.push('unit rule matches nothing: ' + k); });
if (problems.length) { console.error('PROBLEMS:'); problems.forEach(p => console.error('  ' + p)); process.exit(1); }

// 3. into the catalog, as one run in this order: where the rows already are, or else just before
//    the UWorld Videos, which mk_uwvid.js keeps last. (Appending at the very end would fight it: each
//    script would move the other's rows, and every edition view would point at the wrong rows.)
const isOurs = v => NEW_RES.includes(v.res) || (v.res === 'skpharm' && v.sys === 'Basic Pharmacology');
const kept = cat.videos.filter(v => !isOurs(v));
const old = cat.videos.filter(isOurs);
if (old.length && JSON.stringify(old) !== JSON.stringify(want)) {
  console.error('these rows are already in the catalog and differ from the list: a correction needs its own edition'); process.exit(1); }
const first = cat.videos.findIndex(isOurs);
let at = first >= 0 ? cat.videos.slice(0, first).filter(v => !isOurs(v)).length : kept.findIndex(v => v.res === 'uwvid');
if (at < 0) at = kept.length;
cat.videos = kept.slice(0, at).concat(want, kept.slice(at));

// 4. the earlier units don't carry the new courses
let app = app0;
const names = app.match(/const BRODY_BLOCKS=\[([^\]]*)\];/)[1].split(',').map(s => s.trim());
let spliced = 0;
names.forEach(n => {
  const m = app.match(new RegExp('\\nconst ' + n + '=(.*?);\\n'));
  const blk = JSON.parse(m[1]);
  if (!PAST_UNITS.includes(blk.id)) return;
  const noRes = [...new Set((blk.noRes || []).concat(NEW_RES))];
  if (JSON.stringify(noRes) === JSON.stringify(blk.noRes || [])) return;
  blk.noRes = noRes; spliced++;
  app = app.replace(m[0], '\nconst ' + n + '=' + JSON.stringify(blk) + ';\n');
});
const seen = names.map(n => JSON.parse(app.match(new RegExp('\\nconst ' + n + '=(.*?);\\n'))[1]).id);
PAST_UNITS.forEach(id => { if (!seen.includes(id)) { console.error('no unit ' + id + ' in BRODY_BLOCKS'); process.exit(1); } });

const changed = JSON.stringify(cat) !== before || app !== app0;
if (JSON.stringify(cat) !== before) fs.writeFileSync(CAT, JSON.stringify(cat));   // as mk_editions.js writes it
if (app !== app0) fs.writeFileSync(APP, app);

/* ---- report ---- */
const h = m => (m / 60).toFixed(1) + ' h';
console.log(changed ? 'written' : 'nothing to change');
console.log('  Pharmacology Foundations: ' + want.filter(v => v.res === 'skpharm').length + ' videos added to skpharm (Basic Pharmacology)');
Object.entries(NEW).forEach(([course, res]) => { const r = want.filter(v => v.res === res);
  const bySys = {}; r.forEach(v => { bySys[v.sys] = (bySys[v.sys] || 0) + 1; });
  console.log('  ' + res.padEnd(10) + String(r.length).padStart(4) + ' videos ' + h(r.reduce((a, v) => a + v.min, 0)).padStart(7) + '  ' + Object.entries(bySys).map(([s, n]) => s + ' ' + n).join(', ')); });
console.log('  noRes added to ' + spliced + ' earlier unit(s); catalog now ' + cat.videos.length + ' videos');
