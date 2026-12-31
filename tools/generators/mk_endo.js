/* Build the Endocrine & Reproductive Brody block (SYST 9600, Term 3, Jan 4 – Jan 25, 2027).
 *
 * Same discipline as the other block builders: the week/lecture data is transcribed from the
 * printed course calendar (M2 2026-2027 Term 3, supplied 2026-11-08), the video mapping is
 * assigned by hand, and the script then CHECKS the result against the live catalog: every
 * mapping key must hit a real video, every video in the block must be mapped, and every mapping
 * must still match something. It refuses to write if any of that has drifted.
 *
 * WHAT IS UNLIKE THE OTHER UNITS.
 *
 * 1. Two systems, Endocrinology and Reproductive, taught in that order: week 1 is all
 *    endocrine; week 2 opens with MEN and turns to the female tract and pregnancy; week 3 is
 *    genetics and development, breast, the male tract and the STIs.
 *
 * 2. Bootcamp and UWorld Videos, each behind its own switch, off to start (Dylan brought both
 *    back on 2026-12-05, the day this unit went live without them): Bootcamp by section
 *    (bcWeek), UWorld's 72 from mk_uwvid.js.
 *
 * 2b. The Sketchy preclinical courses (mk_sketchy.js, 2026-12-31), each behind its own switch, off
 *    to start: Sketchy Pathophysiology, Physiology and Anatomy by title within the two systems,
 *    and Sketchy Biochemistry by include for the cytogenetics and collagen lectures.
 *
 * 3. Lectures outside the two systems are served by targeted includes, each answering to a
 *    named lecture: cytogenetics (B&B Genetics, scheduled by no earlier unit), the STIs (Sketchy
 *    Micro's organisms, with their B&B pairs from lib/micro_pairs.js), CF for "Congenital
 *    Anomalies; ... CF", carcinoid for PATH 111, and calcium and bone for PATH 109 / PHARM 56 /
 *    CLINAPP 62. Those last few were taught in an earlier unit too; a student who watched them
 *    then has them checked off here.
 *
 * 4. Lectures with nothing in the catalog to match stay unmapped rather than forced: the two
 *    laboratory lectures, well woman exam, labor and delivery, neonatal disease and death, and
 *    pediatric neoplasms (neuroblastoma is in the adrenal videos; the brain and renal tumors were
 *    taught in Neuro and Heme/Renal).
 *
 * 5. Three teaching weeks after the winter break, the third starting on the MLK holiday.
 *    Quizzes: Extended Quiz 12 (Fri Jan 8), 13 (Fri Jan 15); Exam 6 on Mon Jan 25. Week 3 has
 *    no quiz of its own and is due at the exam.
 *
 *   node tools/generators/mk_endo.js
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { microPairs } from './lib/micro_pairs.js';

const REPO = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const APP = path.join(REPO, 'index.html');
const cat = JSON.parse(fs.readFileSync(path.join(REPO, 'catalog.json'), 'utf8'));
const K = v => v.res + '|' + v.sys + '|' + (v.cat || '') + '|' + v.name;

const SYS = ["Endocrinology", "Reproductive"];
/* Bootcamp and UWorld Videos are carried again (Dylan, 2026-12-05), each behind its own switch,
   off to start. Bootcamp is placed by section (bcWeek, below); UWorld Videos by mk_uwvid.js from
   data/uworld-videos-map.txt, so they are left out of the checks here. */
const NO_RES = [];

/* ---- weeks, straight off the printed calendar (Term 3, SYST 9600) ----
   Exams, quizzes, make-ups, the final OSCE, sim labs, feedback sessions, the distinction-track
   meeting and the OME Step 1 prep session are left out, as in the other units. In day order. */
const weeks = [
{n:1,start:"2027-01-04",label:"Pituitary, Thyroid, Adrenal, Calcium & Diabetes",lectures:[
 {disc:"Path · Endocrine",title:"Pituitary"},
 {disc:"Path · Endocrine",title:"Thyroid"},
 {disc:"Pharm · Endocrine",title:"Anterior/Posterior Pituitary"},
 {disc:"Pharm · Endocrine",title:"Thyroid/Anti-thyroid Drugs"},
 {disc:"Clin App · Endocrine",title:"Introduction to Pituitary"},
 {disc:"Clin App · Endocrine",title:"Thyroid"},
 {disc:"Path · Endocrine",title:"Adrenal"},
 {disc:"Pharm · Endocrine",title:"Adrenocorticoids"},
 {disc:"Clin App · Endocrine",title:"Adrenal"},
 {disc:"Path · Endocrine",title:"Parathyroid & Calcium Metabolism"},
 {disc:"Pharm · Endocrine",title:"Parathyroid and Calcium"},
 {disc:"Clin App · Endocrine",title:"Calcium and Bone"},
 {disc:"Path · Endocrine",title:"Endocrine Pancreas – Non-neoplastic"},
 {disc:"Pharm · Endocrine",title:"Diabetes (1 of 2)"},
 {disc:"Pharm · Endocrine",title:"Diabetes (2 of 2)"},
 {disc:"Clin App · Endocrine",title:"Diabetes"},
 {disc:"Clin App · Endocrine",title:"Diabetes Cases"},
 {disc:"Path · Endocrine",title:"Pancreas – Neoplastic; Carcinoid & Paraganglion Tumors"},
 {disc:"Path · Endocrine",title:"Laboratory"},
]},
{n:2,start:"2027-01-11",label:"MEN, Female Reproductive & Pregnancy",lectures:[
 {disc:"Path · Endocrine",title:"MEN / Syndromes"},
 {disc:"Path · Reproductive",title:"Vulva/Vagina"},
 {disc:"Clin App · Endocrine",title:"CBL Cases 10"},
 {disc:"Path · Reproductive",title:"Cervix/Uterus"},
 {disc:"Path · Reproductive",title:"Tubes/Ovary (1 of 2)"},
 {disc:"Path · Reproductive",title:"Tubes/Ovary (2 of 2)"},
 {disc:"Clin App · Reproductive",title:"Reproductive Endocrinology"},
 {disc:"Path · Reproductive",title:"Pregnancy: Placenta"},
 {disc:"Path · Reproductive",title:"Pregnancy: Maternal-Fetal (1 of 2)"},
 {disc:"Clin App · Reproductive",title:"Well Woman Exam"},
 {disc:"Clin App · Reproductive",title:"Menstrual Cycle/Abnormal Bleeding"},
 {disc:"Pharm · Endocrine",title:"Clinical Correlation Cases: Drugs in Pregnancy; Estrogens"},
 {disc:"Path · Reproductive",title:"Pregnancy: Maternal-Fetal (2 of 2)"},
 {disc:"Clin App · Reproductive",title:"Medical Complications of Pregnancy"},
 {disc:"Clin App · Reproductive",title:"Labor and Delivery"},
 {disc:"Pharm · Reproductive",title:"Estrogens"},
 {disc:"Path · Reproductive",title:"Neonatal Disease and Death"},
 {disc:"Path · Reproductive",title:"Congenital Anomalies; Teratogenesis; Marfan, EDS; CF"},
 {disc:"Clin App · Reproductive",title:"CBL Cases 11"},
]},
{n:3,start:"2027-01-18",label:"Genetics, Breast, Male Reproductive & STIs",lectures:[
 {disc:"Pharm · Reproductive",title:"Teratology"},
 {disc:"Path · Reproductive",title:"Cytogenetics; Down, Klinefelter, etc."},
 {disc:"Path · Reproductive",title:"Malformations by Organ System"},
 {disc:"Path · Reproductive",title:"Pediatric Neoplasms"},
 {disc:"Pharm · Endocrine",title:"Androgens"},
 {disc:"Path · Reproductive",title:"Breast"},
 {disc:"Path · Reproductive",title:"Breast: Neoplastic"},
 {disc:"Path · Reproductive",title:"Penis, Scrotum, Testis"},
 {disc:"Path · Reproductive",title:"Prostate / Lymph Node Metastases"},
 {disc:"Path · Reproductive",title:"Sexually Transmitted Infections (1 of 2)"},
 {disc:"Path · Reproductive",title:"Sexually Transmitted Infections (2 of 2)"},
 {disc:"Path · Reproductive",title:"Laboratory"},
]},
];

/* ---- Boards & Beyond, by title within the two systems ---- */
const bnb = {
  // Endocrinology · week 1: pituitary, thyroid, adrenal, parathyroid, pancreas (PATH 106-112,
  // PHARM 53-58, CLINAPP 59-64). Signaling pathways open the unit.
  "Pituitary Anatomy & Physiology":1, "Pituitary Pathology":1, "Signaling Pathways":1,
  "Thyroid Anatomy & Physiology":1, "Thyroid Hormone Synthesis & Labs":1, "Hyperthyroidism":1,
  "Hypothyroidism and Thyroiditis":1, "Thyroid Cancer":1,
  "Adrenal Glands":1, "Cushing's Syndrome":1, "Adrenal Insufficiency":1, "Hyperaldosteronism":1,
  "Adrenal Tumors":1, "Congenital Adrenal Hyperplasia":1,
  "Parathyroid Glands":1, "Parathyroid Pathology":1,
  "Insulin":1, "Glucagon & Hypoglycemia":1, "Type I Diabetes":1, "Type II Diabetes":1,
  "Insulin Medications":1, "Treatment of Diabetes":1,
  // PATH 113 · MEN / Syndromes (Mon of week 2)
  "MEN Syndromes":2,
  // Endocrinology's reproductive section · CLINAPP 66 Reproductive Endocrinology, CLINAPP 68
  // Menstrual Cycle/Abnormal Bleeding, PHARM 59-60 estrogens (week 2); the male hormones with
  // PHARM 62 Androgens and the testis (week 3)
  "Reproductive Hormones":2, "Female Reproductive Hormones":2, "Menstrual Cycle":2,
  "Primary Amenorrhea":2, "Secondary Amenorrhea":2, "Contraceptives":2,
  "Male Reproductive Hormones":3,

  // Reproductive · the female tract, PATH 114-117 (week 2)
  "Vaginal Cancer":2, "Cervical Cancer":2, "Endometrial Disorders":2, "Endometriosis":2,
  "Endometrial Cancer":2,
  "Ovarian Cysts":2, "Ovarian Epithelial Tumors":2, "Ovarian Stromal Tumors":2, "Ovarian Germ Cell Tumors":2,
  // pregnancy, PATH 118-121 and CLINAPP 69 (week 2)
  "Spermatogenesis and Oogenesis":2, "Placenta":2, "Twins":2, "Pregnancy":2,
  "Maternal-Fetal Disorders":2, "Hypertension in Pregnancy":2, "Placental Complications":2,
  "Gestational Tumors":2, "TORCH Infections":2,
  // PATH 122 · Congenital Anomalies; Teratogenesis (week 2), the first lecture on them;
  // PHARM 61 Teratology follows in week 3
  "Embryonic Genes":2, "Embryogenesis":2, "Germ Layers":2, "Errors in Morphogenesis":2,
  "Teratogens I":2, "Teratogens II":2,
  // PATH 124 · Malformations by Organ System; PATH 123 Cytogenetics (Klinefelter, Turner) (week 3)
  "Pharyngeal Arches":3, "Pharyngeal Pouches and Clefts":3, "Cleft Lip and Palate":3,
  "Genital Embryology":3, "Disorders of Sexual Development":3, "Hypogonadism":3,
  // PATH 126-129 · breast, penis, scrotum, testis, prostate (week 3)
  "Breast Tissue":3, "Breast Disorders":3, "Breast Carcinoma":3,
  "Penile Disorders":3, "Scrotal Disorders":3, "Testicular Cancer":3, "Prostate":3,
};

/* ---- Pathoma, by chapter title ---- */
const pathoma = {
  // 15 · Endocrine (week 1)
  "15.1 Anterior Pituitary Gland":1, "15.2 Posterior Pituitary Gland":1, "15.3 Thyroid Gland":1,
  "15.4 Hyperthyroidism":1, "15.5 Hypothyroidism":1, "15.6 Thyroiditis":1, "15.7 Thyroid Neoplasia":1,
  "15.8 Parathyroid Gland":1, "15.9 Endocrine Pancreas":1, "15.10 Adrenal Cortex":1, "15.11 Adrenal Medulla":1,
  // 13 · Female genital and gestational (week 2)
  "13.1 Vulva":2, "13.2 Vagina":2, "13.3 Cervix":2, "13.4 Endrometrium and Myometrium":2,
  "13.5 Ovary":2, "13.6 Ovarian Tumors":2, "13.7 Gestational Pathology":2,
  // 14 · Male genital; 16 · Breast (week 3)
  "14.1 Penis":3, "14.2 Testicle":3, "14.3 Testicular Tumors":3, "14.4 Prostate":3,
  "16.1 Introduction":3, "16.2 Inflammatory Conditions":3, "16.3 Benign Tumors and Fibrocystic Changes":3,
  "16.4 Breast Cancer":3,
};

/* ---- Sketchy Pharm, by title within the two systems ---- */
const skpharm = {
  // PHARM 53-58 (week 1)
  "Growth Hormone, Mecasermin, Octreotide, Pegvisomant":1, "ADH, DDAVP, ADH Receptor Antagonists":1,
  "Propylthiouracil, Methimazole, Levothyroxine":1, "Glucocorticoids":1,
  "Bisphosphonates, Raloxifene, Denosumab, Calcitonin":1, "Teriparatide, Vitamin D, Cinacalcet, Sevelamer":1,
  "Insulin, Sulfonylureas, Meglitinides, GLP-1 Agonists, DPP-4 Inhibitors":1,
  "Metformin, Thiazolidinediones, Pramlintide, SGLT2 Inhibitors":1,
  // PHARM 59-60 · estrogens: SERMs, aromatase inhibitors and GnRH analogs (week 2)
  "SERMs & Aromatase Inhibitors":2, "LHRH Agonists/GnRH Analogs":2,
  // PHARM 62 · Androgens (week 3)
  "Non-Steroidal Antiandrogens (NSAAs)":3,
};

/* ---- Sketchy Pathophysiology, by title within the two systems ---- */
const skpath = {
  // PATH 106-112, CLINAPP 59-64: pituitary, thyroid, adrenal, parathyroid, pancreas (week 1)
  "Hypothalamic & Pituitary Dysfunction: Etiologies":1, "Hypothalamic & Pituitary Dysfunction: Clinical Manifestations":1,
  "Hyperpituitarism":1, "Diabetes Insipidus & SIADH":1,
  "Hypothyroidism Overview & Hashimoto's Thyroiditis":1, "Hypothyroidism: Other Causes":1,
  "Hyperthyroidism Overview & Graves' Disease":1, "Thyroid Nodules & Cancer":1,
  "Adrenal Insufficiency":1, "Congenital Adrenal Hyperplasia (CAH)":1,
  "Adrenocortical Hyperfunction: Hyperaldosteronism & Hypercortisolism":1, "Cushing's Syndrome":1,
  "Pheochromocytoma & Neuroblastoma":1,                       // with the adrenal medulla (Pathoma 15.11)
  "Parathyroid Gland Disorders":1,
  "Diabetes Mellitus: Pathogenesis & Acute Clinical Manifestations":1,
  "Diabetic Ketoacidosis (DKA) & Hyperosmolar Hyperglycemic State (HHS)":1, "Diabetes Mellitus: Chronic Complications":1,
  // PATH 113 · MEN / Syndromes (Mon of week 2)
  "Multiple Endocrine Neoplasia (MEN)":2,
  // the female tract, PATH 114-117, CLINAPP 66 and 68 (week 2)
  "Vulvar & Vaginal Lesions":2, "Cervical Neoplasia":2, "Abnormal Uterine Bleeding (AUB) & Endometriosis":2,
  "Reproductive Hormones Overview & Polycystic Ovary Syndrome (PCOS)":2, "Amenorrhea":2,
  "Ovarian Cysts & Epithelial Ovarian Cancer":2, "Ovarian Tumors (Germ Cell & Stromal)":2,
  // pregnancy, PATH 118-121 and CLINAPP 69 (week 2)
  "Hydatidiform Mole & Choriocarcinoma":2, "Gestational Disorders":2, "Polyhydramnios & Oligohydramnios":2,
  // PATH 126-129 · breast, penis, scrotum, testis, prostate (week 3)
  "Benign Breast Disorders":3, "Breast Cancer":3,
  "Testicular Disorders & Cancer":3, "Benign Prostatic Hyperplasia (BPH) & Prostate Cancer":3, "Bladder Cancer & Penile Disorders":3,
};

/* ---- Sketchy Physiology, by title within the two systems ---- */
const skphys = {
  // the hormones of week 1's glands
  "Anatomic Relationships of Hypothalamic-Pituitary Axis":1, "Anterior Lobe of the Pituitary":1, "Posterior Lobe of the Pituitary":1,
  "Regulation & Actions of Thyroid Hormones":1, "Pathophysiology of Thyroid Hormones":1,
  "Parathyroid Hormone (PTH)":1, "Vitamin D & Calcitonin":1, "Insulin":1,
  // with B&B's Spermatogenesis and Oogenesis and Menstrual Cycle (week 2)
  "Spermatogenesis":2, "Oogenesis":2, "Menstrual Cycle":2,
};

/* ---- Sketchy Anatomy, by title within the two systems ---- */
const skanat = {
  "Branches of Internal & External Iliac Arteries":2,          // with Bootcamp's pelvic cavity (week 2)
  "Breast & Axilla":3,                                          // PATH 126 · Breast (week 3)
  "Inguinal Canal":3,                                           // with the scrotum, testis and spermatic cord (week 3)
};

/* ---- Bootcamp, by section: each with the lectures on the same organ ---- */
const bcWeek = {
  "Endocrinology|Fundamental Principles of Endocrinology":1,
  "Endocrinology|Hypothalamus":1,
  "Endocrinology|Anterior and Posterior Pituitary":1,
  "Endocrinology|Thyroid":1,
  "Endocrinology|Parathyroids":1,
  "Endocrinology|Adrenal Glands":1,
  "Endocrinology|Pancreas":1,
  "Endocrinology|Histology — Endocrine System":1,
  "Reproductive|Fetal Development":2,
  "Reproductive|Pregnancy and Menstruation":2,
  "Reproductive|Pathologies of Pregnancy":2,
  "Reproductive|Female Pathology":2,
  "Reproductive|Pharmacology":2,
  "Reproductive|Anatomy — Perineum & External Genitalia":2,
  "Reproductive|Anatomy — Pelvic Cavity":2,
  "Reproductive|Histology — Female Reproductive System":2,
  "Reproductive|Male Pathology":3,
  "Reproductive|Anatomy — Posterior Abdominal Wall, Inguinal Region, Scrotum, Testis, & Spermatic Cord":3,
  "Reproductive|Histology — Male Reproductive System":3,
};

/* ---- videos pulled in from OUTSIDE the two systems ----
   Each one answers to a named lecture. */
const include = {
  // PATH 109 · Parathyroid & Calcium Metabolism; PHARM 56; CLINAPP 62 · Calcium and Bone (week 1)
  "bnb|Renal|Electrolytes|Calcium, Phosphate and Magnesium":1,
  "bnb|Musculoskeletal|Pathology|Osteoporosis":1,
  "bnb|Musculoskeletal|Pathology|Osteoporosis Drugs":1,
  "skpath|Renal|Volume, Electrolyte, Acid-Base Disorders|Calcium Disorders":1,
  "skpath|Musculoskeletal|Bone|Osteoporosis & Paget Disease of Bone":1,
  "skpath|Musculoskeletal|Bone|Osteomalacia & Rickets":1,
  // PATH 111 · Pancreas – Neoplastic; Carcinoid & Paraganglion Tumors (week 1)
  "bnb|Gastroenterology|Clinical Gastroenterology|Carcinoid Tumors":1,
  "skpath|Gastroenterology|Small Bowel Disorders|Carcinoid Tumor & Small Bowel Neoplasms":1,
  "skpath|Gastroenterology|Pancreatic Disease|Pancreatic Cancer & Islet Cell Tumors":1,   // the islet cell tumors

  // PATH 122 · Congenital Anomalies; Teratogenesis; Marfan, EDS; CF (week 2)
  "bnb|Pulmonary|Other Pulmonary Topics|Cystic Fibrosis":2,
  "skbiochem|Cell Biology|Parts of the Cell|Collagen: Overview & Synthesis":2,   // Ehlers-Danlos

  // PATH 123 · Cytogenetics; Down, Klinefelter, etc. (week 3). No earlier unit has these.
  "bnb|Genetics|Genetic Concepts|Meiosis":3,
  "bnb|Genetics|Genetic Concepts|Imprinting":3,
  "bnb|Genetics|Genetic Disorders|Down Syndrome":3,
  "bnb|Genetics|Genetic Disorders|Trisomies":3,
  "bnb|Genetics|Genetic Disorders|Deletion Syndromes":3,
  "bnb|Genetics|Genetic Disorders|Turner and Klinefelter Syndromes":3,
  "skbiochem|Cell Biology|Cell Cycle & Division|Meiosis":3,
  "skbiochem|Cell Biology|Cell Cycle & Division|Nondisjunction":3,
  "skbiochem|Genetics|Trisomy Diseases|Down's Syndrome":3,
  "skbiochem|Genetics|Trisomy Diseases|Edwards & Patau Syndromes":3,
  "skbiochem|Genetics|Disorders of Imprinting & Microdeletion|Disorders of Imprinting (Prader-Willi & Angelman Syndromes)":3,

  // PATH 130-131 · Sexually Transmitted Infections (week 3). No earlier unit has these organisms.
  "skmicro|Infectious Disease|Gram-Negative Cocci|Neisseria Overview":3,
  "skmicro|Infectious Disease|Gram-Negative Cocci|Neisseria gonorrhoeae":3,
  "skmicro|Infectious Disease|Spirochetes|Treponema pallidum":3,
  "skmicro|Infectious Disease|Gram-Indeterminate Bacteria|Chlamydia trachomatis, Chlamydophila pneumoniae, Chlamydophila psittaci":3,
  "skmicro|Infectious Disease|Gram-Indeterminate Bacteria|Gardnerella vaginalis":3,
  "skmicro|Infectious Disease|DNA Viruses|Herpes Simplex Virus Types 1 & 2 (Herpesviridae)":3,
  "skmicro|Infectious Disease|DNA Viruses|Human Papillomavirus (Papillomaviridae)":3,
  "skmicro|Infectious Disease|Protozoa: Other Tissue|Trichomonas vaginalis":3,
};

const exclude = [];

/* ================= build + validate ================= */
const inBlock = cat.videos.filter(v => SYS.includes(v.sys) && !NO_RES.includes(v.res) && v.res !== 'uwlib' && v.res !== 'uwvid');
const maps = { bnb, pathoma, skpharm, skpath, skphys, skanat };
const videoWeek = {};
const used = { bnb:new Set(), pathoma:new Set(), skpharm:new Set(), skpath:new Set(), skphys:new Set(), skanat:new Set() };
const missed = [];

const usedBc = new Set();
inBlock.forEach(v => {
  if (v.res === 'bootcamp') { const c = v.sys + '|' + (v.cat || ''); if (bcWeek[c] != null) usedBc.add(c); else missed.push(K(v)); return; }
  const m = maps[v.res];
  if (m && m[v.name] != null) { videoWeek[K(v)] = m[v.name]; used[v.res].add(v.name); }
  else missed.push(K(v));
});
Object.keys(include).forEach(k => {
  if (!cat.videos.some(v => K(v) === k)) { console.error('include key is not in the catalog: ' + k); process.exit(1); }
  videoWeek[k] = include[k];
});
/* B&B microbiology paired with the Sketchy Micro videos scheduled above */
const pairs = microPairs(cat.videos, videoWeek);
if (pairs.problems.length) { console.error('MICRO PAIRING:', pairs.problems); process.exit(1); }
Object.entries(pairs.add).forEach(([k, w]) => { include[k] = w; videoWeek[k] = w; });

const stale = Object.entries(maps).flatMap(([r, m]) => Object.keys(m).filter(n => !used[r].has(n)).map(n => r + ': ' + n))
  .concat(Object.keys(bcWeek).filter(c => !usedBc.has(c)).map(c => 'bootcamp section: ' + c));
if (missed.length) {
  console.error('VIDEOS WITH NO WEEK (' + missed.length + '):');
  missed.slice(0, 25).forEach(m => console.error('  ' + m));
  process.exit(1);
}
if (stale.length) { console.error('MAPPINGS THAT MATCH NOTHING:', stale); process.exit(1); }
const weekNums = new Set(weeks.map(w => w.n));
const bad = Object.entries(videoWeek).concat(Object.entries(bcWeek)).filter(([, w]) => !weekNums.has(w));
if (bad.length) { console.error('MAPPINGS POINTING AT A WEEK THAT DOES NOT EXIST:', bad); process.exit(1); }

const blk = { id:"endo-repro", name:"Endocrine & Reproductive", systems:SYS, weeks,
  shelf:"2027-01-25", checkpoints:["2027-01-08","2027-01-15"],
  videoWeek, exclude, include:Object.keys(include), bcWeek };

/* ---- splice into index.html, and register the block ---- */
let app = fs.readFileSync(APP, 'utf8');
const anchor = '\nconst BRODY_BLOCKS=';
const i = app.indexOf(anchor);
if (i < 0) { console.error('could not find BRODY_BLOCKS in index.html'); process.exit(1); }
const payload = 'const BRODY_ENDO=' + JSON.stringify(blk) + ';';
const existing = app.indexOf('\nconst BRODY_ENDO=');
if (existing >= 0) {                       // re-run: replace the old one in place
  const end = app.indexOf(';\n', existing) + 1;
  app = app.slice(0, existing + 1) + payload + app.slice(end);
} else {
  app = app.slice(0, i + 1) + payload + '\n' + app.slice(i + 1);
}
app = app.replace(/const BRODY_BLOCKS=\[[^\]]*\];/,
  'const BRODY_BLOCKS=[BRODY_HEME_RENAL,BRODY_CARDIOPULM,BRODY_NEURO,BRODY_MSK,BRODY_GI,BRODY_ENDO];');
fs.writeFileSync(APP, app);

/* ---- report ---- */
const all = inBlock.concat(Object.keys(include).map(k => cat.videos.find(v => K(v) === k)));
const tally = {};
all.forEach(v => { const w = v.res === 'bootcamp' ? bcWeek[v.sys + '|' + (v.cat || '')] : videoWeek[K(v)]; (tally[w] = tally[w] || { n:0, m:0 }); tally[w].n++; tally[w].m += v.min; });
console.log('Endocrine & Reproductive — spliced into index.html and registered\n');
weeks.forEach(w => {
  const t = tally[w.n] || { n:0, m:0 };
  console.log('  week ' + w.n + '  ' + w.start + '   ' + String(t.n).padStart(3) + ' videos  '
    + (Math.round(t.m / 6) / 10).toFixed(1).padStart(5) + ' h   ' + String(w.lectures.length).padStart(2) + ' lectures   ' + w.label);
});
console.log('  ' + ' '.repeat(16) + String(all.length).padStart(3) + ' videos  '
  + (Math.round(all.reduce((a, v) => a + v.min, 0) / 6) / 10).toFixed(1).padStart(5) + ' h   '
  + weeks.reduce((a, w) => a + w.lectures.length, 0) + ' lectures   TOTAL');
const byRes = {};
all.forEach(v => { byRes[v.res] = byRes[v.res] || { n:0, m:0 }; byRes[v.res].n++; byRes[v.res].m += v.min; });
console.log('\n  by resource:');
Object.keys(byRes).sort().forEach(r => console.log('    ' + r.padEnd(10) + String(byRes[r].n).padStart(4)
  + (byRes[r].m / 60).toFixed(1).padStart(8) + ' h'));
console.log('\n  ' + Object.keys(include).length + ' videos pulled in from outside the two systems for named lectures');
console.log('  Bootcamp by section: ' + Object.keys(bcWeek).length + ' sections; UWorld Videos: placed by mk_uwvid.js (run it next, then mk_editions.js)');
console.log('  B&B microbiology paired with Sketchy Micro: ' + Object.entries(pairs.add).map(([k, w]) => k.split('|').pop() + ' (wk ' + w + ')').join(', ')
  + (pairs.kept.length ? '; already placed by a lecture: ' + pairs.kept.map(k => k.split('|').pop()).join(', ') : ''));
if (pairs.unpaired.length) console.log('  Sketchy Micro with no B&B home yet: ' + pairs.unpaired.join(', '));
console.log('  checks: every video mapped, every mapping resolves, no mapping points at a missing week');
