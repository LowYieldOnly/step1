/* C84 · Fully custom plans, shown as the "Dedicated" plan type.
 *
 * A third plan type in the M2 Scheduler (Dylan, 2026-12-02), mainly for building your own
 * Step 1 schedule. What has to hold:
 *   - setup offers it beside the Brody calendar and the custom schedule, with its own steps;
 *   - the list takes a whole system, a section or a single video from any resource, in the
 *     student's order; a broader pick replaces the narrower ones it covers; nothing is listed
 *     twice; a single video can be left out and put back; search finds sections and videos;
 *   - "Watch them again" schedules everything as a fresh pass with its own checkmarks and
 *     never touches the checkmarks you already have; "Skip them" leaves out what was watched
 *     before the plan was made, but not what you watch after; switching back and forth in
 *     Plan keeps each pass's checkmarks;
 *   - NBME practice exams and review days on chosen dates hold no videos, rest days included;
 *     they show on the calendar and can be added and removed from any future day, with undo;
 *     on and after an exam day its score can be logged with the plan's practice exams (DSCOPE,
 *     shown in its Stats since Step 1 Dedicated folded into the plan, 2026-12-05);
 *   - the plan carries all of this through an edit, a fresh plan of another type drops it,
 *     and the other plan types and sync are unaffected;
 *   - What's new says so.
 */
import { openApp, checker } from '../harness.mjs';

const { page: p, errors, close } = await openApp();
const { chk, report } = checker('Fully custom plans (the Dedicated plan type)');
const J = o => JSON.stringify(o);

await p.evaluate(() => {
  window.J = o => JSON.stringify(o);
  window.__base = today => { AUTHED = true; todayISO = () => today;
    S.settings = { seenBrodyHelp: true, seenUpdate: LATEST_UPDATE };
    PRACTICE_KEYS.forEach(k => { S[k] = { total: null, blocks: {} }; });
    Object.assign(S, { vdone: {}, vdoneDate: {}, vdoneAt: {}, vundone: {}, vskip: {}, vshaky: {}, akdone: {}, notes: {}, streak: { days: {} }, assessments: {}, uwq: {}, uwt: {}, _resetAt: 0 }); };
  // a fresh setup of the M2 Scheduler, on Fully custom, at the content step
  window.__setup = (today) => { __base(today || '2026-12-02');
    S.cfgs = { step1: null, nbme: null }; S.cfg = null; S.active = null;
    startOnboard('nbme', true); _ob.step = 0; renderOnboard();
    document.querySelector('[data-oplan="custom"]').click();
    _ob.examLabel = 'Step 1'; _ob.examISO = '2027-02-26'; _ob.startISO = todayISO();
    _ob.step = obSteps(_ob).indexOf('content'); CP_Q = ''; CPOPEN = {}; renderOnboard(); };
  window.__btn = (sel, pred) => [...document.querySelectorAll(sel)].find(b => !pred || pred(b));
  window.__addBtn = pick => __btn('[data-cpadd]', b => { try { const q = JSON.parse(b.dataset.cpadd); return Object.keys(pick).every(k => q[k] === pick[k]) && Object.keys(q).length === Object.keys(pick).length; } catch (e) { return false; } });
  window.__vids = (r, s, c) => catVideos().filter(v => v.res === r && v.sys === s && (c == null || (v.cat || '') === c));
});

// ---------- 1. setup offers it ----------
const s1 = await p.evaluate(() => {
  __setup();
  _ob.step = 0; renderOnboard();
  const types = [...document.querySelectorAll('[data-oplan]')].map(b => b.dataset.oplan + (b.classList.contains('on') ? '*' : ''));
  const txt = document.querySelector('.obstep').innerText;
  const label = (document.querySelector('[data-oplan="custom"]') || {}).textContent;
  return { types, label, steps: obSteps(_ob), txt: /Dedicated\./.test(txt) && !/Fully custom/.test(txt) && /NBME practice exams and review days/.test(txt) && /Step 1/.test(txt) };
});
chk('C84-1 setup offers it, named Dedicated, beside the Brody calendar and the custom schedule',
  J(s1.types) === '["brody","exam","custom*"]' && s1.label === 'Dedicated' && s1.txt, J(s1.types) + ' ' + s1.label);
chk('C84-2 …with its own steps: your list, then exam and review days',
  J(s1.steps) === '["plan","name","dates","content","days","routine","practice","review"]', J(s1.steps));

// ---------- 2. the list ----------
const s2 = await p.evaluate(() => {
  __setup(); const out = {};
  out.gate0 = obStepValid(_ob, 'content');
  const sec = __vids('bnb', 'Renal', 'Diseases of the Nephron'), cardio = __vids('bnb', 'Cardiology');
  // a single video, then its section, then the whole system: each broader pick replaces the narrower
  document.querySelector('[data-cprtab="bnb"]').click();
  CPOPEN = { ['bnb\u0001Renal']: true, ['bnb\u0001Renal\u0001Diseases of the Nephron']: true }; renderOnboard();
  __addBtn({ r: 'bnb', s: 'Renal', c: 'Diseases of the Nephron', n: sec[1].name }).click();
  out.afterVid = J(_ob.picks);
  __addBtn({ r: 'bnb', s: 'Renal', c: 'Diseases of the Nephron' }).click();
  out.afterSec = J(_ob.picks);
  __addBtn({ r: 'bnb', s: 'Cardiology' }).click();
  out.order = _ob.picks.map(q => q.s);
  // already covered: no new pick
  out.have = cpAdd(_ob, { r: 'bnb', s: 'Cardiology', c: cardio[0].cat || '' });
  out.nPicks = _ob.picks.length;
  // the list holds each video once, in list order
  const ids = cpVideos(_ob).map(itemId);
  out.unique = new Set(ids).size === ids.length; out.n = ids.length; out.want = sec.length + cardio.length;
  out.firstSys = cpVideos(_ob)[0].sys;
  // a stored list whose picks overlap (made elsewhere, or by an older build) still schedules each video once
  const ov = cpVideos({ picks: [{ r: 'bnb', s: 'Renal' }, { r: 'bnb', s: 'Renal', c: 'Diseases of the Nephron' }] }).map(itemId);
  out.overlap = new Set(ov).size === ov.length && ov.length === __vids('bnb', 'Renal').length;
  // reorder: Cardiology first, and the plan follows
  __btn('[data-cpup="1"]').click();
  out.reordered = _ob.picks.map(q => q.s); out.firstAfter = cpBacklog(_ob)[0].sys;
  // leave a single video out, then put it back
  CPOPEN = { ['bnb\u0001Renal']: true, ['bnb\u0001Renal\u0001Diseases of the Nephron']: true }; renderOnboard();
  __btn('[data-cpout]', b => b.dataset.cpout === itemId(sec[0])).click();
  out.leftOut = cpBacklog(_ob).length; out.outShown = /1 left out by you/.test(document.querySelector('.card').innerText);
  __btn('[data-cpback]', b => b.dataset.cpback === itemId(sec[0])).click();
  out.back = cpBacklog(_ob).length;
  // search: sections and single videos, any resource
  const q = document.getElementById('cp_q'); q.value = 'nephritic'; q.dispatchEvent(new Event('input'));
  const res = document.getElementById('cp_res').innerText;
  out.search = /Nephritic Syndromes[\s\S]*section/.test(res) && /Pathoma/.test(res) && /Bootcamp/.test(res);
  const sbtn = __btn('#cp_res [data-cpadd]', b => { const x = JSON.parse(b.dataset.cpadd); return x.r === 'pathoma'; });
  sbtn.click(); out.searchAdded = _ob.picks.some(q => q.r === 'pathoma');
  // remove a pick
  const before = _ob.picks.length; __btn('[data-cprm="' + (_ob.picks.length - 1) + '"]').click(); out.removed = before - _ob.picks.length;
  out.gate1 = obStepValid(_ob, 'content');
  out.derived = { sys: _ob.systems, res: Object.keys(_ob.resources).filter(k => _ob.resources[k] && ['bnb', 'pathoma', 'skmicro', 'skpharm', 'skimmuno', 'bootcamp'].includes(k)) };
  return out;
});
chk('C84-3 an empty list can go on: videos are optional in a Dedicated plan (Dylan, 2026-12-04)', s2.gate0 === true, String(s2.gate0));
chk('C84-4 a single video, then its section, then a system: each broader pick takes the place of the narrower ones',
  /"n":/.test(s2.afterVid) && J(JSON.parse(s2.afterSec)) === J([{ r: 'bnb', s: 'Renal', c: 'Diseases of the Nephron' }]) && J(s2.order) === '["Renal","Cardiology"]', s2.afterSec + ' → ' + J(s2.order));
chk('C84-5 adding something already covered adds nothing, and the list holds each video once',
  s2.have === 'have' && s2.nPicks === 2 && s2.unique && s2.n === s2.want && s2.overlap, J({ have: s2.have, n: s2.n, want: s2.want, overlap: s2.overlap }));
chk('C84-6 the plan follows the list\'s order, and moving a pick moves its videos',
  s2.firstSys === 'Renal' && J(s2.reordered) === '["Cardiology","Renal"]' && s2.firstAfter === 'Cardiology', J({ before: s2.firstSys, after: s2.firstAfter }));
chk('C84-7 a single video can be left out and put back',
  s2.leftOut === s2.n - 1 && s2.outShown && s2.back === s2.n, J({ left: s2.leftOut, back: s2.back, of: s2.n }));
chk('C84-8 search finds sections and single videos in every resource, and adds from there',
  s2.search && s2.searchAdded && s2.removed === 1, J({ search: s2.search, added: s2.searchAdded, removed: s2.removed }));
chk('C84-9 the plan\'s systems and resources follow the list', s2.gate1 === true && J(s2.derived) === J({ sys: ['Cardiology', 'Renal'], res: ['bnb'] }), J(s2.derived));

// ---------- 3. watched videos ----------
const s3 = await p.evaluate(() => {
  const out = {};
  const cardio = __vids('bnb', 'Cardiology'), renal = __vids('bnb', 'Renal', 'Diseases of the Nephron');
  __setup('2026-12-02');
  cardio.forEach(v => markDone(itemId(v), '2026-09-01'));   // watched in an M2 unit
  renderOnboard();
  cpAdd(_ob, { r: 'bnb', s: 'Cardiology' }); cpAdd(_ob, { r: 'bnb', s: 'Renal', c: 'Diseases of the Nephron' }); renderOnboard();
  out.defaultRw = _ob.rewatch; out.rwN = cpBacklog(_ob).length;
  out.rwTxt = /47 of the 53 videos in your list are already checked off/.test(document.body.innerText);
  __btn('[data-cprw="0"]').click(); out.skipN = cpBacklog(_ob).length;
  __btn('[data-cprw="1"]').click();
  // build it, as a fresh pass
  _ob.step = obSteps(_ob).indexOf('review'); renderOnboard(); commitOnboard();
  const c = S.cfg; out.pass = c.pass; out.made = c.made;
  out.ids = SCHED.planItems.every(it => it.id === 'rw:' + c.pass + ':' + it.vid); out.done0 = SCHED.stats.doneItems;
  // tick one that was watched in M2 and one that wasn't, from the Study list
  const a = SCHED.planItems.find(it => it.sys === 'Cardiology'), b = SCHED.planItems.find(it => it.sys === 'Renal');
  toggleItems([a.id], todayISO()); toggleItems([b.id], todayISO());
  out.tick = { a: isDone(a.id), aM2: isDone(a.vid), b: isDone(b.id), bM2: isDone(b.vid), m2Cardio: cardio.every(v => isDone(itemId(v))) };
  // Plan: switch to Skip them, then back; each pass keeps its checkmarks
  VIEW = 'adjust'; ADJ_VIEW = 'edit'; render();
  __btn('[data-cprw="0"]').click();
  out.skipped = { n: SCHED.planItems.length, ids: SCHED.planItems.every(it => it.id === it.vid), pass: S.cfg.pass };
  __btn('[data-cprw="1"]').click();
  out.again = { n: SCHED.planItems.length, a: isDone(a.id), b: isDone(b.id), pass: S.cfg.pass };
  // Skip them: a video watched after the plan was made stays in it
  S.cfg.rewatch = false; reflow();
  const r2 = renal.find(v => itemId(v) !== b.vid); markDone(itemId(r2), '2026-12-03'); reflow();
  out.afterMade = SCHED.planItems.some(it => it.vid === itemId(r2)) && isDone(itemId(r2));
  return out;
});
chk('C84-10 "Watch them again" is the default and schedules what you\'ve watched, saying how much of it there is',
  s3.defaultRw === true && s3.rwN === 53 && s3.rwTxt, J({ rw: s3.defaultRw, n: s3.rwN }));
chk('C84-11 "Skip them" leaves out what was already checked off', s3.skipN === 6, 'skip mode schedules ' + s3.skipN);
chk('C84-12 a fresh pass has its own ids and starts with nothing done',
  !!s3.pass && s3.ids && s3.done0 === 0 && s3.made === '2026-12-02', J({ pass: s3.pass, ids: s3.ids, done: s3.done0 }));
chk('C84-13 ticking a fresh-pass video never touches your other checkmarks',
  s3.tick.a && s3.tick.aM2 && s3.tick.b && !s3.tick.bM2 && s3.tick.m2Cardio, J(s3.tick));
chk('C84-14 switching to "Skip them" and back in Plan keeps each pass\'s checkmarks',
  s3.skipped.ids && s3.skipped.n < s3.again.n && s3.again.a && s3.again.b && s3.again.pass === s3.pass && s3.skipped.pass === s3.pass, J({ skipped: s3.skipped, again: s3.again }));
chk('C84-15 with "Skip them", a video watched after the plan was made stays in it', s3.afterMade === true, '');

// ---------- 4. exam and review days ----------
const s4 = await p.evaluate(() => {
  const out = {};
  __setup('2026-12-02');
  cpAdd(_ob, { r: 'bnb', s: 'Cardiology' }); cpAdd(_ob, { r: 'bnb', s: 'Renal' });
  _ob.wkdayHrs = 1; _ob.wkendHrs = 1; _ob.reviewDays = 0;
  _ob.step = obSteps(_ob).indexOf('days'); renderOnboard();
  out.noneYet = (document.body.innerText.match(/None yet\./g) || []).length;   // exams, review days and rest days on a date (C88)
  // add through the date picker
  __btn('[data-cpevadd="nbme"]').click(); PICK_CB('2026-12-12'); renderOnboard();   // a Saturday
  __btn('[data-cpevadd="nbme"]').click(); PICK_CB('2026-12-20'); renderOnboard();   // a Sunday, a rest day
  __btn('[data-cpevadd="review"]').click(); PICK_CB('2026-12-09'); renderOnboard();
  out.forms = cpEventDates(_ob, 'nbme').map(iso => _ob.events[iso].form);
  const sel = document.querySelector('[data-cpform="2026-12-20"]'); sel.value = 'UWSA 1'; sel.dispatchEvent(new Event('change'));
  out.form2 = _ob.events['2026-12-20'].form;
  __btn('[data-cpevadd="review"]').click(); PICK_CB('2027-03-01'); out.afterExam = !!(_ob.events || {})['2027-03-01'];
  _ob.step = obSteps(_ob).indexOf('review'); renderOnboard();
  out.reviewRow = /2 practice exams, 1 review day/.test(document.querySelector('.wizreview').innerText) && /PLAN\s*Dedicated/i.test(document.querySelector('.wizreview').innerText);
  commitOnboard();
  const day = iso => SCHED.dayMap[iso];
  out.days = ['2026-12-12', '2026-12-20', '2026-12-09'].map(iso => { const d = day(iso); return { iso, n: d.items.length, nbme: d.nbme && d.nbme.form, review: d.review, rest: d.rest }; });
  out.contentHas = SCHED.contentDates.some(iso => cpEvent(S.cfg, iso));
  render();
  out.cell = (document.querySelector('[data-cal="2026-12-12"]') || {}).className; out.cellTxt = (document.querySelector('[data-cal="2026-12-12"] .ci') || {}).textContent;
  out.legend = /practice exam/.test((document.querySelector('.callegend') || {}).textContent || '');
  // on a future ordinary day: make it an exam day from the calendar, then undo
  const iso = SCHED.days.find(d => d.iso > '2026-12-02' && d.items.length && !d.nbme && !d.review).iso;
  CAL_SEL = iso; render();
  const n0 = day(iso).items.length;
  let undo = null; const tu = window.toastUndo; window.toastUndo = (m, f) => { undo = f; };
  __btn('[data-cpset="' + iso + '|nbme"]').click();
  out.fromCal = { n0, n: day(iso).items.length, ev: !!cpEvent(S.cfg, iso) };
  undo(); window.toastUndo = tu;
  out.undone = !cpEvent(S.cfg, iso) && day(iso).items.length === n0;
  // and the other way: "Not an exam day"
  CAL_SEL = '2026-12-12'; render();
  out.detail = document.querySelector('.daydetail').innerText.replace(/\s+/g, ' ');
  window.toastUndo = () => {}; __btn('[data-cpset="2026-12-12|"]').click(); window.toastUndo = tu;
  out.cleared = !cpEvent(S.cfg, '2026-12-12') && day('2026-12-12').items.length > 0;
  return out;
});
chk('C84-16 practice exams and review days are added by date, each exam on the next form, with the form changeable',
  s4.noneYet === 3 && J(s4.forms) === '["NBME 26","NBME 27"]' && s4.form2 === 'UWSA 1' && s4.afterExam === false && s4.reviewRow, J({ forms: s4.forms, form2: s4.form2, afterExam: s4.afterExam }));
chk('C84-17 those days hold no videos, a rest-day exam included, and the pour skips them',
  s4.days.every(d => d.n === 0) && s4.days[0].nbme === 'NBME 26' && s4.days[1].nbme === 'UWSA 1' && s4.days[1].rest === false && s4.days[2].review === true && s4.contentHas === false, J(s4.days));
chk('C84-18 an exam day stands out on the calendar, with its form, and the legend says what it is',
  /\bnbme\b/.test(s4.cell) && s4.cellTxt === 'NBME 26' && s4.legend, s4.cell + ' · ' + s4.cellTxt);
chk('C84-19 any future day can be made an exam day from the calendar, and undo puts its videos back',
  s4.fromCal.ev && s4.fromCal.n === 0 && s4.fromCal.n0 > 0 && s4.undone, J(s4.fromCal));
chk('C84-20 an exam day can be turned back into a study day',
  /NBME 26 practice exam\. No new videos this day\./.test(s4.detail) && s4.cleared, s4.detail.slice(0, 120));

// ---------- 5. logging the score ----------
const s5 = await p.evaluate(() => {
  const out = {};
  // before the day: no score box
  CAL_SEL = '2026-12-20'; render();
  out.before = !document.getElementById('cp_pct') && /On the day you can log your score here/.test(document.querySelector('.daydetail').innerText);
  // on the day, Study opens on it
  todayISO = () => '2026-12-20'; reflow(); CAL_SEL = '2026-12-20'; VIEW = 'today'; render();
  out.card = [...document.querySelectorAll('.studywork .cardhd')].map(e => e.textContent);
  const inp = document.getElementById('cp_pct'); inp.value = '140'; document.getElementById('cp_log').click();
  out.rejected = assessList(DSCOPE).length;
  inp.value = '66'; document.getElementById('cp_log').click();
  out.logged = assessList(DSCOPE).map(a => [a.form, a.dateISO, a.pct]);
  render(); out.after = /Logged: 66%/.test(document.querySelector('.studywork').innerText) && !document.getElementById('cp_pct');
  out.inDed = latestAssess(DSCOPE) && latestAssess(DSCOPE).form === 'UWSA 1';
  return out;
});
chk('C84-21 before an exam day there\'s nothing to log', s5.before, '');
chk('C84-22 on the day, Study leads with the exam, and its score is logged with your practice exams',
  /^Practice exam/.test(s5.card[0]) && s5.rejected === 0 && J(s5.logged) === J([['UWSA 1', '2026-12-20', 66]]) && s5.after && s5.inDed, J({ card: s5.card, logged: s5.logged }));

// ---------- 6. the plan, edits and other types ----------
const s6 = await p.evaluate(() => {
  const out = {};
  todayISO = () => '2026-12-02'; reflow();
  const c = S.cfg, pass0 = c.pass, made0 = c.made;
  out.fields = { custom: c.custom, picks: (c.picks || []).length, events: Object.keys(c.events || {}).length, rewatch: c.rewatch, made: !!c.made, catEd: c.catEd === CAT_CURRENT_ED };
  // Plan editor: the list, watched videos, exam and review days; no systems, resources or quizzes
  VIEW = 'adjust'; ADJ_VIEW = 'edit'; render();
  out.cards = [...document.querySelectorAll('.cardhd')].map(e => e.textContent);
  // a change in Plan re-flows
  const n0 = SCHED.planItems.length; __btn('[data-cprm="1"]').click(); out.reflowed = SCHED.planItems.length < n0;
  // editing through setup carries everything
  startOnboard('nbme', false);
  out.edit = { custom: _ob.custom, picks: (_ob.picks || []).length, events: Object.keys(_ob.events || {}).length, pass: !!pass0 && _ob.pass === pass0, steps: obSteps(_ob).indexOf('content') > 0 };
  _ob.step = obSteps(_ob).length - 1; renderOnboard(); commitOnboard();
  out.kept = { pass: S.cfg.pass === pass0, made: S.cfg.made === made0 && made0, picks: S.cfg.picks.length };
  // a fresh Brody plan drops all of it
  startOnboard('nbme', true); _ob.step = 0; renderOnboard(); document.querySelector('[data-oplan="brody"]').click();
  _ob.resources = { bnb: true }; _ob.step = obSteps(_ob).length - 1; renderOnboard(); commitOnboard();
  out.brody = { brody: S.cfg.brody, custom: S.cfg.custom, picks: S.cfg.picks, events: S.cfg.events, rewatch: S.cfg.rewatch, archived: ((S.settings.pastUnits || [])[0] || {}).cfg && S.settings.pastUnits[0].cfg.custom };
  // a custom schedule ignores stray events and lists systems the old way
  __base('2026-12-02');
  S.cfgs = { step1: null, nbme: { examType: 'nbme', examLabel: 'Shelf', examISO: '2027-01-29', startISO: '2026-12-02', resources: { bnb: true }, systems: ['Cardiology'], restDays: [0], reviewDays: 3, wkdayHrs: 2, wkendHrs: 2, events: { '2026-12-03': { t: 'nbme', form: 'NBME 30' } } } };
  normalizeCfg(S.cfgs.nbme, 'nbme'); activate('nbme'); S.active = 'nbme'; reflow();
  out.plain = { custom: isCustomPlan(), n: SCHED.planItems.length, cardio: SCHED.planItems.every(it => it.sys === 'Cardiology'), dec3: SCHED.dayMap['2026-12-03'].items.length > 0 && !SCHED.dayMap['2026-12-03'].nbme };
  return out;
});
chk('C84-23 the plan keeps its list, days, choice and catalog edition',
  J(s6.fields) === J({ custom: true, picks: 2, events: 2, rewatch: true, made: true, catEd: true }), J(s6.fields));
chk('C84-24 Plan shows the list, watched videos and exam and review days, and none of the systems, resources or quizzes',
  ['Your list', 'Add to your list', 'Videos you’ve already watched', 'Practice exams & review days', 'Rest days'].every(t => s6.cards.includes(t))
    && !s6.cards.some(t => /Video resources|study order|Quizzes|Videos in this plan/.test(t)) && s6.reflowed, J(s6.cards));
chk('C84-25 editing through setup carries everything, the pass included',
  s6.edit.custom && s6.edit.picks === 1 && s6.edit.events === 2 && s6.edit.pass && s6.edit.steps && s6.kept.pass && s6.kept.made === '2026-12-02' && s6.kept.picks === 1, J({ edit: s6.edit, kept: s6.kept }));
chk('C84-26 a fresh plan of another type drops all of it, and the custom one is kept under old plans',
  !!s6.brody.brody && s6.brody.custom === undefined && s6.brody.picks === undefined && s6.brody.events === undefined && s6.brody.rewatch === undefined && s6.brody.archived === true, J(s6.brody));
chk('C84-27 a custom schedule is untouched: systems as before, no exam days', !s6.plain.custom && s6.plain.n > 0 && s6.plain.cardio && s6.plain.dec3, J(s6.plain));

// ---------- 7. sync, words ----------
const s7 = await p.evaluate(() => {
  __setup('2026-12-02'); cpAdd(_ob, { r: 'bnb', s: 'Cardiology' }); cpSetEvent(_ob, '2026-12-12', 'nbme');
  _ob.step = obSteps(_ob).length - 1; renderOnboard(); commitOnboard();
  toggleItems([SCHED.planItems[0].id], todayISO());
  const x = persistObj(); const m = mergeState(x, x);
  const e = CHANGELOG.find(x => /^A Dedicated plan, for building/.test(x.title)) || { title: '', items: [] };
  return { same: JSON.stringify(m) === JSON.stringify(x), tick: !!m.vdone[SCHED.planItems[0].id], title: e.title, items: e.items.join(' ') };
});
chk('C84-28 a profile holding a fully custom plan merges with itself unchanged, fresh-pass checkmarks included', s7.same && s7.tick, '');
chk('C84-29 What\'s new explains it',
  /Dedicated/.test(s7.title) && !/Fully custom/.test(s7.title + s7.items) && /Step 1/.test(s7.title) && /fresh pass/.test(s7.items) && /NBME practice exams and review days/.test(s7.items) && /Step 1 Dedicated/.test(s7.items), s7.title);

// ---------- 8. the edges an independent review found ----------
const s8 = await p.evaluate(() => {
  const out = {};
  const renal = __vids('bnb', 'Renal');
  // (a) "Skip them" goes by when a tick happened: one made this morning and one made ahead
  // onto a future day of an old plan are both from before this plan
  __setup('2026-12-02');
  markDone(itemId(renal[0]), '2026-12-02'); markDone(itemId(renal[1]), '2026-12-14');
  cpAdd(_ob, { r: 'bnb', s: 'Renal' }); _ob.rewatch = false; renderOnboard();
  const setupN = cpBacklog(_ob).length;
  _ob.step = obSteps(_ob).length - 1; renderOnboard(); commitOnboard();
  const first = SCHED.days.find(d => d.items.length);
  out.skip = { setupN, built: SCHED.planItems.length, done: SCHED.stats.doneItems, first: first && first.iso, madeAt: !!S.cfg.madeAt };
  // (b) a day-1 exam stays on the calendar after the day, with its score box
  __setup('2026-12-02'); cpAdd(_ob, { r: 'bnb', s: 'Renal' }); cpSetEvent(_ob, '2026-12-02', 'nbme');
  _ob.step = obSteps(_ob).length - 1; renderOnboard(); commitOnboard();
  todayISO = () => '2026-12-03'; reflow(); CAL_SEL = '2026-12-02'; VIEW = 'today'; render();
  out.day1 = { row: !!SCHED.dayMap['2026-12-02'] && !!SCHED.dayMap['2026-12-02'].nbme, box: !!document.getElementById('cp_pct') };
  // (c) browsing the list in Plan doesn't save
  VIEW = 'adjust'; ADJ_VIEW = 'edit'; render();
  const t0 = S._updatedAt; const tab = __btn('[data-cprtab]', b => !b.classList.contains('on')); tab.click();
  const det = document.querySelector('[data-cpopen]'); det.open = true; det.dispatchEvent(new Event('toggle'));
  out.browse = { same: S._updatedAt === t0, opened: Object.keys(CPOPEN).length > 0 };
  // (d) no review buffer in a Dedicated plan (2026-12-04): a saved one is ignored, and each exam takes a study day
  const days = ev => { __setup('2026-12-02'); cpAdd(_ob, { r: 'bnb', s: 'Renal' }); _ob.reviewDays = 10; _ob.examISO = '2027-01-29';
    ev.forEach(iso => cpSetEvent(_ob, iso, 'nbme')); _ob.step = obSteps(_ob).length - 1; renderOnboard(); commitOnboard();
    return { content: SCHED.contentDates.length, review: SCHED.reviewDates.length, buf: SCHED.reviewDates.filter(iso => cpEvent(S.cfg, iso)).length }; };
  out.buf0 = days([]); out.buf4 = days(['2027-01-19', '2027-01-21', '2027-01-23', '2027-01-26']);
  out.bufMid = days(['2026-12-10']);
  // (e) no "Take today off" on an exam day; an exam on a day off isn't a day off any more
  __setup('2026-12-02'); cpAdd(_ob, { r: 'bnb', s: 'Renal' }); _ob.step = obSteps(_ob).length - 1; renderOnboard(); commitOnboard();
  S.cfg.off = { '2026-12-05': true }; cpSetEvent(S.cfg, '2026-12-05', 'nbme'); cpSetEvent(S.cfg, '2026-12-02', 'nbme'); reflow(); VIEW = 'today'; render();
  out.today = { offBtn: !!document.getElementById('offToday'), off5: !!S.cfg.off['2026-12-05'], nbme5: !!SCHED.dayMap['2026-12-05'].nbme };
  // (f) a weekly rest day and a day off still offer an exam
  cpSetEvent(S.cfg, '2026-12-02', null); S.cfg.off['2026-12-08'] = true; S.cfg.reviewDays = 3; reflow();
  const bufDay = '2026-12-06'; CAL_SEL = bufDay; render();   // a Sunday, the weekly rest day
  out.bufTool = !!document.querySelector('[data-cpset="' + bufDay + '|nbme"]');
  CAL_SEL = '2026-12-08'; render(); out.offTool = !!document.querySelector('[data-cpset="2026-12-08|nbme"]');
  // (g) a past review day you set still reads as one
  cpSetEvent(S.cfg, '2026-12-03', 'review'); todayISO = () => '2026-12-04'; reflow(); CAL_SEL = '2026-12-03'; render();
  out.pastReview = /Review day\. No new videos/.test(document.querySelector('.daydetail').innerText);
  // (h) moving or adding onto a taken date is refused
  todayISO = () => '2026-12-02'; reflow(); cpSetEvent(S.cfg, '2026-12-10', 'nbme'); cpSetEvent(S.cfg, '2026-12-11', 'review');
  VIEW = 'adjust'; ADJ_VIEW = 'edit'; render();
  __btn('[data-cpevadd="review"]').click(); PICK_CB('2026-12-10');
  __btn('[data-cpevdate="2026-12-11"]').click(); PICK_CB('2026-12-10');
  out.taken = { t10: S.cfg.events['2026-12-10'].t, has11: !!S.cfg.events['2026-12-11'] };
  // (i) one score per exam day, even after the form is changed
  todayISO = () => '2026-12-10'; reflow(); VIEW = 'today'; CAL_SEL = '2026-12-10'; render();
  document.getElementById('cp_pct').value = '61'; document.getElementById('cp_log').click();
  S.cfg.events['2026-12-10'].form = 'UWSA 2'; reflow(); render();
  out.once = { box: !!document.getElementById('cp_pct'), n: assessList(DSCOPE).filter(a => a.dateISO === '2026-12-10').length, says: /Logged: 61%/.test(document.querySelector('.studywork').innerText) };
  // (j) switching to a fresh pass in Plan carries this plan's ticks, and undo puts it back
  __setup('2026-12-02'); cpAdd(_ob, { r: 'bnb', s: 'Renal' }); _ob.rewatch = false; _ob.step = obSteps(_ob).length - 1; renderOnboard(); commitOnboard();
  const a = SCHED.planItems[0]; toggleItems([a.id], todayISO());
  VIEW = 'adjust'; ADJ_VIEW = 'edit'; render();
  let undo = null; const tu = window.toastUndo; window.toastUndo = (m, f) => { undo = f; out.rwMsg = m; };
  __btn('[data-cprw="1"]').click(); window.toastUndo = tu;
  const rw = SCHED.planItems.find(it => it.vid === a.vid);
  out.carry = { rw: rw.id !== a.id && isDone(rw.id), orig: isDone(a.vid) };
  undo(); out.undone = { rewatch: S.cfg.rewatch, rwTick: isDone(rw.id), orig: isDone(a.vid) };
  // (k) setup offers daily Anki tags
  __setup('2026-12-02'); _ob.step = obSteps(_ob).indexOf('days'); renderOnboard();
  out.anki = !!document.querySelector('[data-ores="anking"]');
  return out;
});
chk('C84-31 "Skip them" goes by when a tick happened: this morning\'s, and one ticked ahead onto a future day, are both left out',
  s8.skip.setupN === s8.skip.built && s8.skip.done === 0 && s8.skip.first === '2026-12-02' && s8.skip.madeAt, J(s8.skip));
chk('C84-32 a day-1 exam stays on the calendar after the day, with its score box', s8.day1.row && s8.day1.box, J(s8.day1));
chk('C84-33 browsing the list in Plan doesn\'t save or sync', s8.browse.same && s8.browse.opened, J(s8.browse));
chk('C84-34 no review buffer: a saved one is ignored, and each exam takes one study day from videos, wherever it is',
  s8.buf0.review === 0 && s8.buf4.review === 0 && s8.buf4.content === s8.buf0.content - 4 && s8.bufMid.content === s8.buf0.content - 1, J({ none: s8.buf0, inBuffer: s8.buf4, before: s8.bufMid }));
chk('C84-35 no "Take today off" on an exam day, and an exam on a day off clears the day off',
  !s8.today.offBtn && !s8.today.off5 && s8.today.nbme5, J(s8.today));
chk('C84-36 a weekly rest day and a day off still offer a practice exam', s8.bufTool && s8.offTool, J({ buf: s8.bufTool, off: s8.offTool }));
chk('C84-37 a review day you set still reads as one after it passes', s8.pastReview, '');
chk('C84-38 adding or moving onto a date that already has an exam or review day is refused', s8.taken.t10 === 'nbme' && s8.taken.has11, J(s8.taken));
chk('C84-39 an exam day takes one score, even after its form is changed', !s8.once.box && s8.once.n === 1 && s8.once.says, J(s8.once));
chk('C84-40 switching to a fresh pass in Plan brings this plan\'s ticks with it, and undo puts everything back',
  s8.carry.rw && s8.carry.orig && /fresh pass/.test(s8.rwMsg || '') && s8.undone.rewatch === false && !s8.undone.rwTick && s8.undone.orig, J({ carry: s8.carry, undone: s8.undone }));
chk('C84-41 setup offers daily AnKing tags', s8.anki, '');

// ---------- 9. one Step date, a countdown and a tracker ----------
const s9 = await p.evaluate(() => {
  const out = {};
  // setup starts from the Step date already set, and calls it that
  __setup('2026-12-02'); S.settings.stepExamISO = '2027-03-05'; _ob.examISO = ''; _ob.step = 0; renderOnboard();
  document.querySelector('[data-oplan="exam"]').click(); document.querySelector('[data-oplan="custom"]').click();
  out.prefill = _ob.examISO;
  _ob.step = obSteps(_ob).indexOf('dates'); renderOnboard();
  out.label = /Step 1 date/.test(document.querySelector('.obstep').innerText);
  _ob.examISO = '2027-02-26'; cpAdd(_ob, { r: 'bnb', s: 'Renal' }); cpSetEvent(_ob, '2026-12-12', 'nbme'); cpSetEvent(_ob, '2027-01-09', 'nbme');
  _ob.step = obSteps(_ob).length - 1; renderOnboard(); commitOnboard();
  out.built = S.settings.stepExamISO;
  // Study: the countdown and the tracker
  VIEW = 'today'; render();
  out.hero = document.querySelector('.hero .big').textContent.replace(/\s+/g, ' ');
  const tr = [...document.querySelectorAll('.card')].find(c => /Step 1 tracker/.test(c.textContent));
  out.tracker = tr ? tr.innerText.replace(/\s+/g, ' ') : '';
  addAssessment({ form: 'NBME 26', dateISO: '2026-12-12', pct: 63 }, DSCOPE); todayISO = () => '2026-12-14'; reflow(); render();
  const tr2 = [...document.querySelectorAll('.card')].find(c => /Step 1 tracker/.test(c.textContent));
  out.tracker2 = tr2 ? tr2.innerText.replace(/\s+/g, ' ') : '';
  // Plan: moving the date moves Step 1 Dedicated's
  todayISO = () => '2026-12-02'; reflow(); VIEW = 'adjust'; ADJ_VIEW = 'edit'; render();
  out.planLabel = /Step 1 date/.test(document.body.innerText);
  document.getElementById('f_exam').click(); PICK_CB('2027-03-12'); out.fromPlan = [S.cfg.examISO, S.settings.stepExamISO];
  // the tracker leads to the trends in Stats (the Step 1 Dedicated hub it used to open is gone)
  VIEW = 'today'; render(); document.getElementById('cp_trends').click(); out.trends = [S.active, VIEW];
  out.days = daysBetween(todayISO(), S.cfgs.nbme.examISO);
  renderWelcome(); out.home = [...document.querySelectorAll('.hubcard .hubsub')].map(e => e.textContent).filter(t => /days to Step 1/.test(t));
  // a Custom schedule leaves the Step date alone
  __base('2026-12-02'); S.settings.stepExamISO = '2027-03-19';
  S.cfgs = { step1: null, nbme: { examType: 'nbme', examLabel: 'Shelf', examISO: '2027-01-29', startISO: '2026-12-02', resources: { bnb: true }, systems: ['Cardiology'], restDays: [0], reviewDays: 3, wkdayHrs: 2, wkendHrs: 2 } };
  normalizeCfg(S.cfgs.nbme, 'nbme'); activate('nbme'); S.active = 'nbme'; reflow(); VIEW = 'adjust'; ADJ_VIEW = 'edit'; render();
  out.plainLabel = /Exam date/.test(document.body.innerText) && !/Step 1 date/.test(document.body.innerText);
  document.getElementById('f_exam').click(); PICK_CB('2027-02-05'); out.plainStep = S.settings.stepExamISO;
  VIEW = 'today'; render(); out.plainTracker = !![...document.querySelectorAll('.cardhd')].find(e => /Step 1 tracker/.test(e.textContent));
  return out;
});
chk('C84-42 setup calls the date the Step 1 date, starts from the one already set, and building sets it',
  s9.prefill === '2027-03-05' && s9.label && s9.built === '2027-02-26', J({ prefill: s9.prefill, built: s9.built }));
chk('C84-43 Study counts down to Step 1 and tracks the next practice exam, the latest NBME and exams taken',
  /^86 days to Step 1/.test(s9.hero) && /10d Next exam NBME 26 · Dec 12/.test(s9.tracker) && /0\/2 Exams taken/.test(s9.tracker)
    && /63% Latest NBME/.test(s9.tracker2) && /1\/2 Exams taken/.test(s9.tracker2) && /26d Next exam NBME 27/.test(s9.tracker2), s9.hero + ' | ' + s9.tracker.slice(0, 120) + ' | ' + s9.tracker2.slice(0, 120));
chk('C84-44 one Step date: changing it in Plan moves the Step date too; the tracker leads to Stats, and the home screen counts down once, to it',
  s9.planLabel && J(s9.fromPlan) === '["2027-03-12","2027-03-12"]' && J(s9.trends) === '["nbme","stats"]' && s9.home.length === 1 && s9.home[0] === s9.days + ' days to Step 1',
  J({ plan: s9.fromPlan, trends: s9.trends, home: s9.home, days: s9.days }));
chk('C84-45 a Custom schedule keeps its own exam date and has no Step tracker',
  s9.plainLabel && s9.plainStep === '2027-03-19' && !s9.plainTracker, J({ step: s9.plainStep, tracker: s9.plainTracker }));

chk('C84-30 no page errors', errors.length === 0, errors.join(' | '));
await close();
process.exit(report() ? 1 : 0);
