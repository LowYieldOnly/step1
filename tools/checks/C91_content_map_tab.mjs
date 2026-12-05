/* C91 · The Content map, a tab beside the Resource Library (Dylan, 2026-12-05).
 *
 * It was the Content audit, opened from the menu: every unit and every week of every unit laid
 * out in full, one very long page. Dylan asked for it renamed, moved into the tab bar next to
 * Resource Library / Question IDs, and made of dropdowns so it stops needing so much scrolling.
 *
 *   1. A "Content map" tab right after Resource Library / Question IDs, in both tab orders.
 *   2. One unit at a time, from a dropdown that opens on the plan's own unit.
 *   3. Weeks fold up, and inside a week so do the lectures and each resource. Only the week
 *      you're in (and a week hiding a defaulted video) starts open. What you open stays open
 *      across tab switches and unit switches.
 *   4. The menu entry says Content map and goes to the tab; outside the M2 scheduler it still
 *      opens the page on its own.
 *   5. Nothing about it is saved to the account: the unit and the folds are per device, per visit.
 */
import { openApp, checker } from '../harness.mjs';

const { page: p, errors, mobilePage, close } = await openApp();
const { chk, report } = checker('Content map — its own tab, folded by week');
const J = o => JSON.stringify(o);

const fixture = () => {
  window.__mk = (today) => {
    const blk = brodyBlockById('endo-repro');
    AUTHED = true; todayISO = () => (today || '2026-12-05');
    S.settings = { seenBrodyHelp: true, seenUpdate: LATEST_UPDATE };
    PRACTICE_KEYS.forEach(k => { S[k] = { total: null, blocks: {} }; });
    Object.assign(S, { vdone: {}, vdoneDate: {}, vdoneAt: {}, vundone: {}, vskip: {}, vshaky: {}, akdone: {},
      notes: {}, streak: { days: {} }, assessments: {}, _resetAt: 0 });
    S.cfgs.nbme = { examType: 'nbme', brody: blk.id, examLabel: blk.name, examISO: blk.shelf,
      startISO: blk.weeks[0].start, restDays: [0], resources: { bnb: true, pathoma: true, skpharm: true, skmicro: true },
      systems: blk.systems.slice(), brodyReviewDays: 3, brodyJoinWk: 1, brodyJoinDate: blk.weeks[0].start, catEd: CAT_CURRENT_ED };
    normalizeCfg(S.cfgs.nbme, 'nbme'); activate('nbme'); S.active = 'nbme'; VIEW = 'today';
    CMAP_UNIT = null; Object.keys(FOLDS).forEach(k => { if (k.indexOf('cmap:') === 0) delete FOLDS[k]; });
    reflow(); render();
  };
  window.__tab = v => { const b = [...document.querySelectorAll('.navb')].find(x => x.dataset.view === v); if (b) b.click(); else { VIEW = v; render(); } };
  window.__wks = () => [...document.querySelectorAll('#ca_root details.ca-wk')].map(d => ({
    open: d.open, now: !!d.querySelector(':scope>summary .ca-now'), sum: d.querySelector(':scope>summary').textContent.replace(/\s+/g, ' ').trim() }));
  // drawn on screen: a closed <details> keeps its contents in the layout, so offsetParent can't tell
  window.__shown = () => [...document.querySelectorAll('#ca_root .ca-v')].filter(e => e.checkVisibility()).length;
};
await p.evaluate(fixture);

// ---------- 1. the tab ----------
const tabs = await p.evaluate(() => {
  window.__mk();
  const nav = () => [...document.querySelectorAll('.navb')].map(b => b.textContent);
  const nbme = nav();
  const was = S.active; S.active = 'step1'; const box = document.createElement('div'); box.innerHTML = chrome('');
  const other = [...box.querySelectorAll('.navb')].map(b => b.textContent); S.active = was;
  __tab('cmap');
  return { nbme, other, view: VIEW, h1: (document.querySelector('#ca_root h1') || {}).textContent,
    on: (document.querySelector('.navb.on') || {}).textContent, audit: /Content audit/.test(document.body.innerText) };
});
const after = (a, x, y) => a.indexOf(y) === a.indexOf(x) + 1 && a.indexOf(x) >= 0;
chk('C91-1 a Content map tab right after Resource Library / Question IDs, in the M2 scheduler',
  after(tabs.nbme, 'Resource Library / Question IDs', 'Content map'), J(tabs.nbme));
chk('C91-2 …and in the other tab order too', after(tabs.other, 'Resource Library / Question IDs', 'Content map'), J(tabs.other));
chk('C91-3 tapping it opens the Content map, tab lit, and the old name is gone',
  tabs.view === 'cmap' && tabs.h1 === 'Content map' && tabs.on === 'Content map' && !tabs.audit, J(tabs));

// ---------- 2. one unit, from a dropdown ----------
const unit = await p.evaluate(async () => {
  window.__mk('2026-12-05'); __tab('cmap');
  const sel = document.getElementById('ca_unit');
  const out = { cur: brodyCurrentBlockId(), picked: sel && sel.value, opts: sel ? sel.options.length : 0, n: BRODY_BLOCKS.length,
    cards: document.querySelectorAll('#ca_root .card').length, hd: document.querySelector('#ca_root .cardhd').textContent,
    pdf: (document.querySelector('#ca_root .cardhd a') || {}).getAttribute ? document.querySelector('#ca_root .cardhd a').getAttribute('href') : null };
  // no Brody unit on the plan → the unit running now
  const keep = S.cfg.brody; delete S.cfg.brody; __tab('today'); __tab('cmap');
  out.noUnit = document.getElementById('ca_unit').value; S.cfg.brody = keep;
  // pick another unit
  const s2 = document.getElementById('ca_unit'); s2.value = 'msk-skin'; s2.dispatchEvent(new Event('change'));
  out.after = { cards: document.querySelectorAll('#ca_root .card').length, hd: document.querySelector('#ca_root .cardhd').textContent };
  __tab('today'); __tab('cmap');
  out.kept = document.getElementById('ca_unit').value;
  return out;
});
chk('C91-4 it opens on the plan’s own unit, not the one running today', unit.picked === 'endo-repro' && unit.cur !== 'endo-repro', J(unit));
chk('C91-5 …one unit on the page, every unit in the dropdown', unit.cards === 1 && unit.opts === unit.n && /Endocrine & Reproductive/.test(unit.hd), J(unit));
chk('C91-6 …a plan without a Brody unit opens on the unit running now', unit.noUnit === unit.cur, J(unit));
chk('C91-7 picking a unit shows that unit, and it stays picked after a trip to another tab',
  unit.after.cards === 1 && /Musculoskeletal & Skin/.test(unit.after.hd) && unit.kept === 'msk-skin', J(unit));
chk('C91-8 Endocrine & Reproductive links its content-map PDF', unit.pdf === 'content-maps/endo-repro.pdf', unit.pdf);

// ---------- 3. folded by week ----------
const fold = await p.evaluate(() => {
  const at = d => { window.__mk(d); __tab('cmap'); return { wks: __wks(), shown: __shown(),
    lectsOpen: [...document.querySelectorAll('#ca_root details.ca-lects')].filter(x => x.open).length,
    resOpen: [...document.querySelectorAll('#ca_root details.ca-resgrp')].filter(x => x.open).length,
    lectN: [...document.querySelectorAll('#ca_root details.ca-lects>summary .ca-resct')].map(e => +e.textContent) }; };
  return { before: at('2026-12-05'), wk2: at('2027-01-12'), exam: at('2027-01-25'), afterExam: at('2027-01-26'),
    lects: brodyBlockById('endo-repro').weeks.map(w => w.lectures.length) };
});
chk('C91-9 before the unit, every week is folded and no video is on screen',
  fold.before.wks.length === 3 && fold.before.wks.every(w => !w.open && !w.now) && fold.before.shown === 0, J(fold.before));
chk('C91-10 each folded week still says what it holds', fold.before.wks.every(w => /Week \d/.test(w.sum) && /\d+ videos · /.test(w.sum)), J(fold.before.wks));
chk('C91-11 during the unit, the week you’re in opens and is marked This week; the others stay folded',
  J(fold.wk2.wks.map(w => [w.open, w.now])) === '[[false,false],[true,true],[false,false]]', J(fold.wk2.wks));
chk('C91-12 …inside it, the lectures and each resource are folded too', fold.wk2.lectsOpen === 0 && fold.wk2.resOpen === 0 && fold.wk2.shown === 0, J(fold.wk2));
chk('C91-13 …and the lecture fold counts its lectures', J(fold.wk2.lectN) === J(fold.lects), J([fold.wk2.lectN, fold.lects]));
chk('C91-14 the last week runs through exam day, and nothing is “this week” after it',
  fold.exam.wks[2].now && fold.exam.wks[2].open && fold.afterExam.wks.every(w => !w.open && !w.now), J([fold.exam.wks, fold.afterExam.wks]));

// ---------- 4. what you open stays open ----------
const keep = await p.evaluate(() => {
  window.__mk('2027-01-12'); __tab('cmap');
  const wk = n => document.querySelectorAll('#ca_root details.ca-wk')[n - 1];
  const open = d => { d.open = !d.open; d.dispatchEvent(new Event('toggle')); };
  open(wk(3)); open(wk(3).querySelector('details.ca-resgrp')); open(wk(3).querySelector('details.ca-lects')); open(wk(2));
  const state = () => ({ wks: __wks().map(w => w.open), w3res: wk(3).querySelector('details.ca-resgrp').open, w3lec: wk(3).querySelector('details.ca-lects').open, shown: __shown() });
  const out = { now: state() };
  __tab('today'); __tab('cmap'); out.tab = state();
  const s = document.getElementById('ca_unit'); s.value = 'gi-multisystem'; s.dispatchEvent(new Event('change'));
  out.gi = __wks().map(w => w.open);
  const s2 = document.getElementById('ca_unit'); s2.value = 'endo-repro'; s2.dispatchEvent(new Event('change'));
  out.back = state();
  return out;
});
chk('C91-15 opening a week, its lectures and a resource shows them', J(keep.now.wks) === '[false,false,true]' && keep.now.w3res && keep.now.w3lec && keep.now.shown > 0, J(keep.now));
chk('C91-16 …they stay open after a trip to another tab, and the week you closed stays closed', J(keep.tab) === J(keep.now), J(keep.tab));
chk('C91-17 …and after switching to another unit and back; the other unit keeps its own folds',
  J(keep.back) === J(keep.now) && keep.gi.every(o => !o), J([keep.back, keep.gi]));

// ---------- 5. a defaulted video is never hidden ----------
const def = await p.evaluate(() => {
  window.__mk('2026-12-05');
  const blk = brodyBlockById('endo-repro');
  const k = Object.keys(blk.videoWeek).find(x => x.indexOf('pathoma|') === 0 && blk.videoWeek[x] === 1);
  const w = blk.videoWeek[k]; delete blk.videoWeek[k];
  __tab('cmap');
  const wks = __wks();const last = document.querySelectorAll('#ca_root details.ca-wk')[2];
  const out = { k, wks: wks.map(x => x.open), grp: [...last.querySelectorAll('details.ca-resgrp')].filter(d => d.open).map(d => d.textContent.slice(0, 40)),
    tag: [...document.querySelectorAll('#ca_root .ca-v.def')].filter(e => e.checkVisibility()).length, warn: !!document.querySelector('#ca_root .status.warn') };
  blk.videoWeek[k] = w; return out;
});
chk('C91-18 a week hiding a defaulted video opens on its own, with that resource open',
  def.k && J(def.wks) === '[false,false,true]' && def.grp.length === 1 && /Pathoma/.test(def.grp[0]) && def.tag === 1 && def.warn, J(def));

// ---------- 6. coverage folds ----------
const cov = await p.evaluate(async () => {
  window.__mk('2026-12-05'); __tab('cmap');
  await new Promise(r => loadCoverage(r));
  const s = document.getElementById('ca_unit'); s.value = 'msk-skin'; s.dispatchEvent(new Event('change'));
  const c = unitCoverage('msk-skin'); const g = document.querySelector('#ca_root details.ca-covnote');
  const perWk = [1, 2, 3].map(n => c.lectures.filter(l => l.w === n && (l.status === 'gap' || l.status === 'partial')).length);
  const shownWk = [...document.querySelectorAll('#ca_root details.ca-lects>summary')].map(e => { const m = e.textContent.match(/(\d+) not fully covered/); return m ? +m[1] : 0; });
  return { isFold: !!g, open: g && g.open, n: g && +g.querySelector(':scope>summary .ca-resct').textContent, want: c.summary.gap + c.summary.partial, perWk, shownWk };
});
chk('C91-19 the gaps list is folded under its count', cov.isFold && !cov.open && cov.n === cov.want, J(cov));
chk('C91-20 each week’s lecture fold says how many of its lectures aren’t fully covered', J(cov.perWk) === J(cov.shownWk), J(cov));

// ---------- 7. the menu ----------
const menu = await p.evaluate(() => {
  window.__mk(); openMenu();
  const rows = [...document.querySelectorAll('#overlay .mrow')].map(b => b.textContent);
  const item = [...document.querySelectorAll('#overlay .mrow')].find(b => b.dataset.m === 'audit');
  item.click();
  const out = { rows, view: VIEW, on: (document.querySelector('.navb.on') || {}).textContent, root: !!document.getElementById('ca_root') };
  S.active = 'm3'; render(); out.m3Hub = !document.getElementById('ca_root');   // the M3 hub, not the map
  menuAct('audit'); out.m3 = out.m3Hub && !!document.getElementById('ca_root') && /Content map/.test(document.querySelector('#ca_root h1').textContent);
  window.__mk(); return out;
});
chk('C91-21 the menu entry is called Content map', menu.rows.includes('Content map') && !menu.rows.some(r => /audit/i.test(r)), J(menu.rows));
chk('C91-22 …and goes to the tab', menu.view === 'cmap' && menu.on === 'Content map' && menu.root, J(menu));
chk('C91-23 …outside the M2 scheduler it still opens the page', menu.m3, J(menu));

// ---------- 8. nothing saved ----------
const sync = await p.evaluate(() => {
  window.__mk('2027-01-12'); const a = JSON.stringify(persistObj());
  __tab('cmap'); const s = document.getElementById('ca_unit'); s.value = 'gi-multisystem'; s.dispatchEvent(new Event('change'));
  const d = document.querySelector('#ca_root details.ca-wk'); d.open = true; d.dispatchEvent(new Event('toggle'));
  const b = JSON.stringify(persistObj());
  return { same: a === b, idem: JSON.stringify(mergeState(JSON.parse(b), JSON.parse(b))) === b };
});
chk('C91-24 the picked unit and the folds aren’t saved to your account; mergeState(x,x) === x', sync.same && sync.idem, J(sync));

// found by title: a later entry goes above it, and that mustn't fail this check
const news = await p.evaluate(() => { const e = CHANGELOG.find(x => x.title === 'The Content map has its own tab'); return { e: !!e, items: e ? e.items.length : 0 }; });
chk('C91-25 What’s new says so', news.e && news.items >= 3, J(news));

// ---------- 9. phone ----------
const m = await mobilePage();
await m.evaluate(fixture);
const phone = await m.evaluate(async () => {
  window.__mk('2027-01-12'); __tab('cmap');
  await new Promise(r => setTimeout(r, 80));
  const on = document.querySelector('.navb.on').getBoundingClientRect();
  const sum = document.querySelector('#ca_root details.ca-wk>summary'), R = e => e.getBoundingClientRect();
  return { sw: document.documentElement.scrollWidth, vw: innerWidth, tabIn: on.left >= 0 && on.right <= innerWidth + 1,
    wkH: Math.round(R(sum).height), countsBesideChip: Math.abs(R(sum.querySelector('.ca-wkct')).top - R(sum.querySelector('.ca-wkn')).top) < 8,
    h: document.documentElement.scrollHeight };
});
chk('C91-26 phone: nothing scrolls sideways, and the Content map tab is scrolled into view', phone.sw <= phone.vw && phone.tabIn, J(phone));
chk('C91-27 phone: a folded week is a short row (its counts beside the week, not on a line of their own), and the unit fits in a few screens',
  phone.countsBesideChip && phone.wkH <= 100 && phone.h < 2200, J(phone));

chk('C91-28 no uncaught page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
await close();
process.exit(report() ? 1 : 0);
