/* C89 · Dedicated plans: a review day after each practice exam, a question log every day,
 * and no review buffer.
 *
 * Dylan, 2026-12-04: "the review days option should be included within scheduling practice
 * exams (it should also be possible to edit all of this after plans are already made). Review
 * days should have the option to be opted in following the day after taking a practice exam",
 * and "i dont think we need a uworld review buffer in the dedicated plan - every day should have
 * a practice question log (uworld, amboss, scholarrx)". What has to hold:
 *   - one Practice exams & review days card, in setup and in Plan; a switch for every exam and
 *     one per exam; off unless chosen; a new exam follows the switch;
 *   - the review day is the study day after the exam (past a rest day or day off), moves and
 *     goes with its exam, is refused to another exam, and is none before the Step date;
 *   - the calendar says whose review day it is, Not a review day turns it off (with undo), and
 *     an exam's day switches it;
 *   - no review buffer anywhere in a Dedicated plan, even with one saved;
 *   - Study has the day's question log: what's logged that day by source, and a logger that
 *     logs to that day; a day ahead only says to log on the day; one logger on the page.
 */
import { openApp, checker } from '../harness.mjs';

const { page: p, errors, close } = await openApp();
const { chk, report } = checker('Dedicated: review day after each exam, question log every day, no buffer');
const J = o => JSON.stringify(o);

await p.evaluate(() => {
  window.__base = today => { AUTHED = true; todayISO = () => today;
    S.settings = { seenBrodyHelp: true, seenUpdate: LATEST_UPDATE };
    PRACTICE_KEYS.forEach(k => { S[k] = { total: null, blocks: {} }; });
    Object.assign(S, { vdone: {}, vskip: {}, vdoneDate: {}, vdoneAt: {}, vundone: {}, akdone: {}, vshaky: {}, notes: {}, streak: { days: {} }, assessments: {}, uwq: {}, uwt: {}, _resetAt: 0 }); };
  window.__txt = el => (el || document.getElementById('app')).innerText.replace(/\s+/g, ' ');
  window.__card = t => [...document.querySelectorAll('.card')].find(c => { const h = c.querySelector('.cardhd'); return h && h.textContent === t; });
  window.__msgs = []; window.toast = m => __msgs.push(m); window.toastUndo = (m, f) => { __msgs.push(m); window.__undo = f; };
  window.__pick = iso => { window.openDatePicker = o => o.onPick(iso); };
  window.__setup = () => { __base('2026-12-04'); S.cfgs = { step1: null, nbme: null };
    startOnboard('nbme', true); _ob.step = 0; renderOnboard(); document.querySelector('[data-oplan="custom"]').click();
    _ob.examISO = '2027-02-26'; cpAdd(_ob, { r: 'bnb', s: 'Cardiology' }); _ob.step = obSteps(_ob).indexOf('days'); renderOnboard(); };
});

// ---------- 1. setup: one card; review days after exams, off unless chosen ----------
const s1 = await p.evaluate(() => {
  __setup(); const out = {};
  out.cards = [...document.querySelectorAll('.cardhd')].map(h => h.textContent);
  out.defNo = document.querySelector('[data-cprevall="0"]').classList.contains('on');
  __pick('2026-12-12'); document.querySelector('[data-cpevadd="nbme"]').click();   // a Saturday
  out.noRev = !_ob.events['2026-12-12'].rev && !cpEvent(_ob, '2026-12-14');
  document.querySelector('[data-cprev="2026-12-12"]').click();
  out.rev = cpEvent(_ob, '2026-12-14'); out.sunday = cpEvent(_ob, '2026-12-13');   // Sunday is a rest day: it's the Monday
  out.note = __txt(__card('Practice exams & review days'));
  // the switch for every exam: on, and a new exam follows it
  __pick('2026-12-16'); document.querySelector('[data-cpevadd="nbme"]').click(); out.newOff = !_ob.events['2026-12-16'].rev;
  document.querySelector('[data-cprevall="1"]').click(); out.allOn = _ob.revAfter === true && _ob.events['2026-12-16'].rev === true;
  __pick('2026-12-30'); document.querySelector('[data-cpevadd="nbme"]').click(); out.newOn = _ob.events['2026-12-30'].rev === true;
  // the review day after an exam can't take another exam
  __msgs.length = 0; __pick('2026-12-17'); document.querySelector('[data-cpevadd="nbme"]').click(); out.refused = __msgs.join(' | ');
  // the day before the Step date has no room for one
  __pick('2027-02-25'); document.querySelector('[data-cpevadd="nbme"]').click(); out.none = /no study day for it before your next exam or Step date/.test(__txt(__card('Practice exams & review days')));
  delete _ob.events['2027-02-25'];
  out.reviewDays = cpEventDates(_ob, 'review');
  _ob.step = obSteps(_ob).indexOf('routine'); renderOnboard(); out.routineBuf = !!document.getElementById('o_rev');
  _ob.step = obSteps(_ob).length - 1; renderOnboard(); out.review = __txt(document.querySelector('.wizreview'));
  commitOnboard(); out.kept = { revAfter: S.cfg.revAfter, rev12: S.cfg.events['2026-12-12'].rev };
  return out;
});
chk('C89-1 setup has one Practice exams & review days card (no separate Review days card), and the switch starts at No',
  s1.cards.includes('Practice exams & review days') && !s1.cards.includes('Review days') && !s1.cards.includes('Practice exams') && s1.defNo, J(s1.cards));
chk('C89-2 an exam has no review day until you switch it; then it\'s the next study day (Monday, past a Sunday rest day), shown on the exam',
  s1.noRev && s1.rev && s1.rev.after === '2026-12-12' && !s1.sunday && /Review day after on Dec 14/.test(s1.note), J({ rev: s1.rev, sun: s1.sunday }));
chk('C89-3 the switch for every exam turns them all on, and a new exam follows it', s1.newOff && s1.allOn && s1.newOn, J(s1));
chk('C89-4 the review day after an exam is refused to another exam, saying whose it is',
  /Dec 17 is already the review day after your NBME/.test(s1.refused), s1.refused);
chk('C89-5 an exam the day before Step has no review day, and says so', s1.none, '');
chk('C89-6 setup counts the review days, asks for no review buffer, and the plan keeps the choice',
  J(s1.reviewDays) === '["2026-12-14","2026-12-17","2026-12-31"]' && !s1.routineBuf && /3 practice exams, 3 review days/.test(s1.review) && !/REVIEW BUFFER/i.test(s1.review)
    && s1.kept.revAfter === true && s1.kept.rev12 === true, J({ rd: s1.reviewDays, buf: s1.routineBuf, kept: s1.kept }));

// ---------- 2. the calendar ----------
const s2 = await p.evaluate(() => {
  const out = {}; reflow(); const r = SCHED.dayMap['2026-12-14'];
  out.row = { review: r.review, items: r.items.length, content: SCHED.contentDates.includes('2026-12-14') };
  VIEW = 'plan'; CAL_SEL = '2026-12-14'; render(); out.says = __txt(document.querySelector('.daydetail'));
  // Not a review day turns it off; undo brings it back
  document.querySelector('[data-cpset="2026-12-14|"]').click(); out.off = !S.cfg.events['2026-12-12'].rev && !cpEvent(S.cfg, '2026-12-14');
  __undo(); out.back = S.cfg.events['2026-12-12'].rev === true && !!cpEvent(S.cfg, '2026-12-14');
  // the exam's own day switches it
  CAL_SEL = '2026-12-12'; render(); out.examSays = __txt(document.querySelector('.daydetail'));
  document.querySelector('[data-cprevday="2026-12-12"]').click(); out.viaExam = !S.cfg.events['2026-12-12'].rev;
  document.querySelector('[data-cprevday="2026-12-12"]').click(); out.viaExam2 = S.cfg.events['2026-12-12'].rev === true;
  return out;
});
chk('C89-7 the review day after an exam holds no videos, and the calendar says whose it is',
  s2.row.review && s2.row.items === 0 && !s2.row.content && /Review day after your NBME \d+ on Dec 12/.test(s2.says), J(s2));
chk('C89-8 Not a review day turns it off (undo brings it back), and the exam\'s day switches it both ways',
  s2.off && s2.back && /Review day after it: Dec 14/.test(s2.examSays) && s2.viaExam && s2.viaExam2, J(s2));

// ---------- 3. in Plan, after the plan is made ----------
const s3 = await p.evaluate(() => {
  const out = {}; VIEW = 'adjust'; ADJ_VIEW = 'edit'; render();
  out.cards = [...document.querySelectorAll('.cardhd')].map(h => h.textContent);
  out.buf = !!document.getElementById('f_rev'); out.banner = (document.querySelector('.pacebanner') || {}).innerText || '';
  // move an exam: its review day moves with it (Sat Dec 19 → Mon Dec 21, past Sunday)
  __pick('2026-12-19'); document.querySelector('[data-cpevdate="2026-12-12"]').click();
  out.moved = { old: !!cpEvent(S.cfg, '2026-12-14'), now: (cpEvent(S.cfg, '2026-12-21') || {}).after };
  // a rest day on it: the review day goes to the next study day
  S.cfg.off = Object.assign({}, S.cfg.off, { '2026-12-21': true }); save(); reflow(); out.pastRest = (cpEvent(S.cfg, '2026-12-22') || {}).after;
  delete S.cfg.off['2026-12-21'];
  // one exam's switch in Plan
  document.querySelector('[data-cprev="2026-12-19"]').click(); out.planOff = !S.cfg.events['2026-12-19'].rev && !cpEvent(S.cfg, '2026-12-21');
  // remove an exam: its review day goes with it
  document.querySelector('[data-cpevrm="2026-12-30"]').click(); out.gone = !cpEvent(S.cfg, '2026-12-31');
  // no buffer, even with one saved
  S.cfg.reviewDays = 14; save(); reflow(); out.noBuf = SCHED.reviewDates.length === 0 && SCHED.contentDates[SCHED.contentDates.length - 1] >= '2027-02-20';
  return out;
});
chk('C89-9 Plan has the same card and no review buffer; the pace is to the Step date',
  s3.cards.includes('Practice exams & review days') && !s3.cards.includes('Review days') && !s3.buf && /before your Step date/.test(s3.banner), J({ cards: s3.cards, buf: s3.buf }));
chk('C89-10 in Plan, a moved exam takes its review day along, past a rest day; one exam\'s switch and removing it work',
  !s3.moved.old && s3.moved.now === '2026-12-19' && s3.pastRest === '2026-12-19' && s3.planOff && s3.gone, J(s3));
chk('C89-11 a buffer saved on a Dedicated plan is ignored: no review window, videos run to the Step date', s3.noBuf, '');

// ---------- 4. the question log on every day ----------
const s4 = await p.evaluate(() => {
  const out = {}; S.cfg.weeklyQGoal = 100; save(); VIEW = 'today'; CAL_SEL = null; render();   // with the question goal on, its chip would offer a logger too
  out.goalChip = !!document.querySelector('.wgcard');
  const card = () => [...document.querySelectorAll('.card')].find(c => /^Practice questions · /.test((c.querySelector('.cardhd') || {}).textContent || ''));
  out.today = __txt(card()); out.loggers = document.querySelectorAll('#wq_save').length;
  out.srcs = [...document.querySelectorAll('#wq_src option')].map(o => o.textContent);
  document.getElementById('wq_src').value = 'uworld'; document.getElementById('wq_q').value = '40'; document.getElementById('wq_c').value = '30'; document.getElementById('wq_save').click();
  document.getElementById('wq_src').value = 'amboss'; document.getElementById('wq_q').value = '20'; document.getElementById('wq_c').value = '13'; document.getElementById('wq_save').click();
  out.after = __txt(card());
  // a past day of the plan: logs to that day
  todayISO = () => '2026-12-08'; reflow(); CAL_SEL = '2026-12-07'; render(); out.past = __txt(card());
  document.getElementById('wq_src').value = 'scholarrx'; document.getElementById('wq_q').value = '10'; document.getElementById('wq_c').value = '7'; document.getElementById('wq_save').click();
  out.pastLogged = Object.values(practiceLog('scholarrx').blocks).some(b => b.dateISO === '2026-12-07' && b.q === 10);
  out.pastAfter = __txt(card()); todayISO = () => '2026-12-04'; reflow();
  // a day ahead: no logger, just a note
  CAL_SEL = '2026-12-10'; render(); out.ahead = __txt(card()); out.aheadLogger = card().querySelectorAll('#wq_save').length;   // the day's card; the goal chip logs to today
  // an exam day has one too
  CAL_SEL = '2026-12-19'; todayISO = () => '2026-12-19'; reflow(); render(); out.exam = !!card() && document.querySelectorAll('#wq_save').length === 1;
  todayISO = () => '2026-12-04';
  // a unit plan doesn't get this card
  const b = brodyBlockById('gi-multisystem');
  S.cfgs.nbme = { examType: 'nbme', brody: b.id, examLabel: b.name, examISO: b.shelf, startISO: b.weeks[0].start, restDays: [0], catEd: CAT_CURRENT_ED,
    resources: { bnb: true }, systems: b.systems.slice(), brodyReviewDays: 3, brodyJoinWk: 1, brodyJoinDate: b.weeks[0].start, brodyPace: 2.5 };
  normalizeCfg(S.cfgs.nbme, 'nbme'); activate('nbme'); CAL_SEL = null; reflow(); VIEW = 'today'; render(); out.unit = !!card();
  return out;
});
chk('C89-12 Study shows today\'s practice question log, with UWorld, AMBOSS and ScholarRx, and one logger on the page',
  /^Practice questions · today Nothing logged yet today/.test(s4.today) && s4.goalChip && s4.loggers === 1 && ['UWorld', 'AMBOSS', 'ScholarRx'].every(x => s4.srcs.includes(x)), J({ t: s4.today.slice(0, 80), n: s4.loggers, srcs: s4.srcs }));
chk('C89-13 what you log shows by source with its score', /UWorld 40 Qs · 75%/.test(s4.after) && /AMBOSS 20 Qs · 65%/.test(s4.after), s4.after.slice(0, 120));
chk('C89-14 a past day shows its own log and logs to that day', /^Practice questions · Dec 7 Nothing logged this day/.test(s4.past) && s4.pastLogged && /ScholarRx 10 Qs · 70%/.test(s4.pastAfter), J({ p: s4.past.slice(0, 60), a: s4.pastAfter.slice(0, 80) }));
chk('C89-15 a day ahead says to log on the day, with no logger; an exam day has the log too',
  /Log your questions here on the day/.test(s4.ahead) && s4.aheadLogger === 0 && s4.exam, J({ a: s4.ahead.slice(0, 80), n: s4.aheadLogger, ex: s4.exam }));
chk('C89-16 a unit plan doesn\'t get the Dedicated day log', !s4.unit, '');

// ---------- 5. sync, What's new ----------
const s5 = await p.evaluate(() => {
  const x = persistObj(); const e = CHANGELOG.find(z => /review day after each exam/.test(z.title)) || CHANGELOG[0];
  return { same: JSON.stringify(mergeState(x, x)) === JSON.stringify(x), wn: e.title + ' | ' + e.items.join(' ') };
});
chk('C89-17 the profile merges with itself unchanged', s5.same, '');
chk('C89-18 What\'s new explains all three', /review day after each exam, and a question log every day/.test(s5.wn) && /UWorld, AMBOSS and ScholarRx/.test(s5.wn) && /no longer has a UWorld \/ review buffer/.test(s5.wn), s5.wn.slice(0, 160));

chk('C89-19 no page errors', errors.length === 0, errors.join(' | '));
await close();
process.exit(report() ? 1 : 0);
