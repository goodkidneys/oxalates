/* Oxalate Guide — application code. No build step, no dependencies.
 * Data comes from data/foods.js, data/harvard.js, data/recipes.js, data/changelog.js (loaded before this file). */
(function () {
  'use strict';

  // ------------------------------------------------------------------ utilities
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = (n, d) => { if (n == null || isNaN(n)) return '–'; const p = Math.pow(10, d == null ? 1 : d); return String(Math.round(n * p) / p); };
  const fmtN = (n, d) => { if (n == null || isNaN(n)) return '–'; return Number(n).toLocaleString(undefined, { maximumFractionDigits: d == null ? 1 : d }); };
  const fmtQty = (n) => { if (n == null || isNaN(n)) return ''; const r = Math.round(n * 100) / 100; return String(r); };
  const slug = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  const today = () => new Date().toISOString().slice(0, 10);
  const uniq = (arr) => Array.from(new Set(arr));
  const SMALL = new Set(['and', 'or', 'of', 'with', 'in', 'from', 'no', 'the', 'a', 'an', 'to', 'per']);
  const hname = (h) => String(h.item || '').toLowerCase().replace(/\s*,\s*/g, ', ').replace(/\s*&\s*/g, ' & ').split(' ').map((w, i) => (i > 0 && SMALL.has(w) ? w : w.replace(/^([a-z0-9])/, (c) => c.toUpperCase()).replace(/\b(\d+%|[a-z])/g, (c) => c))).join(' ').replace(/\b(Bbq|Usda|Ww|Ii|Iii)\b/g, (w) => w.toUpperCase());
  let toastTimer = null;
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2400); }
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text).then(() => toast('Copied to clipboard'));
    const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); toast('Copied to clipboard'); } catch (e) { toast('Copy failed; select the text manually'); }
    document.body.removeChild(ta); return Promise.resolve();
  }
  function lsGet(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ignore */ } }

  // ------------------------------------------------------------------ data
  // Data files declare top-level `const`s, which are global bindings but not window properties.
  const g = (name, fallback) => { try { return eval(name); } catch (e) { return fallback; } }; // eslint-disable-line no-eval
  const FOODS = g('FOODS_DB', []);
  const HARV = g('HARVARD_DB', []);
  const RECIPES = g('RECIPES_DB', []);
  const FMETA = g('FOODS_META', {});
  const HMETA = g('HARVARD_META', {});
  const RMETA = g('RECIPES_META', {});
  const LOG = g('CHANGELOG', { releases: [] });
  const foodById = new Map(FOODS.map((f) => [f.id, f]));
  const harvById = new Map(HARV.map((h) => [h.id, h]));
  const recipeById = new Map(RECIPES.map((r) => [r.id, r]));
  const CATEGORIES = FMETA.categories || uniq(FOODS.map((f) => f.category));

  // ------------------------------------------------------------------ risk
  function riskLabel(risk) {
    const r = String(risk || '').toUpperCase();
    if (r.includes('VERY')) return 'VERY HIGH';
    if (r.includes('HIGH')) return 'HIGH';
    if (r.includes('MOD')) return 'MODERATE';
    return 'LOW';
  }
  const riskClass = (risk) => riskLabel(risk).toLowerCase().replace(' ', '-');
  const foodRisk = (mg) => (mg <= 10 ? 'LOW' : mg <= 25 ? 'MODERATE' : mg < 100 ? 'HIGH' : 'VERY HIGH');
  const recipeRisk = (per) => (per <= 10 ? 'LOW' : per <= 25 ? 'MODERATE' : per <= 50 ? 'HIGH' : 'VERY HIGH');
  const badge = (risk, label) => `<span class="badge badge-${riskClass(risk)}">${esc(label || riskLabel(risk))}</span>`;
  // "12.5" -> "12.5 mg"; a value with no number in it ("not measured") is shown as words, without a unit.
  const mgText = (mg) => { const t = typeof mg === 'number' ? fmt(mg) : String(mg == null ? '' : mg); return /\d/.test(t) ? t + ' mg' : t.charAt(0).toUpperCase() + t.slice(1); };
  const mgSpan = (mg, risk) => `<span class="mg ${riskClass(risk || foodRisk(+mg))}">${esc(mgText(mg))}</span>`;
  const riskWord = (risk) => ({ LOW: 'Low', MODERATE: 'Moderate', HIGH: 'High', 'VERY HIGH': 'Very high' }[riskLabel(risk)]);
  const icon = (d) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="${d}"/></svg>`;
  const ICON = { plus: icon('M12 5v14M5 12h14'), x: icon('M6 6l12 12M18 6L6 18'), search: icon('M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-3.5-3.5'), book: icon('M4 4h12a4 4 0 0 1 4 4v12H8a4 4 0 0 1-4-4zM8 9h8M8 13h5'), filter: icon('M4 6h16M7 12h10M10 18h4') };
  function flags(f) {
    let s = '';
    if (f.starred) s += ' <span title="Classification changed with newer data" style="color:var(--mod-fg)">★</span>';
    if (f.disputed) s += ' <span class="badge badge-neutral" title="Sources disagree or no assay exists">disputed</span>';
    return s;
  }

  // ------------------------------------------------------------------ search engine
  const STOP = new Set(['the', 'a', 'an', 'of', 'and', 'or', 'with', 'in', 'raw', 'cooked', 'boiled', 'unsalted', 'drained', 'fresh']);
  function normalize(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’'`]/g, '').replace(/[^a-z0-9]+/g, ' ').replace(/\s+/g, ' ').trim(); }
  function stem(w) {
    if (w.length <= 3) return w;
    if (w.endsWith('ies')) return w.slice(0, -3) + 'y';
    if (w.endsWith('oes')) return w.slice(0, -2);
    if (/(sh|ch|ss|x|z)es$/.test(w)) return w.slice(0, -2);
    if (w.endsWith('ss')) return w;
    if (w.endsWith('s')) return w.slice(0, -1);
    return w;
  }
  const tokens = (s) => normalize(s).split(' ').filter(Boolean).map(stem);
  const sigTokens = (s) => tokens(s).filter((t) => !STOP.has(t));
  function lev(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    const prev = new Array(b.length + 1); const cur = new Array(b.length + 1);
    for (let j = 0; j <= b.length; j++) prev[j] = j;
    for (let i = 1; i <= a.length; i++) {
      cur[0] = i; let rowMin = i;
      for (let j = 1; j <= b.length; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (cur[j] < rowMin) rowMin = cur[j];
      }
      if (rowMin > max) return max + 1;
      for (let j = 0; j <= b.length; j++) prev[j] = cur[j];
    }
    return prev[b.length];
  }
  const INDEX = [];
  for (const f of FOODS) INDEX.push({ type: 'food', id: f.id, name: f.name, nameN: normalize(f.name), ntoks: tokens(f.name), aliasN: (f.aliases || []).map(normalize), atoks: uniq((f.aliases || []).flatMap(tokens)), xtoks: uniq(tokens(f.category + ' ' + (f.notes || '') + ' ' + (f.source || ''))), obj: f, measured: !!f.measured });
  for (const h of HARV) INDEX.push({ type: 'harvard', id: h.id, name: hname(h), nameN: normalize(h.item), ntoks: tokens(h.item), aliasN: [], atoks: [], xtoks: tokens(h.group), obj: h, measured: !!h.measured });
  for (const r of RECIPES) INDEX.push({ type: 'recipe', id: r.id, name: r.name, nameN: normalize(r.name), ntoks: tokens(r.name), aliasN: (r.tags || []).map(normalize), atoks: uniq((r.tags || []).flatMap(tokens)), xtoks: uniq((r.ingredients || []).flatMap((i) => tokens(i.name))), obj: r, measured: false });

  function scoreEntry(e, q, qtoks) {
    let s = 0;
    if (e.nameN === q) s = 100;
    else if (e.aliasN.some((a) => a === q)) s = 90;
    else if (e.nameN.startsWith(q)) s = 85;
    else if (e.aliasN.some((a) => a.startsWith(q))) s = 70;
    else if (e.nameN.includes(' ' + q)) s = 64;
    else if (e.nameN.includes(q)) s = 56;
    if (!qtoks.length) return s;
    const hit = (t) => e.ntoks.some((n) => n.startsWith(t)) || e.atoks.some((n) => n.startsWith(t));
    const fuzzyHit = (t) => t.length >= 4 && (e.ntoks.some((n) => lev(n, t, t.length >= 8 ? 2 : 1) <= (t.length >= 8 ? 2 : 1)) || e.atoks.some((n) => lev(n, t, 1) <= 1));
    const matched = qtoks.filter(hit);
    if (matched.length === qtoks.length) s = Math.max(s, qtoks.length > 1 ? 60 : 52);
    else {
      const rest = qtoks.filter((t) => !matched.includes(t));
      if (rest.every(fuzzyHit)) s = Math.max(s, matched.length ? 44 : 36);
      else if (matched.length && matched.length / qtoks.length >= 0.5) s = Math.max(s, 24);
    }
    if (s < 30 && qtoks.every((t) => hit(t) || e.xtoks.some((x) => x.startsWith(t)))) s = Math.max(s, 18);
    return s;
  }
  const TYPE_ORDER = { food: 0, recipe: 1, harvard: 2 };
  function search(query, limitPer) {
    const q = normalize(query); const qtoks = q.split(' ').filter(Boolean).map(stem).filter((t) => !STOP.has(t) || qtoks_len(q) === 1);
    function qtoks_len(s) { return s.split(' ').filter(Boolean).length; }
    const out = { foods: [], recipes: [], harvard: [] };
    if (!q) return out;
    for (const e of INDEX) {
      const s = scoreEntry(e, q, qtoks);
      if (s >= 18) (e.type === 'food' ? out.foods : e.type === 'recipe' ? out.recipes : out.harvard).push({ e, s });
    }
    const cmp = (a, b) => b.s - a.s || (b.e.measured - a.e.measured) || a.e.name.length - b.e.name.length || a.e.name.localeCompare(b.e.name);
    for (const k of Object.keys(out)) { out[k].sort(cmp); if (limitPer) out[k] = out[k].slice(0, limitPer); }
    return out;
  }
  function highlight(text, query) {
    const q = normalize(query); if (!q) return esc(text);
    const words = uniq(q.split(' ').filter((w) => w.length >= 2));
    let html = esc(text);
    for (const w of words) { const re = new RegExp('(' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'); html = html.replace(re, '<mark>$1</mark>'); }
    return html;
  }

  // ------------------------------------------------------------------ serving parsing & amount math
  const FRAC = { '½': 0.5, '¼': 0.25, '¾': 0.75, '⅓': 1 / 3, '⅔': 2 / 3, '⅛': 0.125, '⅜': 0.375, '⅝': 0.625, '⅞': 0.875 };
  const UNIT_ALIAS = { cup: 'cup', cups: 'cup', c: 'cup', tbsp: 'tbsp', tbs: 'tbsp', tablespoon: 'tbsp', tablespoons: 'tbsp', tsp: 'tsp', teaspoon: 'tsp', teaspoons: 'tsp', oz: 'oz', ounce: 'oz', ounces: 'oz', g: 'g', gram: 'g', grams: 'g', kg: 'kg', ml: 'ml', l: 'l', lb: 'lb', lbs: 'lb', pound: 'lb', pounds: 'lb' };
  const VOL = { cup: 1, tbsp: 1 / 16, tsp: 1 / 48, ml: 1 / 240, l: 1000 / 240 };
  const WT = { g: 1, kg: 1000, oz: 28.35, lb: 453.6 };
  const UNIT_LABEL = { serving: 'servings', each: 'each', g: 'g', oz: 'oz', lb: 'lb', cup: 'cup', tbsp: 'tbsp', tsp: 'tsp', ml: 'ml' };
  function parseQty(str) {
    let s = String(str || '').trim(); let m;
    if ((m = s.match(/^(\d+)?\s*([½¼¾⅓⅔⅛⅜⅝⅞])\s*(.*)$/))) return [(m[1] ? +m[1] : 0) + FRAC[m[2]], m[3]];
    if ((m = s.match(/^(\d+)\s+(\d+)\/(\d+)\s*(.*)$/))) return [+m[1] + m[2] / m[3], m[4]];
    if ((m = s.match(/^(\d+)\/(\d+)\s*(.*)$/))) return [m[1] / m[2], m[3]];
    if ((m = s.match(/^(\d+(?:\.\d+)?)\s*[–-]\s*(\d+(?:\.\d+)?)\s*(.*)$/))) return [(+m[1] + +m[2]) / 2, m[3]];
    if ((m = s.match(/^(\d+(?:\.\d+)?)\s*(.*)$/))) return [+m[1], m[2]];
    if ((m = s.match(/^(one|an?)\s+(.*)$/i))) return [1, m[2]];
    if (/^one$/i.test(s)) return [1, ''];
    return [1, s];
  }
  function parseServing(serving) {
    const [qty, rest] = parseQty(serving);
    const w = (rest.split(/\s+/)[0] || '').toLowerCase().replace(/[^a-z]/g, '');
    const unit = UNIT_ALIAS[w] || 'each';
    const noun = unit === 'each' ? (rest.split(/[\s(]+/)[0] || 'each') : unit;
    return { qty: qty || 1, unit, noun, rest };
  }
  function unitOptions(base) {
    if (!base) return ['serving'];
    const ps = parseServing(base.serving); const opts = ['serving'];
    if (ps.unit === 'each') opts.push('each');
    if (base.grams) { opts.push('g', 'oz'); if (VOL[ps.unit] != null) opts.push('cup', 'tbsp', 'tsp', 'ml'); }
    return opts;
  }
  function baseFor(ing) {
    const f = ing.foodId ? foodById.get(ing.foodId) : null;
    if (f) return { kind: 'food', id: f.id, name: f.name, serving: f.serving, mg: f.oxalateNum, grams: f.servingGrams, nut: f.nutrition, risk: f.riskLevel, disputed: f.disputed };
    const h = ing.harvardId ? harvById.get(ing.harvardId) : null;
    if (h) return { kind: 'harvard', id: h.id, name: hname(h), serving: h.serving, mg: h.mg, grams: null, nut: null, risk: foodRisk(h.mg) };
    return null;
  }
  const scaleNut = (nut, factor) => ({ kcal: nut.kcal * factor, protein: nut.protein * factor, fat: nut.fat * factor, carbs: nut.carbs * factor, fiber: nut.fiber * factor, calcium: nut.calcium * factor });
  function ingredientCalc(ing) {
    const base = baseFor(ing); const qty = Number(ing.qty) || 0;
    const manual = ing.manualMg != null && ing.manualMg !== '' && !isNaN(+ing.manualMg) ? +ing.manualMg : null;
    if (!base) return { base: null, mg: manual != null ? manual : 0, grams: null, nut: null, factor: null, source: manual != null ? 'manual' : 'estimated', problem: null };
    const ps = parseServing(base.serving); let factor = null;
    switch (ing.unit || 'serving') {
      case 'serving': factor = qty; break;
      case 'each': if (ps.unit === 'each') factor = qty / ps.qty; break;
      case 'g': case 'oz': case 'lb': if (base.grams) factor = (qty * WT[ing.unit]) / base.grams; break;
      case 'cup': case 'tbsp': case 'tsp': case 'ml': if (base.grams && VOL[ps.unit] != null) { const gPerCup = base.grams / (ps.qty * VOL[ps.unit]); factor = (qty * VOL[ing.unit] * gPerCup) / base.grams; } break;
      default: break;
    }
    if (factor == null) return { base, mg: manual != null ? manual : 0, grams: null, nut: null, factor: null, source: manual != null ? 'manual' : 'estimated', problem: 'This unit cannot be converted for this food; use servings or enter mg manually.' };
    const grams = base.grams ? factor * base.grams : null;
    const mg = manual != null ? manual : factor * base.mg;
    const nut = base.nut && grams != null ? scaleNut(base.nut, grams / 100) : null;
    return { base, mg, grams, nut, factor, source: manual != null ? 'manual' : base.kind === 'food' ? 'FOODS_DB' : 'HARVARD', problem: null };
  }
  function amountLabel(ing, calc) {
    const qty = fmtQty(Number(ing.qty) || 0); const u = ing.unit || 'serving';
    if (!calc.base) return ing.amount || qty;
    if (u === 'serving') return `${qty} × ${calc.base.serving}`;
    if (u === 'each') return `${qty} ${parseServing(calc.base.serving).noun}`;
    return `${qty} ${UNIT_LABEL[u] || u}`;
  }

  // ------------------------------------------------------------------ rendering helpers
  const link = (hash, cls, inner, attrs) => `<a href="${hash}" class="${cls}"${attrs || ''}>${inner}</a>`;
  function foodRow(f, q) {
    return link(`#/food/${f.id}`, 'food-row result-row', `
      <div class="grow"><div class="name">${q ? highlight(f.name, q) : esc(f.name)}${flags(f)}</div><div class="sub">${esc(f.serving)} · ${esc(f.category)}</div></div>
      <div class="val">${mgSpan(f.oxalateMg, f.riskLevel)}${badge(f.riskLevel)}</div>`);
  }
  function harvardRow(h, q) {
    return link(`#/harvard/${h.id}`, 'food-row harvard result-row', `
      <div class="grow"><div class="name">${q ? highlight(h.item, q) : esc(h.item)}</div><div class="sub">${esc(h.serving)} · ${esc(h.group)}${h.measured ? ' · measured' : ''}</div></div>
      <div class="val">${mgSpan(h.mg, foodRisk(h.mg))}<span class="badge badge-harvard">Harvard</span></div>`);
  }
  function recipeOx(r) {
    let total = 0; for (const i of r.ingredients || []) total += Number(i.oxalateMg) || 0;
    return { total: Math.round(total * 10) / 10, per: r.servings ? Math.round((total / r.servings) * 10) / 10 : 0 };
  }
  function recipeCard(r, q) {
    const ox = recipeOx(r); const risk = r.riskLevel || recipeRisk(ox.per);
    return link(`#/recipe/${r.id}`, 'recipe-card result-row', `
      <div class="row" style="justify-content:space-between;align-items:flex-start">
        <div class="grow"><div class="name">${q ? highlight(r.name, q) : esc(r.name)}</div>
          <div class="meta"><span>${esc(r.servings)} servings</span>${r.prepTime ? `<span>Prep ${esc(r.prepTime)}</span>` : ''}${r.cookTime ? `<span>Cook ${esc(r.cookTime)}</span>` : ''}<span class="mg ${riskClass(risk)}">${fmt(ox.per)} mg per serving</span></div>
          ${(r.tags || []).length ? `<div>${r.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>` : ''}
        </div>${badge(risk)}
      </div>
      ${r.nutrition ? `<div class="meta" style="margin-top:0.4rem;font-size:0.8rem;color:var(--muted)">${esc(r.nutrition.calories)} kcal · ${esc(r.nutrition.protein)} g protein · ${esc(r.nutrition.calcium)} mg calcium</div>` : ''}`);
  }
  function recipeRow(r) {
    const ox = recipeOx(r); const risk = r.riskLevel || recipeRisk(ox.per);
    return link(`#/recipe/${r.id}`, 'food-row', `
      <div class="grow"><div class="name">${esc(r.name)}</div><div class="sub">${esc(r.servings)} servings${r.nutrition && r.nutrition.calcium != null ? ` · ${esc(r.nutrition.calcium)} mg calcium` : ''}</div></div>
      <div class="val"><span class="mg ${riskClass(risk)}">${fmt(ox.per)} mg</span>${badge(risk)}</div>`);
  }
  function nutriGrid(n, extra) {
    if (!n) return '';
    const cell = (v, l) => `<div class="n"><b>${esc(v)}</b><span>${l}</span></div>`;
    return `<div class="nutri">${cell(fmt(n.kcal != null ? n.kcal : n.calories, 0), 'kcal')}${cell(fmt(n.protein, 1) + ' g', 'protein')}${cell(fmt(n.fat, 1) + ' g', 'fat')}${cell(fmt(n.carbs, 1) + ' g', 'carbs')}${cell(fmt(n.fiber, 1) + ' g', 'fiber')}${cell(fmt(n.calcium, 0) + ' mg', 'calcium')}${extra || ''}</div>`;
  }

  // ------------------------------------------------------------------ views & routing
  const VIEWS = ['home', 'foods', 'search', 'detail', 'recipes', 'builder', 'intake', 'guide', 'sources', 'more'];
  const TAB_FOR = { home: 'home', foods: 'foods', recipes: 'recipes', builder: 'recipes', intake: 'intake', guide: 'more', sources: 'more', more: 'more' };
  let current = { name: null, path: '' };
  function show(name, navKey) {
    for (const v of VIEWS) $('#view-' + v).classList.toggle('active', v === name);
    $$('.main-nav a').forEach((a) => a.classList.toggle('active', a.dataset.nav === navKey));
    $$('.tabbar a').forEach((a) => { const on = a.dataset.tab === TAB_FOR[navKey]; a.classList.toggle('active', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    $('main.container').classList.toggle('wide', name === 'recipes' || (name === 'home' && !$('#homeDash').hidden));
    document.title = 'Oxalate Guide';
  }
  function parseHash() {
    // Split before decoding so that encoded '&', '?' and '/' inside values (e.g. "Nuts & Seeds") survive.
    const raw = location.hash.replace(/^#/, '') || '/';
    const qi = raw.indexOf('?');
    const rawPath = qi >= 0 ? raw.slice(0, qi) : raw; const qs = qi >= 0 ? raw.slice(qi + 1) : '';
    const dec = (x) => { try { return decodeURIComponent(x); } catch (e) { return x; } };
    const params = {}; if (qs) for (const kv of qs.split('&')) { const i = kv.indexOf('='); const k = i >= 0 ? kv.slice(0, i) : kv; const v = i >= 0 ? kv.slice(i + 1) : ''; params[dec(k)] = dec(v.replace(/\+/g, ' ')); }
    const parts = rawPath.replace(/^\/+/, '').split('/').map(dec);
    const path = dec(rawPath);
    return { path, parts, params };
  }
  function route() {
    const { path, parts, params } = parseHash();
    const head = parts[0] || '';
    const arg = parts.slice(1).join('/');
    const input = $('#searchInput');
    if (head !== 'search') { input.value = ''; $('#searchWrap').classList.remove('has-value'); }
    const prev = current.name;
    current = { name: head, path };
    document.documentElement.classList.remove('rx-lock');
    try {
      if (head === '') renderHome(null), show('home', 'home');
      else if (head === 'list') renderHome(arg), show('home', 'home');
      else if (head === 'more') show('more', 'more');
      else if (head === 'foods') renderFoods(params), show('foods', 'foods');
      else if (head === 'search') { input.value = arg; $('#searchWrap').classList.toggle('has-value', !!arg); renderSearch(arg); show('search', null); }
      else if (head === 'food') renderFood(arg), show('detail', 'foods');
      else if (head === 'harvard') renderHarvard(arg), show('detail', 'foods');
      else if (head === 'recipes') renderRecipes(params, prev), show('recipes', 'recipes');
      else if (head === 'recipe') renderRecipe(arg), show('detail', 'recipes');
      else if (head === 'builder') renderBuilder(arg), show('builder', 'builder');
      else if (head === 'guide') show('guide', 'guide');
      else if (head === 'intake') renderIntake(), show('intake', 'intake');
      else if (head === 'sources') renderSources(), show('sources', 'sources');
      else { location.hash = '#/'; return; }
    } catch (e) { console.error(e); $('#view-detail').innerHTML = `<div class="empty">Something went wrong rendering this page.<br><code>${esc(e.message)}</code></div>`; show('detail', null); }
    if (head !== 'search') window.scrollTo(0, 0);
  }
  function goBack() { if (history.length > 1) history.back(); else location.hash = '#/'; }
  const backBtn = () => `<button class="back" type="button" data-back>&larr; Back</button>`;

  // ------------------------------------------------------------------ home
  const QUICK = ['arugula', 'kale', 'bok-choy', 'broccoli', 'romaine-lettuce', 'cabbage', 'lentils-boiled', 'black-beans-boiled', 'chickpeas', 'black-eyed-peas', 'soft-tofu-calcium-set', 'green-peas-frozen-cooked', 'pistachios', 'walnuts', 'pumpkin-seeds', 'flaxseeds', 'sunflower-seeds-dried', 'white-rice-long-grain', 'oats-oatmeal', 'barley-cooked-pearled', 'raspberries', 'strawberries', 'pomegranate', 'apples', 'coffee-brewed', 'fortified-oat-milk', 'fortified-oj', 'mushrooms-any-variety', 'cauliflower', 'winter-squash', 'rice-noodles', 'coconut-dried', 'lemon-water'];
  // The three home lists. The full list views (#/list/safest, #/list/calcium, #/list/limit) and the home previews both read from here.
  let HOME_LISTS = null;
  function homeLists() {
    if (HOME_LISTS) return HOME_LISTS;
    const safest = QUICK.map((id) => foodById.get(id)).filter(Boolean);
    const ca = FOODS.filter((f) => f.calciumInfo && f.calciumInfo.absorbableCa).map((f) => ({ f, abs: parseFloat(String(f.calciumInfo.absorbableCa).replace(/[^0-9.]/g, '')) || 0 })).filter((x) => x.abs > 0 && riskLabel(x.f.riskLevel) === 'LOW').sort((a, b) => b.abs - a.abs);
    const extraCa = [{ id: 'soft-tofu-calcium-set', name: 'Calcium-set tofu', serving: '½ cup', totalCa: '253–683', abs: '~30%', usable: '78–212', ox: '10.6 mg oxalate' }, { id: 'fortified-oj', name: 'Fortified orange juice', serving: '1 cup', totalCa: '~350', abs: '~37%', usable: '~130', ox: '1.5 mg oxalate + citrate' }];
    const calcium = extraCa.concat(ca.map(({ f }) => { const c = f.calciumInfo; return { id: f.id, name: f.name, serving: c.serving, totalCa: c.totalCa, abs: c.absorption, usable: c.absorbableCa, ox: `${f.oxalateMg} mg oxalate` }; }));
    const limit = FOODS.slice().sort((a, b) => b.oxalateNum - a.oxalateNum).slice(0, 10);
    HOME_LISTS = { safest, calcium, limit };
    return HOME_LISTS;
  }
  const catCount = (c) => FOODS.filter((f) => f.category === c).length;
  function fillHomeLists() {
    const qs = $('#quickStart'); if (qs.dataset.done) return;
    const L = homeLists();
    qs.innerHTML = L.safest.map((f) => link(`#/food/${f.id}`, 'quick-card', `<div><div class="name">${esc(f.name)}</div><div class="sub">${esc(f.serving)}</div></div>${mgSpan(f.oxalateMg, f.riskLevel)}`)).join('');
    $('#calciumGrid').innerHTML = L.calcium.map((c) => link(`#/food/${c.id}`, 'ca-card', `<div class="name">${esc(c.name)}</div><div class="stats"><span><b>${esc(c.totalCa)} mg</b> Ca</span><span><b>${esc(c.abs)}</b> absorbed</span><span>${esc(c.usable)} mg usable</span></div><div class="ox">${esc(c.serving)} · ${esc(c.ox)}</div>`)).join('');
    $('#avoidList').innerHTML = L.limit.map((f) => foodRow(f)).join('');
    $('#homeCats').innerHTML = CATEGORIES.map((c) => `<a class="chip" href="#/foods?cat=${encodeURIComponent(c)}">${esc(c)} <span class="muted">${catCount(c)}</span></a>`).join('');
    $('#changedList').innerHTML = FOODS.filter((f) => f.starred).sort((a, b) => a.name.localeCompare(b.name)).map((f) => foodRow(f)).join('');
    qs.dataset.done = '1';
  }
  // Pillar text and the "changed" description are written once, in index.html (#/list/pillars, #/list/changed). Home reads them from there.
  function pillarItems() {
    return $$('#view-home .home-sec[data-sec="pillars"] ol li').map((li) => {
      const b = li.querySelector('b'); const title = b ? b.textContent.replace(/:\s*$/, '') : '';
      const rest = (b ? li.textContent.slice(b.textContent.length) : li.textContent).trim();
      return { title, detail: rest.charAt(0).toUpperCase() + rest.slice(1) };
    });
  }
  const homeTargetLine = (m) => { const t = I.targets[m.k]; return Array.isArray(t) ? `Aim for ${fmtN(t[0])} to ${fmtN(t[1])} ${m.unit}` : `Stay under ${fmtN(t)} ${m.unit}`; };
  function paintHomeDash() {
    ensureIntake(); const day = I.days[todayIso()] || {};
    const nice = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
    const latest = RECIPES.slice().sort((a, b) => (b.dateAdded || '').localeCompare(a.dateAdded || '') || a.name.localeCompare(b.name)).slice(0, 3);
    const L = homeLists();
    const task = (href, ic, title, sub) => `<a class="task-card" href="${href}">${ic}<span class="t">${title}</span><span class="s">${sub}</span></a>`;
    const pv = (id, name, sub, val, cls) => `<a class="pv-row" href="#/food/${esc(id)}"><span class="grow"><span class="name">${esc(name)}</span><span class="sub">${esc(sub)}</span></span><span class="pv-val ${cls}">${esc(val)}</span></a>`;
    const listCard = (sec, title, desc, rows, n, noun) => `<section class="card list-card" aria-labelledby="hl-${sec}"><h3 id="hl-${sec}">${title}</h3><p class="desc">${desc}</p>${rows}<a class="pv-more" href="#/list/${sec}">See all ${n} ${noun}</a></section>`;
    const changedDesc = ($('#view-home .home-sec[data-sec="changed"] .subtitle') || {}).textContent || '';
    $('#homeDash').innerHTML = `
      <div class="home-top">
        <section class="home-intro">
          <div>
            <h1>Vegan oxalate reference</h1>
            <p class="lead">Look up the oxalate in a food, find low-oxalate recipes, and build your own recipes with oxalate and nutrition totals.</p>
          </div>
          <div class="task-cards">
            ${task('#/foods', ICON.search, 'Look up a food', `${FOODS.length} foods, plus ${HARV.length} items from the Harvard table`)}
            ${task('#/recipes', ICON.book, 'Find a recipe', `${RECIPES.length} recipes, each with oxalate per serving`)}
            ${task('#/builder', ICON.plus, 'Build a recipe', 'Add ingredients and get oxalate and nutrition totals')}
          </div>
          <p class="src-note">Values come from the Harvard T.H. Chan 2023 oxalate table and the OHF list. <a href="#/sources">Sources and updates</a></p>
        </section>
        <section class="card today-card" aria-labelledby="todayH">
          <div class="home-h"><h2 id="todayH">Today</h2><span class="date">${esc(nice)}</span></div>
          ${dayEmpty(day) ? '<p class="today-empty">Nothing logged yet today.</p>' : ''}
          <div class="meters">${METRICS.map((m) => meterTile(m, day[m.k], homeTargetLine(m))).join('')}</div>
          <a class="btn primary block" href="#/intake">${ICON.plus}Log food or drink</a>
        </section>
      </div>

      <section class="home-block" aria-labelledby="listsH">
        <h2 id="listsH">Start with these lists</h2>
        <div class="list-cards">
          ${listCard('safest', 'Safest everyday foods', 'Low-oxalate staples for every day. Most are under 10 mg per serving.', L.safest.slice(0, 4).map((f) => pv(f.id, f.name, f.serving, mgText(f.oxalateMg), 'low')).join(''), L.safest.length, 'foods')}
          ${listCard('calcium', 'Top vegan calcium sources', 'Sorted by absorbable calcium per serving.', L.calcium.slice(0, 4).map((c) => pv(c.id, c.name, `${c.serving} · ${c.ox}`, `${c.usable} mg usable`, 'ca')).join(''), L.calcium.length, 'sources')}
          ${listCard('limit', 'Foods to avoid or strictly limit', 'The highest-oxalate foods in the curated list.', L.limit.slice(0, 4).map((f) => pv(f.id, f.name, f.serving, mgText(f.oxalateMg), 'vhigh')).join(''), L.limit.length, 'foods')}
        </div>
      </section>

      <section class="card pillar-card" aria-labelledby="pillarsH">
        <div class="home-h"><h2 id="pillarsH">Five pillars of stone prevention, ranked by evidence</h2><a class="more" href="#/guide">Read the full guide</a></div>
        <ol class="pillar-grid">${pillarItems().map((p, i) => `<li><span class="n" aria-hidden="true">${i + 1}</span><span class="t">${esc(p.title)}</span><span class="d">${esc(p.detail)}</span></li>`).join('')}</ol>
      </section>

      <div class="home-bottom">
        <section class="home-col" aria-labelledby="newRecH">
          <div class="home-h"><h2 id="newRecH">New recipes</h2><a class="more" href="#/recipes">All ${RECIPES.length} recipes</a></div>
          <div class="food-list">${latest.map(recipeRow).join('')}</div>
        </section>
        <section class="home-col" aria-labelledby="catsH">
          <h2 id="catsH">Browse foods by category</h2>
          <div class="cat-chips">${CATEGORIES.map((c) => `<a class="cat-chip" href="#/foods?cat=${encodeURIComponent(c)}">${esc(c)} <span class="n">${catCount(c)}</span></a>`).join('')}</div>
          <a class="changed-link" href="#/list/changed"><span class="name">Values that changed with new data</span><span class="sub">${esc(changedDesc)}</span></a>
        </section>
      </div>`;
  }
  function renderHome(sec) {
    fillHomeLists();
    const secs = $$('.home-sec', $('#view-home')); const known = sec && secs.some((el) => el.dataset.sec === sec);
    secs.forEach((el) => el.classList.toggle('active', known && el.dataset.sec === sec));
    $('#homeDash').hidden = !!known;
    if (!known) paintHomeDash();
  }

  // ------------------------------------------------------------------ foods list
  function renderFoods(params) {
    const cat = params.cat || ''; const risk = params.risk || 'all'; const sort = params.sort || 'oxalate';
    let list = FOODS.slice();
    if (cat) list = list.filter((f) => f.category === cat);
    if (risk !== 'all') list = list.filter((f) => riskLabel(f.riskLevel) === risk);
    if (sort === 'oxalate') list.sort((a, b) => a.oxalateNum - b.oxalateNum || a.name.localeCompare(b.name));
    else if (sort === 'oxalate-desc') list.sort((a, b) => b.oxalateNum - a.oxalateNum);
    else if (sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name));
    else if (sort === 'calcium') list.sort((a, b) => ((b.nutrition && b.servingGrams ? (b.nutrition.calcium * b.servingGrams) / 100 : 0) - (a.nutrition && a.servingGrams ? (a.nutrition.calcium * a.servingGrams) / 100 : 0)));
    const mk = (k, v) => { const p = Object.assign({}, params); if (v) p[k] = v; else delete p[k]; const qs = Object.entries(p).map(([a, b]) => `${encodeURIComponent(a)}=${encodeURIComponent(b)}`).join('&'); return '#/foods' + (qs ? '?' + qs : ''); };
    $('#view-foods').innerHTML = `
      <div class="list-head"><h1>Foods</h1><span class="count">${list.length === FOODS.length ? `${FOODS.length} foods` : `${list.length} of ${FOODS.length} foods`}</span></div>
      <div class="filter-bar">
        <label class="sr-only" for="catSel">Category</label>
        <select id="catSel" class="sel"><option value="">All categories</option>${CATEGORIES.map((c) => `<option value="${esc(c)}"${cat === c ? ' selected' : ''}>${esc(c)}</option>`).join('')}</select>
        <label class="sr-only" for="sortSel">Sort</label>
        <select id="sortSel" class="sel"><option value="oxalate"${sort === 'oxalate' ? ' selected' : ''}>Lowest oxalate</option><option value="oxalate-desc"${sort === 'oxalate-desc' ? ' selected' : ''}>Highest oxalate</option><option value="name"${sort === 'name' ? ' selected' : ''}>Name, A to Z</option><option value="calcium"${sort === 'calcium' ? ' selected' : ''}>Most calcium</option></select>
      </div>
      <div class="chips scroll" role="group" aria-label="Risk level">${['all', 'LOW', 'MODERATE', 'HIGH', 'VERY HIGH'].map((r) => link(mk('risk', r === 'all' ? '' : r), 'chip' + (risk === r ? ' active' : ''), r === 'all' ? 'All' : riskWord(r))).join('')}</div>
      <div class="food-list mt-s">${list.map((f) => foodRow(f)).join('') || '<div class="empty">No foods match these filters.</div>'}</div>
      <p class="note mt">Search also covers the full ${HARV.length}-row Harvard table.${list.some((f) => f.starred) ? ' ★ Classification changed with the Harvard 2023 measurements or the Sept 2026 research check.' : ''}</p>`;
    $('#sortSel').addEventListener('change', (e) => { location.hash = mk('sort', e.target.value === 'oxalate' ? '' : e.target.value); });
    $('#catSel').addEventListener('change', (e) => { location.hash = mk('cat', e.target.value); });
  }

  // ------------------------------------------------------------------ search
  function renderSearch(q) {
    const v = $('#view-search');
    if (!q || !q.trim()) { v.innerHTML = '<div class="empty">Type a food, ingredient or recipe name.</div>'; return; }
    const res = search(q);
    const section = (title, items, renderFn, key, note) => {
      if (!items.length) return '';
      const limit = 25; const more = items.length > limit;
      return `<div class="results-section"><h2>${title} <span class="count">${items.length}</span></h2>${note ? `<p class="subtitle">${note}</p>` : ''}
        <div class="${key === 'recipes' ? 'recipe-grid' : 'food-list'}" data-group="${key}">${items.slice(0, limit).map((x) => renderFn(x.e.obj, q)).join('')}</div>
        ${more ? `<button class="btn sm show-more" type="button" data-more="${key}">Show all ${items.length}</button>` : ''}</div>`;
    };
    const total = res.foods.length + res.recipes.length + res.harvard.length;
    if (!total) {
      v.innerHTML = `<div class="empty"><p><b>No results for “${esc(q)}”.</b></p><p class="small">Try a simpler word (for example “bean” instead of “cannellini beans”), a different spelling, or browse the <a href="#/foods">food list</a>. Foods missing from the database can be added; see <a href="#/sources">Sources &amp; Updates</a>.</p></div>`;
      return;
    }
    v.innerHTML = `<p class="subtitle" style="margin-top:0.5rem">${total} results for “${esc(q)}”. Press Enter to open the first one.</p>` +
      section('Foods', res.foods, foodRow, 'foods') +
      section('Recipes', res.recipes, recipeCard, 'recipes', 'Matches on recipe name, tags or ingredients.') +
      section('Harvard table', res.harvard, harvardRow, 'harvard', 'Raw rows from the Harvard Nov 2023 table, including brand-name and non-vegan items.');
    $$('[data-more]', v).forEach((btn) => btn.addEventListener('click', () => {
      const key = btn.dataset.more; const items = res[key]; const wrap = $(`[data-group="${key}"]`, v);
      wrap.innerHTML = items.map((x) => (key === 'foods' ? foodRow : key === 'recipes' ? recipeCard : harvardRow)(x.e.obj, q)).join(''); btn.remove();
    }));
  }
  let searchTimer = null;
  function onSearchInput() {
    const q = $('#searchInput').value; $('#searchWrap').classList.toggle('has-value', !!q);
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      const target = q.trim() ? '#/search/' + encodeURIComponent(q.trim()) : (current.name === 'search' ? '#/' : location.hash);
      if (current.name === 'search') history.replaceState(null, '', target), route(); else if (q.trim()) location.hash = target;
    }, 80);
  }
  function onSearchKey(e) {
    if (e.key === 'Escape') { $('#searchInput').value = ''; $('#searchWrap').classList.remove('has-value'); if (current.name === 'search') location.hash = '#/'; $('#searchInput').blur(); return; }
    if (current.name !== 'search') return;
    const rows = $$('.result-row', $('#view-search')); if (!rows.length) return;
    const idx = rows.findIndex((r) => r.classList.contains('kb'));
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault(); const next = e.key === 'ArrowDown' ? Math.min(idx + 1, rows.length - 1) : Math.max(idx - 1, 0);
      rows.forEach((r) => r.classList.remove('kb')); rows[next].classList.add('kb'); rows[next].scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter') { e.preventDefault(); (rows[idx >= 0 ? idx : 0]).click(); }
  }

  // ------------------------------------------------------------------ food detail
  function relatedHarvard(f) {
    const q = f.name.replace(/\(.*?\)/g, '').split(/[,/]/)[0];
    const res = search(q, 6).harvard.filter((x) => x.s >= 44).map((x) => x.e.obj);
    const alias = (f.aliases || []).slice(0, 2).flatMap((a) => search(a, 3).harvard.filter((x) => x.s >= 60).map((x) => x.e.obj));
    return uniq(res.concat(alias)).slice(0, 6);
  }
  function servingNutrition(f) { return f.nutrition && f.servingGrams ? scaleNut(f.nutrition, f.servingGrams / 100) : null; }
  function renderFood(id) {
    const f = foodById.get(id); const v = $('#view-detail');
    if (!f) { v.innerHTML = `${backBtn()}<div class="empty">Food not found.</div>`; return; }
    document.title = f.name + ' · Oxalate Guide';
    const risk = f.riskLevel; const sn = servingNutrition(f);
    const used = RECIPES.filter((r) => (r.ingredients || []).some((i) => i.foodId === f.id));
    const related = FOODS.filter((x) => x.category === f.category && x.id !== f.id).sort((a, b) => a.oxalateNum - b.oxalateNum).slice(0, 8);
    const hrows = relatedHarvard(f);
    const srcLine = `<p class="note src-line">Source: ${esc(f.source)}${f.measured ? ' · directly measured by Harvard' : ''}${(f.aliases || []).length ? ' · also called ' + esc(f.aliases.join(', ')) : ''}</p>`;
    let html = `${backBtn()}
      <div class="detail-head">
        <h1>${esc(f.name)}${flags(f)}</h1>
        <div class="meta">${esc(f.category)} · ${esc(f.serving)}${f.servingGrams ? ` (${f.servingGrams} g)` : ''}</div>
        <div class="stats three">
          <div class="stat tint-${riskClass(risk)}"><div class="v mg ${riskClass(risk)}">${esc(mgText(f.oxalateMg))}</div><div class="l">Oxalate</div></div>
          <div class="stat tint-${riskClass(risk)}"><div class="v mg ${riskClass(risk)}">${riskWord(risk)}</div><div class="l">Risk level</div></div>
          <div class="stat"><div class="v">${sn ? fmtN(sn.calcium, 0) + ' mg' : '–'}</div><div class="l">Calcium</div></div>
        </div>
        <div class="actions"><button class="btn primary" type="button" data-log="food:${f.id}">${ICON.plus}Add to today</button><a class="btn" href="#/builder?add=${f.id}">Add to recipe</a></div>
      </div>`;
    if (f.disputed) html += `<div class="section callout warn"><h3>Sources disagree on this food</h3><p>${esc(f.notes)}</p>${srcLine}</div>`;
    else if (f.notes) html += `<div class="section ${riskLabel(risk) === 'VERY HIGH' ? 'callout danger' : ''}"><h3>Notes for stone formers</h3><p>${esc(f.notes)}</p>${srcLine}</div>`;
    else html += `<div class="section">${srcLine}</div>`;
    if (f.starred) html += `<div class="section callout"><p class="small">★ The classification of this food changed with newer data (Harvard Nov 2023 measurements or the Sept 2026 research check). See the changelog under Sources &amp; Updates.</p></div>`;
    if (f.preparation) html += `<div class="section"><h3>Preparation tips</h3><p>${esc(f.preparation)}</p></div>`;
    if (sn) html += `<div class="section"><h3>Nutrition per serving <span class="muted small">(${esc(f.serving)}, ${f.servingGrams} g; USDA, approximate)</span></h3>${nutriGrid(sn)}</div>`;
    if (f.swapTo && f.swapTo.length) html += `<div class="section"><h3>Try instead</h3>${f.swapTo.map((s) => `<div class="swap"><div><div><b>${esc(s.swapTo)}</b></div><div class="why">${esc(s.why)}</div></div><div class="mg low">${esc(s.swapToOx)} mg</div></div>`).join('')}</div>`;
    if (f.replaces && f.replaces.length) html += `<div class="section"><h3>Good substitute for</h3>${f.replaces.map((s) => `<div class="swap"><div><div><b>${esc(s.insteadOf)}</b></div><div class="why">${esc(s.why)}</div></div><div class="mg high">${esc(s.insteadOfOx)} mg</div></div>`).join('')}</div>`;
    if (f.calciumInfo) { const c = f.calciumInfo; html += `<div class="section"><h3>Calcium</h3><div class="tbl-wrap"><table class="tbl"><tr><th>Serving</th><th>Total Ca</th><th>Absorption</th><th>Absorbable Ca</th></tr><tr><td>${esc(c.serving)}</td><td>${esc(c.totalCa)} mg</td><td>${esc(c.absorption)}</td><td>${esc(c.absorbableCa)} mg</td></tr></table></div>${c.notes ? `<p class="note mt">${esc(c.notes)}</p>` : ''}</div>`; }
    if (hrows.length) html += `<div class="section"><h3>Harvard table rows for comparison</h3><p class="note mb">Raw entries from the Nov 2023 Harvard table that match this food's name. Differences from the curated value above show the spread between sources and preparations.</p><div class="food-list">${hrows.map((h) => harvardRow(h)).join('')}</div></div>`;
    if (used.length) html += `<div class="section"><h3>Used in recipes</h3><div class="recipe-grid">${used.map((r) => recipeCard(r)).join('')}</div></div>`;
    if (related.length) html += `<div class="section"><h3>Other ${esc(f.category)}, lowest first</h3><div class="food-list">${related.map((r) => foodRow(r)).join('')}</div><p class="mt"><a href="#/foods?cat=${encodeURIComponent(f.category)}">All ${esc(f.category)} &rarr;</a></p></div>`;
    v.innerHTML = html;
  }
  function renderHarvard(id) {
    const h = harvById.get(id); const v = $('#view-detail');
    if (!h) { v.innerHTML = `${backBtn()}<div class="empty">Row not found.</div>`; return; }
    document.title = hname(h) + ' · Harvard table';
    const risk = foodRisk(h.mg);
    const curated = search(hname(h).split(',')[0], 5).foods.filter((x) => x.s >= 44).map((x) => x.e.obj);
    const group = HARV.filter((x) => x.group === h.group && x.id !== h.id).sort((a, b) => a.mg - b.mg);
    v.innerHTML = `${backBtn()}
      <div class="detail-head">
        <h1>${esc(hname(h))} <span class="badge badge-harvard">Harvard table</span></h1>
        <div class="meta">${esc(h.group)} · Harvard T.H. Chan oxalate table, posted ${esc(HMETA.posted || 'Nov 2023')} · ${h.measured ? 'directly measured' : 'calculated value (not directly measured)'}</div>
        <div class="stats three">
          <div class="stat tint-${riskClass(risk)}"><div class="v mg ${riskClass(risk)}">${fmt(h.mg)} mg</div><div class="l">Oxalate</div></div>
          <div class="stat tint-${riskClass(risk)}"><div class="v mg ${riskClass(risk)}">${riskWord(risk)}</div><div class="l">Risk level</div></div>
          <div class="stat"><div class="v">${esc(h.serving)}</div><div class="l">Serving</div></div>
        </div>
        <div class="actions"><button class="btn primary" type="button" data-log="harvard:${h.id}">${ICON.plus}Add to today</button><a class="btn" href="#/builder?addh=${h.id}">Add to recipe</a></div>
      </div>
      <div class="section"><p class="note">Harvard rows carry only the oxalate value and serving. No nutrition or preparation notes are attached; the recipe builder can scale them by number of servings only. Brand-name and animal foods appear here for completeness.</p></div>
      ${curated.length ? `<div class="section"><h3>Curated entries for this food</h3><div class="food-list">${curated.map((f) => foodRow(f)).join('')}</div></div>` : ''}
      <div class="section"><h3>Other ${esc(h.group)} rows, lowest first</h3><div class="food-list">${group.slice(0, 60).map((x) => harvardRow(x)).join('')}</div></div>`;
  }

  // ------------------------------------------------------------------ recipes
  // Presentation config for the recipe index. Nothing here is stored in data/recipes.js.
  // Tag to filter group. A tag that is not listed lands in "Other", so a new tag is never hidden.
  const TAG_GROUP = {
    appetizer: 'dish', bowl: 'dish', dessert: 'dish', dip: 'dish', snack: 'dish', soup: 'dish',
    'high-calcium': 'diet', 'high-protein': 'diet', 'nut-free': 'diet', 'oil-free': 'diet',
    basics: 'method', cultured: 'method', 'from-scratch': 'method', 'slow-cooker': 'method', 'tofu-making': 'method',
    holiday: 'occasion', 'meal-prep': 'occasion', quick: 'occasion',
  };
  const RX_GROUPS = [['risk', 'Oxalate per serving'], ['dish', 'Dish type'], ['diet', 'Nutrition and diet'], ['time', 'Time'], ['method', 'Method'], ['occasion', 'Occasion and planning'], ['other', 'Other']];
  const RX_TIME = [['quick', 'Cook 30 min or less'], ['noprep', 'No advance prep']];
  const RX_SORTS = [['ox', 'Lowest oxalate'], ['calcium', 'Highest calcium'], ['protein', 'Highest protein'], ['kcal', 'Fewest calories'], ['new', 'Newest'], ['az', 'A to Z']];
  const RX_RISKS = ['LOW', 'MODERATE', 'HIGH', 'VERY HIGH'];
  // "from-scratch" -> "From scratch"; "-free" tags keep the hyphen ("Nut-free").
  const tagLabel = (t) => { const x = /-free$/.test(t) ? t : String(t).replace(/-/g, ' '); return x.charAt(0).toUpperCase() + x.slice(1); };
  // First duration in a time string, in minutes: "45 min + 15 min press" -> 45, "1 hr" -> 60.
  const firstMinutes = (str) => { const m = /(\d+(?:\.\d+)?)\s*(hours?|hrs?|h|minutes?|mins?|m)\b/i.exec(String(str || '')); return m ? (/^h/i.test(m[2]) ? +m[1] * 60 : +m[1]) : null; };
  const numOrNull = (v) => (v == null || v === '' || isNaN(+v) ? null : +v);
  // Derived per-recipe values, computed once at load.
  const RX_META = new Map(RECIPES.map((r) => {
    const ox = recipeOx(r); const n = r.nutrition || {}; const cook = firstMinutes(r.cookTime);
    return [r.id, { per: ox.per, risk: riskLabel(r.riskLevel || recipeRisk(ox.per)), quick: cook != null && cook <= 30, noprep: !/hour|plus/i.test(String(r.prepTime || '')), calcium: numOrNull(n.calcium), protein: numOrNull(n.protein), kcal: numOrNull(n.calories != null ? n.calories : n.kcal) }];
  }));
  const RX_TAGS = uniq(RECIPES.flatMap((r) => r.tags || [])).sort();
  const rxEmpty = () => ({ risk: new Set(), tags: new Set(), time: new Set(), sort: 'ox' });
  let RX = rxEmpty();
  function rxFromParams(p) {
    const st = rxEmpty(); const list = (v) => String(v || '').split(',').map((x) => x.trim()).filter(Boolean);
    for (const r of list(p.risk)) { const R = r.toUpperCase(); if (RX_RISKS.includes(R)) st.risk.add(R); }
    for (const t of list(p.tags).concat(list(p.tag))) if (RX_TAGS.includes(t)) st.tags.add(t); // "tag" is the older single-tag link format
    for (const t of list(p.time)) if (RX_TIME.some(([k]) => k === t)) st.time.add(t);
    if (RX_SORTS.some(([k]) => k === p.sort)) st.sort = p.sort;
    return st;
  }
  const rxActive = (st) => st.risk.size + st.tags.size + st.time.size;
  function rxHash(st) {
    const enc = (set) => Array.from(set).map(encodeURIComponent).join(',');
    const q = []; if (st.risk.size) q.push('risk=' + enc(st.risk)); if (st.tags.size) q.push('tags=' + enc(st.tags)); if (st.time.size) q.push('time=' + enc(st.time)); if (st.sort !== 'ox') q.push('sort=' + st.sort);
    return '#/recipes' + (q.length ? '?' + q.join('&') : '');
  }
  // Oxalate levels combine with OR. Every tag and time option must match (AND). The two sets combine with AND.
  function rxPass(r, st) {
    const m = RX_META.get(r.id);
    if (st.risk.size && !st.risk.has(m.risk)) return false;
    for (const t of st.tags) if (!(r.tags || []).includes(t)) return false;
    for (const t of st.time) if (!m[t]) return false;
    return true;
  }
  // Count beside an option: the size of the list if that option were on, given the other filters. An oxalate level is counted as if it were the only level on.
  function rxCount(kind, key) {
    const st = { risk: kind === 'risk' ? new Set([key]) : RX.risk, tags: kind === 'tags' ? new Set(RX.tags).add(key) : RX.tags, time: kind === 'time' ? new Set(RX.time).add(key) : RX.time };
    return RECIPES.filter((r) => rxPass(r, st)).length;
  }
  function rxOptions() {
    const risks = RX_RISKS.filter((r) => r !== 'VERY HIGH' || RECIPES.some((x) => RX_META.get(x.id).risk === r));
    const byGroup = { risk: risks.map((r) => ({ kind: 'risk', key: r, label: riskWord(r) })), time: RX_TIME.map(([k, l]) => ({ kind: 'time', key: k, label: l })) };
    for (const t of RX_TAGS) { const gid = TAG_GROUP[t] || 'other'; (byGroup[gid] = byGroup[gid] || []).push({ kind: 'tags', key: t, label: tagLabel(t) }); }
    return RX_GROUPS.map(([id, title]) => ({ id, title, options: byGroup[id] || [] })).filter((gr) => gr.options.length);
  }
  const rxChipLabel = (o) => (o.kind === 'risk' ? `${o.label} oxalate` : o.label);
  const RX_SORTERS = {
    ox: (a, b) => a.m.per - b.m.per,
    calcium: (a, b) => (b.m.calcium == null ? -1 : b.m.calcium) - (a.m.calcium == null ? -1 : a.m.calcium),
    protein: (a, b) => (b.m.protein == null ? -1 : b.m.protein) - (a.m.protein == null ? -1 : a.m.protein),
    kcal: (a, b) => (a.m.kcal == null ? Infinity : a.m.kcal) - (b.m.kcal == null ? Infinity : b.m.kcal),
    new: (a, b) => (b.r.dateAdded || '').localeCompare(a.r.dateAdded || ''),
    az: () => 0,
  };
  function rxResults() {
    return RECIPES.filter((r) => rxPass(r, RX)).map((r) => ({ r, m: RX_META.get(r.id) })).sort((a, b) => RX_SORTERS[RX.sort](a, b) || a.r.name.localeCompare(b.r.name)).map((x) => x.r);
  }
  function rxCard(r) {
    const m = RX_META.get(r.id); const cls = riskClass(m.risk);
    const stat = (l, v, u) => `<div><dt>${l}</dt><dd>${v == null ? '–' : esc(fmt(v)) + (u ? ' ' + u : '')}</dd></div>`;
    const line1 = [`${esc(r.servings)} serving${+r.servings === 1 ? '' : 's'}`, r.cookTime ? `Cook ${esc(r.cookTime)}` : ''].filter(Boolean).join(' · ');
    return `<article class="panel rx-card">
      <h3><a href="#/recipe/${esc(r.id)}">${esc(r.name)}</a></h3>
      <div class="rx-ox"><div class="rx-ox-row"><span class="mg rx-mg ${cls}">${fmt(m.per)} mg</span>${badge(m.risk)}</div><span class="cap">oxalate per serving</span></div>
      <dl class="rx-stats">${stat('Calcium', m.calcium, 'mg')}${stat('Protein', m.protein, 'g')}${stat('Calories', m.kcal, '')}</dl>
      <div class="rx-meta"><div>${line1}</div>${r.prepTime ? `<div>Prep ${esc(r.prepTime)}</div>` : ''}</div>
      ${(r.tags || []).length ? `<div class="rx-tags">${r.tags.map((t) => `<button type="button" class="rx-tag" data-rx-tag="${esc(t)}" data-fk="tag:${esc(r.id)}:${esc(t)}" aria-pressed="${RX.tags.has(t)}">${esc(tagLabel(t))}</button>`).join('')}</div>` : ''}
    </article>`;
  }
  function renderRecipes(params, cameFrom) {
    // The hash query is the source of truth. A bare #/recipes reached from another page brings back this session's filters and sort.
    if (Object.keys(params).length || cameFrom === 'recipes' || cameFrom == null) RX = rxFromParams(params);
    else if (rxActive(RX) || RX.sort !== 'ox') history.replaceState(null, '', rxHash(RX));
    const v = $('#view-recipes');
    v.innerHTML = `
      <div class="rx-head">
        <div><h1>Recipes</h1><p class="subtitle">Pick any mix of filters. Each one narrows the list. To search by ingredient, use the search bar.</p></div>
        <a class="btn primary" href="#/builder">${ICON.plus}New recipe</a>
      </div>
      <div class="rx-layout">
        <aside class="panel rx-panel" id="rxPanel" aria-label="Recipe filters">
          <div class="rx-panel-head"><h2 id="rxPanelH">Filters</h2><button type="button" class="link-btn" id="rxClear" data-rx-clear data-fk="clear" hidden>Clear all</button><button type="button" class="rx-close" id="rxClose" aria-label="Close filters">${ICON.x}</button></div>
          <div class="rx-groups">${rxOptions().map((gr) => `<fieldset class="rx-group"><legend>${esc(gr.title)}</legend>${gr.options.map((o) => `<label class="rx-opt"><input type="checkbox" data-kind="${o.kind}" data-key="${esc(o.key)}"><span class="l">${esc(o.label)}</span><span class="c"><span data-c></span><span class="sr-only"> recipes</span></span></label>`).join('')}</fieldset>`).join('')}</div>
          <div class="rx-panel-foot"><button type="button" class="btn primary block" id="rxDone"></button></div>
        </aside>
        <section class="rx-results" aria-label="Results">
          <button type="button" class="btn rx-open" id="rxOpen" aria-haspopup="dialog">${ICON.filter}<span id="rxOpenText">Filters</span></button>
          <div class="rx-bar">
            <div id="rxCount" aria-live="polite" tabindex="-1"></div>
            <label class="rx-sort">Sort by <select id="rxSort">${RX_SORTS.map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}</select></label>
          </div>
          <div class="rx-chips" id="rxChips" hidden></div>
          <div class="rx-empty" id="rxEmptyMsg" hidden>No recipes match this mix of filters. Remove a filter above, or <button type="button" class="link-btn inline" data-rx-clear data-fk="clear-empty">clear them all</button>.</div>
          <div class="rx-grid" id="rxGrid"></div>
        </section>
      </div>`;
    document.documentElement.classList.remove('rx-lock');
    paintRx();
    if (!v.dataset.bound) { bindRecipes(v); v.dataset.bound = '1'; }
  }
  // Update the panel in place (so focus and scroll stay put) and redraw the count, chips and cards.
  function paintRx() {
    const v = $('#view-recipes'); const list = rxResults(); const n = rxActive(RX); const chips = [];
    const ae = document.activeElement; const fk = ae && v.contains(ae) ? ae.dataset.fk : null;
    const groups = rxOptions(); const opt = new Map(groups.flatMap((gr) => gr.options).map((o) => [o.kind + ':' + o.key, o]));
    for (const cb of $$('.rx-opt input', v)) {
      const kind = cb.dataset.kind; const key = cb.dataset.key; const on = RX[kind].has(key); const c = rxCount(kind, key); const off = c === 0 && !on;
      cb.checked = on; cb.disabled = off;
      const lab = cb.closest('.rx-opt'); lab.classList.toggle('on', on); lab.classList.toggle('off', off); $('[data-c]', lab).textContent = c;
      if (on) chips.push(opt.get(kind + ':' + key));
    }
    $('#rxClear').hidden = !n;
    $('#rxOpenText').textContent = `Filters (${n})`;
    $('#rxDone').textContent = `Show ${list.length} recipe${list.length === 1 ? '' : 's'}`;
    $('#rxSort').value = RX.sort;
    const count = n ? `Showing ${list.length} of ${RECIPES.length} recipes` : `${RECIPES.length} recipes`;
    if ($('#rxCount').textContent !== count) $('#rxCount').textContent = count;
    const ch = $('#rxChips'); ch.hidden = !n;
    ch.innerHTML = chips.map((o) => `<button type="button" class="rx-chip" data-rx-remove="${o.kind}:${esc(o.key)}" data-fk="chip:${o.kind}:${esc(o.key)}" aria-label="Remove filter ${esc(rxChipLabel(o))}">${esc(rxChipLabel(o))}${ICON.x}</button>`).join('');
    $('#rxEmptyMsg').hidden = list.length > 0;
    $('#rxGrid').innerHTML = list.map(rxCard).join('');
    if (fk) { const again = $$('[data-fk]', v).find((el) => el.dataset.fk === fk && !el.closest('[hidden]')); (again || ($('#rxPanel').classList.contains('open') ? $('#rxClose') : $('.rx-chip', v) || $('#rxCount'))).focus({ preventScroll: !!again }); }
  }
  function rxCommit() { const h = rxHash(RX); if (location.hash !== h) history.replaceState(null, '', h); paintRx(); }
  function rxToggle(kind, key) { if (RX[kind].has(key)) RX[kind].delete(key); else RX[kind].add(key); rxCommit(); }
  const rxPhone = () => window.matchMedia('(max-width: 767px)').matches;
  function rxSheet(open) {
    const p = $('#rxPanel'); if (!p || p.classList.contains('open') === open) return;
    p.classList.toggle('open', open); document.documentElement.classList.toggle('rx-lock', open);
    if (open) { p.setAttribute('role', 'dialog'); p.setAttribute('aria-modal', 'true'); p.setAttribute('aria-labelledby', 'rxPanelH'); p.removeAttribute('aria-label'); $('#rxClose').focus(); }
    else { p.removeAttribute('role'); p.removeAttribute('aria-modal'); p.removeAttribute('aria-labelledby'); p.setAttribute('aria-label', 'Recipe filters'); if (rxPhone()) $('#rxOpen').focus(); }
  }
  function bindRecipes(v) {
    v.addEventListener('change', (e) => {
      const cb = e.target.closest('.rx-opt input'); if (cb) { rxToggle(cb.dataset.kind, cb.dataset.key); return; }
      if (e.target.id === 'rxSort') { RX.sort = e.target.value; rxCommit(); }
    });
    v.addEventListener('click', (e) => {
      const tag = e.target.closest('[data-rx-tag]'); if (tag) { rxToggle('tags', tag.dataset.rxTag); return; }
      const rm = e.target.closest('[data-rx-remove]'); if (rm) { const i = rm.dataset.rxRemove.indexOf(':'); rxToggle(rm.dataset.rxRemove.slice(0, i), rm.dataset.rxRemove.slice(i + 1)); return; }
      if (e.target.closest('[data-rx-clear]')) { const sort = RX.sort; RX = rxEmpty(); RX.sort = sort; rxCommit(); return; }
      if (e.target.closest('#rxOpen')) { rxSheet(true); return; }
      if (e.target.closest('#rxClose') || e.target.closest('#rxDone')) rxSheet(false);
    });
    v.addEventListener('keydown', (e) => {
      const p = $('#rxPanel'); if (!p || !p.classList.contains('open')) return;
      if (e.key === 'Escape') { e.preventDefault(); rxSheet(false); return; }
      if (e.key !== 'Tab') return;
      const f = $$('button, input, select, a[href]', p).filter((el) => !el.disabled && !el.hidden && el.offsetParent !== null); if (!f.length) return;
      const first = f[0]; const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    window.matchMedia('(max-width: 767px)').addEventListener('change', () => rxSheet(false));
  }
  // Notes are short bullets. A field may be an array of strings or one string with a note per line.
  const noteLines = (x) => (Array.isArray(x) ? x : String(x == null ? '' : x).split('\n')).map((n) => String(n).trim()).filter(Boolean);
  const noteItem = (n) => { const m = /^([^:.!?]{2,32}): ([\s\S]+)$/.exec(n); return m && m[1].trim().split(/\s+/).length <= 4 ? `<strong>${esc(m[1])}:</strong> ${esc(m[2])}` : esc(n); };
  const noteList = (x) => `<ul class="note-list">${noteLines(x).map((n) => `<li>${noteItem(n)}</li>`).join('')}</ul>`;
  function renderRecipe(id) {
    const r = recipeById.get(id); const v = $('#view-detail');
    if (!r) { v.innerHTML = `${backBtn()}<div class="empty">Recipe not found.</div>`; return; }
    document.title = r.name + ' · Oxalate Guide';
    const ox = recipeOx(r); const risk = r.riskLevel || recipeRisk(ox.per);
    const colors = ['#2f7d4f', '#4caf6e', '#7ccb95', '#a9dfbb', '#e0b93a', '#e0872d', '#d8552a', '#b8332a', '#8a2d2d', '#5e3d9e'];
    const sorted = (r.ingredients || []).slice().sort((a, b) => (Number(b.oxalateMg) || 0) - (Number(a.oxalateMg) || 0));
    const totalOx = ox.total || 1;
    const steps = r.instructions || []; const fold = steps.length > 6;
    const ca = r.nutrition && r.nutrition.calcium != null ? r.nutrition.calcium : null;
    let html = `${backBtn()}
      <div class="detail-head">
        <h1>${esc(r.name)}</h1>
        <div class="meta">${esc(r.servings)} servings${r.prepTime ? ` · Prep ${esc(r.prepTime)}` : ''}${r.cookTime ? ` · Cook ${esc(r.cookTime)}` : ''}</div>
        ${r.source && r.source !== 'original' ? `<div class="meta">${r.sourceUrl ? `<a href="${esc(r.sourceUrl)}" target="_blank" rel="noopener">${esc(r.source)} &#8599;</a>` : esc(r.source)}</div>` : ''}
        <div class="stats three">
          <div class="stat tint-${riskClass(risk)}"><div class="v mg ${riskClass(risk)}">${fmt(ox.per)} mg</div><div class="l">Oxalate per serving</div></div>
          <div class="stat tint-${riskClass(risk)}"><div class="v mg ${riskClass(risk)}">${riskWord(risk)}</div><div class="l">Risk level</div></div>
          <div class="stat"><div class="v">${ca != null ? fmtN(ca, 0) + ' mg' : fmt(ox.total) + ' mg'}</div><div class="l">${ca != null ? 'Calcium per serving' : 'Total oxalate'}</div></div>
        </div>
        <div class="actions"><button class="btn primary" type="button" data-log="recipe:${r.id}">${ICON.plus}Log a serving</button><a class="btn" href="#/builder/${r.id}">Edit a copy</a></div>
        ${(r.tags || []).length ? `<div class="tags">${r.tags.map((t) => `<a class="tag" href="#/recipes?tag=${encodeURIComponent(t)}">${esc(t)}</a>`).join('')}</div>` : ''}
      </div>`;
    html += `<div class="section"><h3>Ingredients <span class="muted small">total ${fmt(ox.total)} mg oxalate</span></h3><ul class="ing-list">${(r.ingredients || []).map((i) => {
      const src = i.oxalateSource === 'FOODS_DB' || i.oxalateSource === 'HARVARD' ? 'db' : 'est';
      const name = i.foodId && foodById.has(i.foodId) ? `<a href="#/food/${i.foodId}">${esc(i.name)}</a>` : i.harvardId && harvById.has(i.harvardId) ? `<a href="#/harvard/${i.harvardId}">${esc(i.name)}</a>` : esc(i.name);
      return `<li><span class="amt">${esc(i.amount || '')}</span><span>${name}</span><span class="ox ${src}" title="${src === 'db' ? 'From the database' : i.oxalateSource === 'manual' ? 'Entered manually' : 'Estimated'}">${src === 'db' ? '' : '~'}${fmt(Number(i.oxalateMg) || 0)} mg</span></li>`;
    }).join('')}</ul>
      <div class="mt"><div class="tiny muted">Oxalate contribution by ingredient</div><div class="oxbar">${sorted.map((i, k) => { const pct = ((Number(i.oxalateMg) || 0) / totalOx) * 100; return pct > 0 ? `<div style="width:${pct}%;background:${colors[k % colors.length]}" title="${esc(i.name)} ${fmt(pct, 0)}%"></div>` : ''; }).join('')}</div>
      <div class="legend">${sorted.map((i, k) => { const pct = ((Number(i.oxalateMg) || 0) / totalOx) * 100; return pct > 2 ? `<span><i style="background:${colors[k % colors.length]}"></i>${esc(i.name)} (${fmt(pct, 0)}%)</span>` : ''; }).join('')}</div></div></div>`;
    const notes = noteLines(r.notes); const oxNotes = noteLines(r.oxalateNotes);
    if (notes.length) html += `<details class="fold" open><summary><span>Notes<span class="sub">${notes.length} note${notes.length === 1 ? '' : 's'}: options, swaps, and things to know first</span></span></summary><div class="body">${noteList(notes)}</div></details>`;
    if (steps.length) html += `<div class="section"><h3>Instructions <span class="muted small">${steps.length} steps</span></h3><ol class="steps${fold ? ' collapsed' : ''}">${steps.map((s, k) => `<li><span class="num">${k + 1}</span><span>${esc(s)}</span></li>`).join('')}</ol>${fold ? `<button class="btn block mt-s" type="button" data-steps-all>Show all ${steps.length} steps</button>` : ''}</div>`;
    if (r.nutrition) html += `<div class="section"><h3>Nutrition per serving <span class="muted small">${r.nutritionSource === 'computed' ? '(computed from ingredient weights; USDA values, approximate)' : r.nutritionSource === 'manual' ? '(entered manually)' : '(estimated)'}</span></h3>${nutriGrid(r.nutrition)}</div>`;
    if (oxNotes.length) html += `<details class="fold"><summary><span>Oxalate notes<span class="sub">Where the oxalate total comes from</span></span></summary><div class="body">${noteList(oxNotes)}</div></details>`;
    if (r.dateAdded) html += `<p class="note mt-s">Added ${esc(r.dateAdded)}</p>`;
    v.innerHTML = html;
  }

  // ------------------------------------------------------------------ recipe builder
  const DRAFT_KEY = 'oxg.builder.draft';
  const blankIngredient = () => ({ text: '', qty: 1, unit: 'serving', foodId: null, harvardId: null, manualMg: null });
  const blankRecipe = () => ({ name: '', servings: 4, prepTime: '', cookTime: '', tags: '', source: 'original', sourceUrl: '', ingredients: [blankIngredient()], instructions: '', notes: '', oxalateNotes: '', nutritionOverride: null });
  let B = null; let builderInited = false; let activePicker = null; let builderStep = 0;
  const STEP_NAMES = ['Details', 'Ingredients', 'Method', 'Save'];

  function recipeToBuilder(r) {
    return { name: r.name + ' (copy)', servings: r.servings, prepTime: r.prepTime || '', cookTime: r.cookTime || '', tags: (r.tags || []).join(', '), source: r.source || 'original', sourceUrl: r.sourceUrl || '',
      ingredients: (r.ingredients || []).map((i) => ({ text: i.name, qty: i.qty != null ? i.qty : 1, unit: i.unit || (i.foodId || i.harvardId ? 'serving' : 'serving'), foodId: i.foodId || null, harvardId: i.harvardId || null, manualMg: i.qty == null ? (Number(i.oxalateMg) || 0) : null, amount: i.amount })),
      instructions: (r.instructions || []).join('\n'), notes: noteLines(r.notes).join('\n'), oxalateNotes: noteLines(r.oxalateNotes).join('\n'), nutritionOverride: r.nutritionSource === 'computed' ? null : r.nutrition || null };
  }
  function computeBuilder() {
    const rows = B.ingredients.map((ing) => ({ ing, calc: ingredientCalc(ing) }));
    let total = 0, gramsKnown = 0, gramsTotal = 0; const nut = { kcal: 0, protein: 0, fat: 0, carbs: 0, fiber: 0, calcium: 0 }; let nutCount = 0, dbCount = 0, manualCount = 0, estCount = 0, nutMissing = [];
    for (const { ing, calc } of rows) {
      if (!ing.text && !calc.base) continue;
      total += calc.mg || 0;
      if (calc.source === 'FOODS_DB' || calc.source === 'HARVARD') dbCount++; else if (calc.source === 'manual') manualCount++; else estCount++;
      if (calc.nut) { nutCount++; for (const k in nut) nut[k] += calc.nut[k]; } else nutMissing.push(ing.text || (calc.base && calc.base.name) || 'ingredient');
    }
    const servings = Math.max(1, Number(B.servings) || 1);
    const per = total / servings;
    const perNut = {}; for (const k in nut) perNut[k] = nut[k] / servings;
    return { rows, total, per, servings, risk: recipeRisk(per), nut: perNut, nutCount, nutMissing, dbCount, manualCount, estCount, count: rows.filter((x) => x.ing.text || x.calc.base).length };
  }
  function builderRecipeJSON(c) {
    const nutrition = B.nutritionOverride ? { calories: +B.nutritionOverride.calories || 0, protein: +B.nutritionOverride.protein || 0, fat: +B.nutritionOverride.fat || 0, carbs: +B.nutritionOverride.carbs || 0, fiber: +B.nutritionOverride.fiber || 0, calcium: +B.nutritionOverride.calcium || 0 }
      : c.nutCount ? { calories: Math.round(c.nut.kcal), protein: Math.round(c.nut.protein * 10) / 10, fat: Math.round(c.nut.fat * 10) / 10, carbs: Math.round(c.nut.carbs * 10) / 10, fiber: Math.round(c.nut.fiber * 10) / 10, calcium: Math.round(c.nut.calcium) } : null;
    return {
      id: slug(B.name) || 'untitled-recipe', name: B.name.trim() || 'Untitled recipe', servings: c.servings, prepTime: B.prepTime.trim(), cookTime: B.cookTime.trim(),
      tags: B.tags.split(',').map((t) => t.trim()).filter(Boolean),
      ingredients: c.rows.filter((x) => x.ing.text || x.calc.base).map(({ ing, calc }) => ({
        name: (ing.text || (calc.base && calc.base.name) || '').trim(), amount: amountLabel(ing, calc), qty: Number(ing.qty) || 0, unit: ing.unit || 'serving',
        foodId: ing.foodId || null, harvardId: ing.harvardId || null, grams: calc.grams != null ? Math.round(calc.grams) : null,
        oxalateMg: Math.round((calc.mg || 0) * 10) / 10, oxalateSource: calc.source,
      })),
      instructions: B.instructions.split('\n').map((s) => s.replace(/^\s*\d+[.)]\s*/, '').trim()).filter(Boolean),
      ...(noteLines(B.notes).length ? { notes: noteLines(B.notes) } : {}),
      nutrition, nutritionSource: B.nutritionOverride ? 'manual' : c.nutCount ? (c.nutMissing.length ? 'computed-partial' : 'computed') : 'estimated',
      totalOxalateMg: Math.round(c.total * 10) / 10, oxalatePerServing: Math.round(c.per * 10) / 10, riskLevel: c.risk,
      oxalateNotes: noteLines(B.oxalateNotes), source: B.source.trim() || 'original', sourceUrl: B.sourceUrl.trim() || null, dateAdded: today(),
    };
  }
  function renderBuilder(arg) {
    const v = $('#view-builder'); const { params } = parseHash();
    if (!builderInited) {
      B = lsGet(DRAFT_KEY, null) || blankRecipe(); builderInited = true;
      v.innerHTML = builderShell(); bindBuilderShell(v);
    }
    if (arg && recipeById.has(arg) && B._loadedFrom !== arg) { B = recipeToBuilder(recipeById.get(arg)); B._loadedFrom = arg; builderStep = 0; toast('Loaded a copy of ' + recipeById.get(arg).name); }
    if ((params.add && foodById.has(params.add)) || (params.addh && harvById.has(params.addh))) builderStep = 1;
    if (params.add && foodById.has(params.add)) { const f = foodById.get(params.add); if (!B.ingredients.some((i) => i.foodId === f.id)) { if (B.ingredients.length === 1 && !B.ingredients[0].text && !B.ingredients[0].foodId) B.ingredients = []; B.ingredients.push(Object.assign(blankIngredient(), { text: f.name, foodId: f.id })); toast('Added ' + f.name); } history.replaceState(null, '', '#/builder'); }
    if (params.addh && harvById.has(params.addh)) { const h = harvById.get(params.addh); if (!B.ingredients.some((i) => i.harvardId === h.id)) { if (B.ingredients.length === 1 && !B.ingredients[0].text && !B.ingredients[0].foodId) B.ingredients = []; B.ingredients.push(Object.assign(blankIngredient(), { text: hname(h), harvardId: h.id })); toast('Added ' + hname(h)); } history.replaceState(null, '', '#/builder'); }
    paintBuilder(); setStep(builderStep, true);
  }
  function builderShell() {
    return `
      <div class="row"><h1 class="grow">Recipe builder</h1><span class="tiny muted">Draft saved in this browser</span></div>
      <div class="stepper" role="tablist" aria-label="Recipe builder steps">${STEP_NAMES.map((t, i) => `<button type="button" role="tab" data-step="${i}">${i + 1}. ${t}</button>`).join('')}</div>
      <div class="builder-grid">
        <div class="stack">
          <div class="b-panel" data-panel="0">
            <div class="card">
              <div class="fields">
                <div class="field" style="grid-column:1/-1"><label for="b-name">Recipe name</label><input id="b-name" data-f="name" placeholder="e.g. Lentil vegetable soup"></div>
                <div class="field"><label for="b-servings">Servings</label><input id="b-servings" data-f="servings" type="number" min="1" step="1"></div>
                <div class="field"><label for="b-prep">Prep time</label><input id="b-prep" data-f="prepTime" placeholder="15 min"></div>
                <div class="field"><label for="b-cook">Cook time</label><input id="b-cook" data-f="cookTime" placeholder="35 min"></div>
                <div class="field" style="grid-column:1/-1"><label for="b-tags">Tags (comma separated)</label><input id="b-tags" data-f="tags" placeholder="soup, high-protein, meal-prep"></div>
                <div class="field"><label for="b-source">Source</label><input id="b-source" data-f="source" placeholder="original"></div>
                <div class="field"><label for="b-url">Source URL</label><input id="b-url" data-f="sourceUrl" type="url" placeholder="https://"></div>
              </div>
              <div class="row mt"><button class="btn sm danger" type="button" data-act="clear">Clear this draft</button></div>
            </div>
          </div>
          <div class="b-panel" data-panel="1">
            <div class="card">
              <div class="row"><h3 class="grow" style="margin:0">Ingredients</h3><button class="btn" type="button" data-act="add-ing">${ICON.plus}Add ingredient</button></div>
              <p class="note mt-s">Type to match a food in the database. Amounts convert from the food's listed serving. For a food with no weight on file, use servings. You can override the mg.</p>
              <div id="b-ings"></div>
            </div>
          </div>
          <div class="b-panel" data-panel="2">
            <div class="card">
              <div class="field"><label for="b-instr">Instructions (one step per line)</label><textarea id="b-instr" data-f="instructions" placeholder="Heat oil in a large pot…"></textarea></div>
              <div class="field mt"><label for="b-rnotes">Notes (one per line)</label><textarea id="b-rnotes" data-f="notes" style="min-height:70px" placeholder="Options, swaps, and things to know first. Start a line with a short label, like “To try: …”"></textarea></div>
              <div class="field mt"><label for="b-notes">Oxalate notes (one per line)</label><textarea id="b-notes" data-f="oxalateNotes" style="min-height:70px" placeholder="Largest source: …&#10;Calcium: …"></textarea></div>
            </div>
          </div>
          <div class="b-panel" data-panel="3">
            <div class="card">
              <h3>Save</h3>
              <div class="actions wrap">
                <button class="btn primary" type="button" data-act="publish">Publish to GitHub</button>
                <button class="btn" type="button" data-act="copy-json">Copy JSON</button>
                <button class="btn" type="button" data-act="copy-claude">Copy prompt for Claude</button>
              </div>
              <p class="note mt">Publishing commits the recipe to <code>data/recipes.js</code> on GitHub, and the site updates a minute later. Publishing uses a token you save once below. Or copy the JSON and paste it into a Claude session.</p>
              <details class="mt"><summary>GitHub publisher settings</summary><div class="body" id="b-gh"></div></details>
              <details class="mt"><summary>Recipe JSON preview</summary><div class="body"><pre id="b-json"></pre></div></details>
            </div>
          </div>
        </div>
        <div class="builder-side stack">
          <div class="card totals" id="b-totals"></div>
          <div class="card" id="b-nutrition"></div>
        </div>
      </div>
      <div class="b-bar" id="b-bar"></div>`;
  }
  function setStep(n, quiet) {
    builderStep = Math.max(0, Math.min(STEP_NAMES.length - 1, n)); const v = $('#view-builder');
    v.dataset.step = builderStep;
    $$('.b-panel', v).forEach((el) => el.classList.toggle('active', +el.dataset.panel === builderStep));
    $$('.stepper button', v).forEach((b) => { const i = +b.dataset.step; b.classList.toggle('active', i === builderStep); b.classList.toggle('done', i < builderStep); b.setAttribute('aria-selected', i === builderStep ? 'true' : 'false'); });
    paintBar(computeBuilder());
    if (!quiet) window.scrollTo(0, 0);
  }
  function paintBar(c) {
    const bar = $('#b-bar'); if (!bar) return;
    bar.innerHTML = `<div class="bar-totals"><div class="row nowrap" style="gap:0.5rem"><span class="big mg ${riskClass(c.risk)}">${fmt(c.per)} mg</span>${badge(c.risk)}</div><div class="tiny muted">per serving · ${fmt(c.total)} mg total</div></div>
      <div class="bar-nav">${builderStep > 0 ? `<button class="btn" type="button" data-step="${builderStep - 1}">Back</button>` : ''}${builderStep < STEP_NAMES.length - 1 ? `<button class="btn primary" type="button" data-step="${builderStep + 1}">Next: ${STEP_NAMES[builderStep + 1]}</button>` : ''}</div>`;
  }
  function bindBuilderShell(v) {
    v.addEventListener('input', (e) => {
      const f = e.target.dataset.f; if (f) { B[f] = e.target.value; saveDraft(); paintTotals(); return; }
      const row = e.target.closest('[data-ing]'); if (!row) return; const idx = +row.dataset.ing; const ing = B.ingredients[idx]; if (!ing) return;
      if (e.target.dataset.k === 'text') { ing.text = e.target.value; ing.foodId = null; ing.harvardId = null; openPicker(row, idx); paintIngredientMeta(idx); }
      else if (e.target.dataset.k === 'qty') { ing.qty = e.target.value; paintIngredientMeta(idx); }
      else if (e.target.dataset.k === 'manual') { ing.manualMg = e.target.value === '' ? null : e.target.value; paintIngredientMeta(idx); }
      else if (e.target.dataset.n) { B.nutritionOverride = B.nutritionOverride || {}; B.nutritionOverride[e.target.dataset.n] = e.target.value; }
      saveDraft(); paintTotals();
    });
    v.addEventListener('change', (e) => {
      const row = e.target.closest('[data-ing]'); if (row && e.target.dataset.k === 'unit') { B.ingredients[+row.dataset.ing].unit = e.target.value; paintIngredientMeta(+row.dataset.ing); saveDraft(); paintTotals(); }
    });
    v.addEventListener('keydown', (e) => {
      const row = e.target.closest('[data-ing]'); if (!row || e.target.dataset.k !== 'text') return;
      const dd = $('.dd', row); const items = $$('div[data-pick]', dd); if (!dd.classList.contains('open') || !items.length) { if (e.key === 'Escape') closePicker(); return; }
      const idx = items.findIndex((x) => x.classList.contains('kb'));
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const n = e.key === 'ArrowDown' ? Math.min(idx + 1, items.length - 1) : Math.max(idx - 1, 0); items.forEach((x) => x.classList.remove('kb')); items[n].classList.add('kb'); items[n].scrollIntoView({ block: 'nearest' }); }
      else if (e.key === 'Enter') { e.preventDefault(); (items[idx >= 0 ? idx : 0]).click(); }
      else if (e.key === 'Escape') closePicker();
    });
    v.addEventListener('click', (e) => {
      const st = e.target.closest('[data-step]'); if (st) { setStep(+st.dataset.step); return; }
      const pick = e.target.closest('[data-pick]');
      if (pick) { const row = pick.closest('[data-ing]'); const idx = +row.dataset.ing; const ing = B.ingredients[idx]; const [kind, id] = pick.dataset.pick.split(':');
        if (kind === 'food') { ing.foodId = id; ing.harvardId = null; ing.text = foodById.get(id).name; } else { ing.harvardId = id; ing.foodId = null; ing.text = hname(harvById.get(id)); }
        ing.unit = 'serving'; closePicker(); paintIngredients(); saveDraft(); paintTotals(); return; }
      const btn = e.target.closest('[data-act]'); if (!btn) return; const act = btn.dataset.act;
      if (act === 'add-ing') { B.ingredients.push(blankIngredient()); paintIngredients(); setTimeout(() => { const last = $$('[data-ing]', v).pop(); if (last) $('[data-k="text"]', last).focus(); }, 0); }
      else if (act === 'del-ing') { B.ingredients.splice(+btn.closest('[data-ing]').dataset.ing, 1); if (!B.ingredients.length) B.ingredients.push(blankIngredient()); paintIngredients(); paintTotals(); }
      else if (act === 'clear') { if (confirm('Clear the whole recipe draft?')) { B = blankRecipe(); saveDraft(); paintBuilder(); setStep(0); } }
      else if (act === 'copy-json') copyText(JSON.stringify(builderRecipeJSON(computeBuilder()), null, 2));
      else if (act === 'copy-claude') copyText(`Please add this recipe to data/recipes.js in the oxalates repository (append it to RECIPES_DB, keep the file's canonical format, bump RECIPES_META.count and lastUpdated, run node tools/validate.js, commit and push):\n\n${JSON.stringify(builderRecipeJSON(computeBuilder()), null, 2)}`);
      else if (act === 'publish') publishRecipe();
      else if (act === 'gh-save') { const gh = { owner: $('#gh-owner').value.trim(), repo: $('#gh-repo').value.trim(), branch: $('#gh-branch').value.trim() || 'main', token: $('#gh-token').value.trim() }; lsSet('oxg.github', gh); toast('GitHub settings saved in this browser'); paintGh(); }
      else if (act === 'gh-forget') { try { localStorage.removeItem('oxg.github'); } catch (err) { /* ignore */ } toast('Token removed'); paintGh(); }
      else if (act === 'nut-reset') { B.nutritionOverride = null; saveDraft(); paintTotals(); }
      else if (act === 'nut-override') { const c = computeBuilder(); B.nutritionOverride = { calories: Math.round(c.nut.kcal), protein: fmt(c.nut.protein), fat: fmt(c.nut.fat), carbs: fmt(c.nut.carbs), fiber: fmt(c.nut.fiber), calcium: Math.round(c.nut.calcium) }; saveDraft(); paintTotals(); }
      saveDraft();
    });
    document.addEventListener('click', (e) => { if (activePicker && !e.target.closest('.picker')) closePicker(); });
  }
  function saveDraft() { const d = Object.assign({}, B); delete d._loadedFrom; lsSet(DRAFT_KEY, d); }
  function paintBuilder() {
    for (const f of ['name', 'servings', 'prepTime', 'cookTime', 'tags', 'source', 'sourceUrl', 'instructions', 'notes', 'oxalateNotes']) { const el = $(`[data-f="${f}"]`, $('#view-builder')); if (el) el.value = B[f] == null ? '' : B[f]; }
    paintIngredients(); paintTotals(); paintGh();
  }
  function paintIngredients() {
    $('#b-ings').innerHTML = B.ingredients.map((ing, idx) => {
      const base = baseFor(ing); const opts = unitOptions(base); const ps = base ? parseServing(base.serving) : null;
      const optLabel = (u) => u === 'serving' ? `× ${base ? base.serving : 'serving'}` : u === 'each' ? `${ps ? ps.noun : 'each'}` : UNIT_LABEL[u];
      return `<div class="ing-editor" data-ing="${idx}">
        <div class="top">
          <div class="field picker"><label>Ingredient</label><input data-k="text" value="${esc(ing.text)}" placeholder="Type to search foods…" autocomplete="off"><div class="dd"></div></div>
          <div class="field"><label>Amount</label><input data-k="qty" type="number" min="0" step="any" value="${esc(ing.qty)}"></div>
          <div class="field"><label>Unit</label><select data-k="unit">${opts.map((u) => `<option value="${u}"${(ing.unit || 'serving') === u ? ' selected' : ''}>${esc(optLabel(u))}</option>`).join('')}</select></div>
          <button class="icon-btn del" type="button" data-act="del-ing" title="Remove" aria-label="Remove ingredient">${ICON.x}</button>
        </div>
        <div class="bottom" data-meta></div>
      </div>`;
    }).join('');
    B.ingredients.forEach((_, idx) => paintIngredientMeta(idx));
  }
  function paintIngredientMeta(idx) {
    const row = $(`[data-ing="${idx}"]`, $('#b-ings')); if (!row) return; const ing = B.ingredients[idx]; const calc = ingredientCalc(ing);
    const m = $('[data-meta]', row);
    let html = '';
    if (calc.base) html += `<span class="match ok">${calc.base.kind === 'food' ? `<a href="#/food/${calc.base.id}">${esc(calc.base.name)}</a>` : `<a href="#/harvard/${calc.base.id}">${esc(calc.base.name)}</a> <span class="badge badge-harvard">Harvard</span>`} · ${esc(calc.base.serving)} = ${fmt(calc.base.mg)} mg${calc.base.disputed ? ' · <span class="badge badge-neutral">disputed</span>' : ''}</span>`;
    else if (ing.text) html += `<span class="match none">No database match; enter mg manually or leave 0 for negligible items (oil, salt, spices).</span>`;
    else html += `<span class="muted">Search the database or type a free-text ingredient.</span>`;
    if (calc.problem) html += `<span class="match none">${esc(calc.problem)}</span>`;
    html += `<span class="right row"><span><b>${fmt(calc.mg)} mg</b> oxalate <span class="tiny muted">(${calc.source === 'FOODS_DB' ? 'database' : calc.source === 'HARVARD' ? 'Harvard' : calc.source === 'manual' ? 'manual' : 'estimate'})</span></span>
      <label class="tiny">override <input class="manual" data-k="manual" type="number" min="0" step="any" value="${ing.manualMg == null ? '' : esc(ing.manualMg)}" placeholder="mg"></label>
      ${calc.grams != null ? `<span class="tiny muted">${fmt(calc.grams, 0)} g${calc.nut ? ` · ${fmt(calc.nut.kcal, 0)} kcal · ${fmt(calc.nut.calcium, 0)} mg Ca` : ' · no nutrition data'}</span>` : ''}</span>`;
    m.innerHTML = html;
  }
  function openPicker(row, idx) {
    const ing = B.ingredients[idx]; const dd = $('.dd', row); const q = ing.text.trim();
    if (q.length < 2) { closePicker(); return; }
    const res = search(q, 8);
    const items = res.foods.map((x) => ({ kind: 'food', o: x.e.obj })).concat(res.harvard.map((x) => ({ kind: 'harvard', o: x.e.obj }))).slice(0, 12);
    if (!items.length) { dd.innerHTML = '<div class="muted small">No match. Free-text ingredient; set mg manually.</div>'; }
    else dd.innerHTML = items.map((it) => it.kind === 'food'
      ? `<div data-pick="food:${it.o.id}"><span>${highlight(it.o.name, q)} <span class="s">${esc(it.o.serving)}</span></span><span class="mg ${riskClass(it.o.riskLevel)}">${esc(it.o.oxalateMg)} mg</span></div>`
      : `<div data-pick="harvard:${it.o.id}"><span>${highlight(hname(it.o), q)} <span class="s">${esc(it.o.serving)} · Harvard</span></span><span class="mg ${riskClass(foodRisk(it.o.mg))}">${fmt(it.o.mg)} mg</span></div>`).join('');
    dd.classList.add('open'); activePicker = dd;
  }
  function closePicker() { if (activePicker) activePicker.classList.remove('open'); activePicker = null; }
  function paintTotals() {
    const c = computeBuilder();
    $('#b-totals').innerHTML = `
      <div class="row" style="align-items:flex-end;gap:1.2rem">
        <div><div class="big mg ${riskClass(c.risk)}">${fmt(c.per)}</div><div class="l">mg oxalate / serving</div></div>
        <div><div style="font-size:1.2rem;font-weight:700">${fmt(c.total)} mg</div><div class="l">total · ${c.servings} servings</div></div>
        <div>${badge(c.risk)}</div>
      </div>
      <div class="progress" title="Position on the 0–50 mg per serving scale"><div style="width:${Math.min(100, (c.per / 50) * 100)}%;background:var(--${riskClass(c.risk) === 'low' ? 'low' : riskClass(c.risk) === 'moderate' ? 'mod' : riskClass(c.risk) === 'high' ? 'high' : 'vhigh'}-fg)"></div></div>
      <div class="tiny muted">Per serving: ≤10 low · ≤25 moderate · ≤50 high · above 50 very high. ${c.count} ingredients: ${c.dbCount} from the database, ${c.manualCount} manual, ${c.estCount} estimated as 0.</div>`;
    const nutHtml = B.nutritionOverride
      ? `<h3>Nutrition per serving <span class="tiny muted">(manual)</span></h3><div class="fields">${['calories', 'protein', 'fat', 'carbs', 'fiber', 'calcium'].map((k) => `<div class="field"><label>${k}${k === 'calcium' ? ' (mg)' : k === 'calories' ? '' : ' (g)'}</label><input data-n="${k}" type="number" step="any" value="${esc(B.nutritionOverride[k] == null ? '' : B.nutritionOverride[k])}"></div>`).join('')}</div><div class="row mt"><button class="btn sm" type="button" data-act="nut-reset">Back to computed values</button></div>`
      : `<h3>Nutrition per serving <span class="tiny muted">(computed, USDA approx.)</span></h3>${c.nutCount ? nutriGrid(c.nut) : '<p class="note">No nutrition yet: pick database foods with weights, or enter values manually.</p>'}
        ${c.nutMissing.length ? `<p class="note mt">Not counted (no weight or nutrition data): ${esc(c.nutMissing.join(', '))}.</p>` : ''}
        <div class="row mt"><button class="btn sm" type="button" data-act="nut-override">Enter values manually</button></div>`;
    $('#b-nutrition').innerHTML = nutHtml;
    $('#b-json').textContent = JSON.stringify(builderRecipeJSON(c), null, 2);
    paintBar(c);
  }
  function paintGh() {
    const gh = lsGet('oxg.github', { owner: 'goodkidneys', repo: 'oxalates', branch: 'main', token: '' });
    $('#b-gh').innerHTML = `
      <p class="note">Create a <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">fine-grained personal access token</a> limited to this repository with <b>Contents: Read and write</b>. It is stored only in this browser's local storage and sent only to api.github.com.</p>
      <div class="fields mt">
        <div class="field"><label for="gh-owner">Owner</label><input id="gh-owner" value="${esc(gh.owner)}"></div>
        <div class="field"><label for="gh-repo">Repository</label><input id="gh-repo" value="${esc(gh.repo)}"></div>
        <div class="field"><label for="gh-branch">Branch</label><input id="gh-branch" value="${esc(gh.branch || 'main')}"></div>
        <div class="field" style="grid-column:1/-1"><label for="gh-token">Token</label><input id="gh-token" type="password" value="${esc(gh.token)}" placeholder="github_pat_…" autocomplete="off"></div>
      </div>
      <div class="row mt"><button class="btn sm primary" type="button" data-act="gh-save">Save settings</button>${gh.token ? '<button class="btn sm danger" type="button" data-act="gh-forget">Forget token</button><span class="tiny muted">Token saved.</span>' : '<span class="tiny muted">No token saved.</span>'}</div>`;
  }
  const b64encode = (s) => btoa(unescape(encodeURIComponent(s)));
  const b64decode = (s) => decodeURIComponent(escape(atob(String(s).replace(/\n/g, ''))));
  async function ghFetch(gh, path, opts) {
    const res = await fetch(`https://api.github.com/repos/${gh.owner}/${gh.repo}/${path}`, Object.assign({ headers: { Authorization: 'Bearer ' + gh.token, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' } }, opts || {}));
    if (!res.ok) { let msg = res.status + ' ' + res.statusText; try { const j = await res.json(); if (j.message) msg += ': ' + j.message; } catch (e) { /* ignore */ } throw new Error(msg); }
    return res.json();
  }
  async function publishRecipe() {
    const gh = lsGet('oxg.github', null);
    if (!gh || !gh.token) { toast('Save a GitHub token in the publisher settings first'); $('#b-gh').closest('details').open = true; return; }
    const c = computeBuilder(); const recipe = builderRecipeJSON(c);
    if (!B.name.trim()) { toast('Give the recipe a name first'); setStep(0); $('#b-name').focus(); return; }
    if (!c.count) { toast('Add at least one ingredient'); setStep(1); return; }
    const btn = $('[data-act="publish"]'); btn.disabled = true; btn.textContent = 'Publishing…';
    try {
      const file = await ghFetch(gh, `contents/data/recipes.js?ref=${encodeURIComponent(gh.branch || 'main')}`);
      const text = b64decode(file.content);
      const m = text.match(/^const RECIPES_META = ([\s\S]*?);\s*\n^const RECIPES_DB = ([\s\S]*?);\s*$/m);
      if (!m) throw new Error('data/recipes.js on GitHub is not in the expected format');
      const meta = JSON.parse(m[1]); const db = JSON.parse(m[2]);
      const existing = db.findIndex((r) => r.id === recipe.id);
      if (existing >= 0 && !confirm(`A recipe with id "${recipe.id}" already exists. Replace it?`)) { btn.disabled = false; btn.textContent = 'Publish to GitHub'; return; }
      if (existing >= 0) db[existing] = recipe; else db.push(recipe);
      meta.count = db.length; meta.lastUpdated = today();
      const header = text.slice(0, text.search(/^const RECIPES_META/m)).replace(/Last updated: \d{4}-\d{2}-\d{2}/, 'Last updated: ' + today());
      const out = header + 'const RECIPES_META = ' + JSON.stringify(meta, null, 2) + ';\n\nconst RECIPES_DB = ' + JSON.stringify(db, null, 2) + ';\n';
      await ghFetch(gh, 'contents/data/recipes.js', { method: 'PUT', body: JSON.stringify({ message: (existing >= 0 ? 'Update recipe: ' : 'Add recipe: ') + recipe.name, content: b64encode(out), sha: file.sha, branch: gh.branch || 'main' }) });
      toast('Published. The site will update in a minute or two.');
      B = blankRecipe(); saveDraft(); paintBuilder(); setStep(0);
    } catch (e) { console.error(e); alert('Publish failed: ' + e.message + '\n\nYou can still use Copy JSON and paste it into data/recipes.js on GitHub.'); }
    finally { btn.disabled = false; btn.textContent = 'Publish to GitHub'; }
  }

  // ------------------------------------------------------------------ daily intake tracker
  const INTAKE_KEY = 'oxg.intake';
  const INTAKE_GH_KEY = 'oxg.intake.gh';
  const METRICS = [
    { k: 'calcium', label: 'Calcium', unit: 'mg', step: 10, kind: 'range', hint: 'from food, with meals' },
    { k: 'water', label: 'Fluids', unit: 'L', step: 0.1, kind: 'min', hint: 'all fluids, water first' },
    { k: 'sodium', label: 'Sodium', unit: 'mg', step: 50, kind: 'max', hint: 'keep under target' },
    { k: 'oxalate', label: 'Oxalate', unit: 'mg', step: 5, kind: 'max', hint: 'optional; recipe pages give per-serving values' },
  ];
  const DEFAULT_TARGETS = { calcium: [1000, 1200], water: [2.5, 3], sodium: 2300, oxalate: 100 };
  const pad2 = (n) => String(n).padStart(2, '0');
  const isoDate = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const todayIso = () => isoDate(new Date());
  const fromIso = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  let I = null; let intakeUI = { month: null, selected: null, inited: false }; let intakeTimer = null;

  function loadIntake() {
    const raw = lsGet(INTAKE_KEY, null) || {};
    I = { targets: Object.assign({}, DEFAULT_TARGETS, raw.targets || {}), days: raw.days || {}, lastSync: raw.lastSync || null };
  }
  function saveIntake() { lsSet(INTAKE_KEY, I); }
  function ensureIntake() { if (!I) loadIntake(); }
  const round1 = (n) => Math.round(n * 10) / 10;
  const dayEmpty = (day) => !METRICS.some((m) => day[m.k] != null) && !day.notes && !(day.items || []).length;
  // Store a day (or drop it when nothing is left in it) and stamp the edit time used by sync.
  function touchDay(iso, day) { if (dayEmpty(day)) delete I.days[iso]; else { day.updated = new Date().toISOString(); I.days[iso] = day; } saveIntake(); }
  // One serving of a food, Harvard row or recipe, as an intake item.
  function logTarget(kind, id) {
    if (kind === 'food') { const f = foodById.get(id); if (!f) return null; const sn = servingNutrition(f); return { t: 'food', id, name: f.name, serving: f.serving, ox: Number(f.oxalateNum) || 0, ca: sn ? Math.round(sn.calcium) : null }; }
    if (kind === 'harvard') { const h = harvById.get(id); if (!h) return null; return { t: 'harvard', id, name: hname(h), serving: h.serving, ox: Number(h.mg) || 0, ca: null }; }
    if (kind === 'recipe') { const r = recipeById.get(id); if (!r) return null; return { t: 'recipe', id, name: r.name, serving: '1 serving', ox: recipeOx(r).per, ca: r.nutrition && r.nutrition.calcium != null && !isNaN(+r.nutrition.calcium) ? Math.round(+r.nutrition.calcium) : null }; }
    return null;
  }
  // Add one serving to a day: the item goes on the day's list and its oxalate and calcium go into the day's totals.
  function logItem(kind, id, iso) {
    ensureIntake(); const it = logTarget(kind, id); if (!it) return null; iso = iso || todayIso();
    const day = Object.assign({}, I.days[iso] || {}); const items = (day.items || []).map((x) => Object.assign({}, x));
    const ex = items.find((x) => x.t === it.t && x.id === it.id);
    if (ex) ex.n = (ex.n || 1) + 1; else items.push(Object.assign({ n: 1 }, it));
    day.items = items; day.oxalate = round1((day.oxalate || 0) + it.ox); if (it.ca != null) day.calcium = Math.round((day.calcium || 0) + it.ca);
    touchDay(iso, day); return it;
  }
  function unlogItem(iso, idx) {
    const day = Object.assign({}, I.days[iso] || {}); const items = (day.items || []).slice(); const it = items[idx]; if (!it) return;
    const n = it.n || 1; items.splice(idx, 1);
    if (day.oxalate != null) day.oxalate = Math.max(0, round1(day.oxalate - it.ox * n));
    if (it.ca != null && day.calcium != null) day.calcium = Math.max(0, Math.round(day.calcium - it.ca * n));
    if (items.length) day.items = items; else { delete day.items; if (day.oxalate === 0) delete day.oxalate; if (day.calcium === 0) delete day.calcium; }
    touchDay(iso, day);
  }
  const itemSub = (it) => { const n = it.n || 1; return `${it.t === 'recipe' ? `${n} serving${n === 1 ? '' : 's'}` : n > 1 ? `${n} × ${esc(it.serving)}` : esc(it.serving)} · ${fmt(it.ox * n)} mg oxalate${it.ca != null ? ` · ${fmtN(it.ca * n, 0)} mg calcium` : ''}`; };
  const num = (v) => (v === '' || v == null || isNaN(+v) ? null : +v);

  // Status of one metric on one day: 'met' | 'near' | 'off' | 'none'
  function metricStatus(k, v) {
    if (v == null) return 'none';
    const t = I.targets[k];
    if (k === 'calcium' || k === 'water') { const [lo, hi] = t; if (v >= lo && (k === 'water' || v <= hi * 1.25)) return 'met'; if (v >= lo * 0.8) return 'near'; return 'off'; }
    if (v <= t) return 'met'; if (v <= t * 1.15) return 'near'; return 'off';
  }
  function dayScore(day) {
    if (!day) return null; let met = 0, n = 0;
    for (const m of METRICS) { const v = day[m.k]; if (v == null) continue; n++; const s = metricStatus(m.k, v); met += s === 'met' ? 1 : s === 'near' ? 0.5 : 0; }
    return n ? met / n : null;
  }
  function average(keys, k) { const vals = keys.map((d) => I.days[d] && I.days[d][k]).filter((v) => v != null); return vals.length ? { avg: vals.reduce((a, b) => a + b, 0) / vals.length, n: vals.length } : null; }
  function targetText(k) { const t = I.targets[k]; return Array.isArray(t) ? `${fmtN(t[0])} to ${fmtN(t[1])}` : (k === 'sodium' || k === 'oxalate' ? `under ${fmtN(t)}` : fmtN(t)); }
  // Progress toward a target: the lower bound for calcium and fluids, the limit for sodium and oxalate.
  function meterPct(k, v) { if (v == null) return 0; const t = I.targets[k]; const goal = Array.isArray(t) ? t[0] : t; return goal ? Math.max(0, Math.min(100, (v / goal) * 100)) : 0; }
  // Bar colour: calcium and fluids fill toward a goal, so the bar stays green. Sodium and oxalate are limits, so the bar warns near and past the limit.
  const barState = (k, v) => (k === 'calcium' || k === 'water' ? 'met' : metricStatus(k, v));
  function meterTile(m, v, line) { return `<div class="meter"><div class="l">${m.label}</div><div class="v">${v == null ? '–' : fmtN(v, m.k === 'water' || m.k === 'oxalate' ? 1 : 0)} <span>${m.unit}</span></div><div class="bar st-${barState(m.k, v)}"><i style="width:${meterPct(m.k, v)}%"></i></div><div class="t">${line || `Target ${targetText(m.k)}`}</div></div>`; }
  function weekDays(iso) { const d = fromIso(iso); const lead = (d.getDay() + 6) % 7; const out = []; for (let i = 0; i < 7; i++) out.push(isoDate(new Date(d.getFullYear(), d.getMonth(), d.getDate() - lead + i))); return out; }
  const scoreClass = (day) => { const sc = dayScore(day); return sc == null ? 'none' : sc >= 0.99 ? 'met' : sc >= 0.5 ? 'near' : 'off'; };
  const statusText = (iso) => (I.days[iso] && I.days[iso].updated ? 'Saved ' + new Date(I.days[iso].updated).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }) : 'Nothing logged yet');

  function renderIntake() {
    const v = $('#view-intake');
    if (!intakeUI.inited) {
      loadIntake();
      const t = new Date(); intakeUI.month = new Date(t.getFullYear(), t.getMonth(), 1); intakeUI.selected = todayIso(); intakeUI.inited = true;
      v.innerHTML = `
        <div class="row"><h1 class="grow">Daily intake</h1><button class="btn sm" type="button" data-act="i-toggle-cal" aria-expanded="false" aria-controls="i-cal" id="i-month-btn"></button></div>
        <div class="intake-grid">
          <div class="stack">
            <div id="i-week"></div>
            <div class="card" id="i-cal" hidden></div>
            <div class="card" id="i-editor"></div>
            <div class="card" id="i-logged"></div>
          </div>
          <div class="stack">
            <details class="fold" id="i-trends-d"><summary>Trends and averages</summary><div class="body"><div id="i-stats"></div><div id="i-trend"></div></div></details>
            <details class="fold"><summary>Targets</summary><div class="body" id="i-targets"></div></details>
            <details class="fold"><summary>Sync, backup, and restore</summary><div class="body" id="i-sync"></div></details>
            <p class="note">Entries stay in this browser unless you turn on sync. <a href="#/guide">Why these targets?</a></p>
          </div>
        </div>`;
      if (window.matchMedia && window.matchMedia('(min-width: 900px)').matches) $('#i-trends-d').open = true;
      bindIntake(v);
    }
    paintIntake();
  }
  function paintIntake() { paintWeek(); paintCalendar(); paintEditor(); paintStats(); paintTrend(); paintTargets(); paintSync(); }

  function paintWeek() {
    const days = weekDays(intakeUI.selected); const today = todayIso(); const DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    $('#i-week').innerHTML = `<div class="week-days">${days.map((iso, i) => `<button type="button" class="wk-day${iso === intakeUI.selected ? ' sel' : ''}${iso > today ? ' future' : ''}" data-day="${iso}" aria-pressed="${iso === intakeUI.selected}" aria-label="${esc(fromIso(iso).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }))}"><span class="dow">${DOW[i]}</span><span class="d">${+iso.slice(8)}</span><i class="dot ${scoreClass(I.days[iso])}"></i></button>`).join('')}</div>`;
    const sel = fromIso(intakeUI.selected); $('#i-month-btn').textContent = `${MONTHS[sel.getMonth()]} ${sel.getFullYear()}`;
  }
  function paintCalendar() {
    const m = intakeUI.month; const first = new Date(m.getFullYear(), m.getMonth(), 1); const days = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
    const lead = (first.getDay() + 6) % 7; // Monday first
    const today = todayIso();
    let cells = '';
    for (let i = 0; i < lead; i++) cells += '<div class="cal-cell empty"></div>';
    for (let d = 1; d <= days; d++) {
      const iso = `${m.getFullYear()}-${pad2(m.getMonth() + 1)}-${pad2(d)}`; const day = I.days[iso]; const sc = dayScore(day);
      const cls = sc == null ? 'none' : sc >= 0.99 ? 'met' : sc >= 0.5 ? 'near' : 'off';
      const dots = day ? METRICS.map((mm) => `<i class="dot ${metricStatus(mm.k, day[mm.k])}" title="${mm.label}"></i>`).join('') : '';
      cells += `<button type="button" class="cal-cell ${cls}${iso === intakeUI.selected ? ' sel' : ''}${iso === today ? ' today' : ''}${iso > today ? ' future' : ''}" data-day="${iso}"><span class="d">${d}</span><span class="dots">${dots}</span></button>`;
    }
    $('#i-cal').innerHTML = `
      <div class="row cal-head"><button class="btn sm" type="button" data-cal="-1" aria-label="Previous month">&larr;</button><h3 class="grow center" style="margin:0">${MONTHS[m.getMonth()]} ${m.getFullYear()}</h3><button class="btn sm" type="button" data-cal="1" aria-label="Next month">&rarr;</button><button class="btn sm" type="button" data-cal="0">Today</button></div>
      <div class="cal-grid cal-dow">${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => `<div>${d}</div>`).join('')}</div>
      <div class="cal-grid">${cells}</div>
      <div class="legend mt"><span><i class="sw met"></i>targets met</span><span><i class="sw near"></i>close</span><span><i class="sw off"></i>off target</span><span><i class="sw none"></i>not logged</span><span class="muted">Dots: calcium · fluids · sodium · oxalate</span></div>`;
  }
  function paintEditor() {
    const iso = intakeUI.selected; const day = I.days[iso] || {}; const d = fromIso(iso);
    const nice = d.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
    $('#i-editor').innerHTML = `
      <div class="row"><h3 class="grow" style="margin:0">${esc(nice)}</h3><span class="tiny muted" id="i-status">${esc(statusText(iso))}</span></div>
      <div class="metrics">${METRICS.map((m) => { const val = day[m.k]; return `
        <div class="metric" data-metric="${m.k}">
          <div class="grow"><div class="row nowrap"><label class="grow" for="i-${m.k}">${m.label}</label><span class="tiny muted">Target ${targetText(m.k)}</span></div><div class="bar st-${barState(m.k, val)}"><i style="width:${meterPct(m.k, val)}%"></i></div></div>
          <div class="num-in"><input id="i-${m.k}" data-m="${m.k}" type="number" min="0" step="${m.step}" inputmode="decimal" value="${val == null ? '' : esc(val)}" placeholder="0"><span>${m.unit}</span></div>
        </div>`; }).join('')}</div>
      <div class="actions"><button class="btn primary" type="button" data-act="i-pick" aria-expanded="false" aria-controls="i-picker">${ICON.plus}Food or recipe</button><button class="btn" type="button" data-act="i-water">${ICON.plus}250 ml water</button></div>
      <div class="picker i-picker" id="i-picker" hidden><label class="sr-only" for="i-pick-in">Search a food or recipe to log</label><input id="i-pick-in" placeholder="Search a food or recipe to log" autocomplete="off"><div class="dd"></div></div>`;
    paintLogged();
  }
  function paintLogged() {
    const iso = intakeUI.selected; const day = I.days[iso] || {}; const items = day.items || [];
    $('#i-logged').innerHTML = `<h3>Logged ${iso === todayIso() ? 'today' : 'this day'}</h3>
      ${items.length ? `<ul class="logged">${items.map((it, k) => `<li><div class="grow"><div class="name"><a href="#/${esc(it.t)}/${esc(it.id)}">${esc(it.name)}</a></div><div class="sub">${itemSub(it)}</div></div><button class="icon-btn" type="button" data-unlog="${k}" aria-label="Remove ${esc(it.name)}">${ICON.x}</button></li>`).join('')}</ul>` : '<p class="note">Foods and recipes you log appear here. Their oxalate and calcium are added to the numbers above.</p>'}
      <div class="field mt-s"><label for="i-notes">Notes</label><input id="i-notes" data-m="notes" value="${esc(day.notes || '')}" placeholder="Add a note for this day"></div>
      ${I.days[iso] ? '<div class="row mt-s"><button class="btn sm danger" type="button" data-act="i-delete">Delete this day</button></div>' : ''}`;
  }
  // Update bars, dots and the saved time without touching the inputs (keeps focus while typing).
  function paintMeters() {
    const iso = intakeUI.selected; const day = I.days[iso] || {};
    for (const m of METRICS) { const bar = $(`[data-metric="${m.k}"] .bar`, $('#i-editor')); if (!bar) continue; bar.className = 'bar st-' + barState(m.k, day[m.k]); bar.firstElementChild.style.width = meterPct(m.k, day[m.k]) + '%'; }
    const st = $('#i-status'); if (st) st.textContent = statusText(iso);
  }
  // Save what is typed in the day editor. Runs shortly after typing stops and when a field loses focus.
  function commitEditor() {
    clearTimeout(intakeTimer); intakeTimer = null;
    const iso = intakeUI.selected; const prev = I.days[iso] || {}; const day = Object.assign({}, prev);
    for (const m of METRICS) { const el = $(`#i-${m.k}`); if (!el) return; const val = num(el.value); if (val == null) delete day[m.k]; else day[m.k] = val; }
    const ne = $('#i-notes'); const notes = ne ? ne.value.trim() : (prev.notes || ''); if (notes) day.notes = notes; else delete day.notes;
    const strip = (x) => { const c = Object.assign({}, x); delete c.updated; return JSON.stringify(c); };
    if (strip(day) === strip(prev)) return;
    touchDay(iso, day); paintWeek(); paintCalendar(); paintMeters(); paintStats(); paintTrend();
    if (document.activeElement !== ne) paintLogged();
  }
  function openLogPicker() {
    const box = $('#i-picker'); const dd = $('.dd', box); const q = $('#i-pick-in').value.trim();
    if (q.length < 2) { dd.classList.remove('open'); dd.innerHTML = ''; return; }
    const res = search(q, 6);
    const items = res.foods.map((x) => ({ k: 'food', o: x.e.obj })).concat(res.recipes.map((x) => ({ k: 'recipe', o: x.e.obj })), res.harvard.map((x) => ({ k: 'harvard', o: x.e.obj }))).slice(0, 14);
    dd.innerHTML = items.length ? items.map((it) => it.k === 'food'
      ? `<div data-logpick="food:${it.o.id}"><span>${highlight(it.o.name, q)} <span class="s">${esc(it.o.serving)}</span></span>${mgSpan(it.o.oxalateMg, it.o.riskLevel)}</div>`
      : it.k === 'recipe' ? `<div data-logpick="recipe:${it.o.id}"><span>${highlight(it.o.name, q)} <span class="s">1 serving · recipe</span></span><span class="mg ${riskClass(it.o.riskLevel || recipeRisk(recipeOx(it.o).per))}">${fmt(recipeOx(it.o).per)} mg</span></div>`
        : `<div data-logpick="harvard:${it.o.id}"><span>${highlight(hname(it.o), q)} <span class="s">${esc(it.o.serving)} · Harvard</span></span><span class="mg ${riskClass(foodRisk(it.o.mg))}">${fmt(it.o.mg)} mg</span></div>`).join('') : '<div class="muted small">No match. Type the numbers in above.</div>';
    dd.classList.add('open');
  }
  function paintStats() {
    const keys = Object.keys(I.days).sort();
    const last = (n) => { const out = []; for (let i = 0; i < n; i++) { const d = new Date(); d.setDate(d.getDate() - i); out.push(isoDate(d)); } return out; };
    const wk = last(7), mo = last(30);
    const m = intakeUI.month; const monthKeys = keys.filter((k) => k.startsWith(`${m.getFullYear()}-${pad2(m.getMonth() + 1)}`));
    const cell = (mm, ks) => { const a = average(ks, mm.k); return `<td class="num">${a ? `<span class="st-${metricStatus(mm.k, a.avg)}">${fmtN(a.avg, mm.k === 'water' || mm.k === 'oxalate' ? 1 : 0)}</span> <span class="tiny muted">${a.n}d</span>` : '<span class="muted">–</span>'}</td>`; };
    let streak = 0; for (let i = 0; ; i++) { const d = new Date(); d.setDate(d.getDate() - i); const k = isoDate(d); if (I.days[k] && dayScore(I.days[k]) >= 0.99) streak++; else if (i === 0 && !I.days[k]) continue; else break; if (i > 400) break; }
    $('#i-stats').innerHTML = `<h3>Averages</h3><div class="tbl-wrap"><table class="tbl"><tr><th></th><th class="num">7 days</th><th class="num">30 days</th><th class="num">${MONTHS[m.getMonth()].slice(0, 3)}</th></tr>${METRICS.map((mm) => `<tr><th>${mm.label} <span class="tiny muted">${mm.unit}</span></th>${cell(mm, wk)}${cell(mm, mo)}${cell(mm, monthKeys)}</tr>`).join('')}</table></div>
      <p class="note mt-s">${keys.length} day${keys.length === 1 ? '' : 's'} logged${keys.length ? `, first ${esc(keys[0])}` : ''}.${streak ? ` Current streak with all targets met: ${streak} day${streak === 1 ? '' : 's'}.` : ''}</p>`;
  }
  function paintTrend() {
    const n = 30; const days = []; for (let i = n - 1; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); days.push(isoDate(d)); }
    const W = 600, H = 90, padL = 34, padB = 16, bw = (W - padL - 4) / n;
    const charts = METRICS.map((m) => {
      const vals = days.map((k) => (I.days[k] ? I.days[k][m.k] : null));
      const t = I.targets[m.k]; const tHi = Array.isArray(t) ? t[1] : t; const tLo = Array.isArray(t) ? t[0] : null;
      const max = Math.max(tHi * 1.3, ...vals.filter((x) => x != null), 1);
      const y = (v) => H - padB - (v / max) * (H - padB - 6);
      const bars = vals.map((v, i) => { if (v == null) return ''; const x = padL + i * bw + 1; const h = Math.max(2, (H - padB) - y(v)); const st = metricStatus(m.k, v);
        return `<rect class="bar ${st}" x="${x.toFixed(1)}" y="${y(v).toFixed(1)}" width="${(bw - 2).toFixed(1)}" height="${h.toFixed(1)}" rx="2"><title>${days[i]}: ${fmt(v, m.k === 'water' ? 1 : 0)} ${m.unit}</title></rect>`; }).join('');
      const band = tLo != null ? `<rect class="band" x="${padL}" y="${y(tHi).toFixed(1)}" width="${W - padL - 4}" height="${(y(tLo) - y(tHi)).toFixed(1)}"/>` : `<line class="target" x1="${padL}" x2="${W - 4}" y1="${y(tHi).toFixed(1)}" y2="${y(tHi).toFixed(1)}"/>`;
      const logged = vals.filter((x) => x != null).length;
      return `<div class="trend"><div class="row"><b>${m.label}</b><span class="tiny muted">${m.unit} · target ${targetText(m.k)} · ${logged}/${n} days</span></div>
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${m.label} over the last ${n} days" preserveAspectRatio="none">
          <line class="axis" x1="${padL}" x2="${W - 4}" y1="${H - padB}" y2="${H - padB}"/>
          <text class="ax" x="${padL - 4}" y="${y(tHi) + 4}" text-anchor="end">${tHi}</text><text class="ax" x="${padL - 4}" y="${H - padB}" text-anchor="end">0</text>
          ${band}${bars}
          <text class="ax" x="${padL}" y="${H - 3}">${days[0].slice(5)}</text><text class="ax" x="${W - 4}" y="${H - 3}" text-anchor="end">${days[n - 1].slice(5)}</text>
        </svg></div>`;
    }).join('');
    $('#i-trend').innerHTML = `<h3 class="mt">Last 30 days</h3><p class="note">The shaded band or dotted line is the target.</p>${charts}`;
  }
  function paintTargets() {
    $('#i-targets').innerHTML = `<p class="note">Defaults follow the guide: calcium 1,000–1,200 mg with meals, fluids 2.5–3 L, sodium under 2,300 mg, oxalate under 100 mg (only relevant if a 24-hour urine showed high oxalate).</p>
      <div class="fields mt">
        <div class="field"><label>Calcium min (mg)</label><input data-t="calcium.0" type="number" value="${I.targets.calcium[0]}"></div>
        <div class="field"><label>Calcium max (mg)</label><input data-t="calcium.1" type="number" value="${I.targets.calcium[1]}"></div>
        <div class="field"><label>Fluids min (L)</label><input data-t="water.0" type="number" step="0.1" value="${I.targets.water[0]}"></div>
        <div class="field"><label>Fluids goal (L)</label><input data-t="water.1" type="number" step="0.1" value="${I.targets.water[1]}"></div>
        <div class="field"><label>Sodium max (mg)</label><input data-t="sodium" type="number" value="${I.targets.sodium}"></div>
        <div class="field"><label>Oxalate max (mg)</label><input data-t="oxalate" type="number" value="${I.targets.oxalate}"></div>
      </div>
      <div class="row mt"><button class="btn sm" type="button" data-act="i-targets-save">Save targets</button><button class="btn sm" type="button" data-act="i-targets-reset">Reset to defaults</button></div>`;
  }
  function paintSync() {
    const gh = lsGet(INTAKE_GH_KEY, { owner: 'goodkidneys', repo: '', branch: 'main', path: 'intake.json', token: '' });
    $('#i-sync').innerHTML = `
      <p class="note">Entries stay in this browser. To keep them across devices, create a <b>private</b> GitHub repository (for example <code>oxalates-private</code>, empty is fine) and a <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">fine-grained token</a> limited to that repository with <b>Contents: Read and write</b>. Sync merges both sides day by day (newest edit wins) and never touches the public site repository.</p>
      <div class="fields mt">
        <div class="field"><label for="ig-owner">Owner</label><input id="ig-owner" value="${esc(gh.owner)}"></div>
        <div class="field"><label for="ig-repo">Private repository</label><input id="ig-repo" value="${esc(gh.repo)}" placeholder="oxalates-private"></div>
        <div class="field"><label for="ig-branch">Branch</label><input id="ig-branch" value="${esc(gh.branch || 'main')}"></div>
        <div class="field"><label for="ig-path">File</label><input id="ig-path" value="${esc(gh.path || 'intake.json')}"></div>
        <div class="field" style="grid-column:1/-1"><label for="ig-token">Token</label><input id="ig-token" type="password" value="${esc(gh.token)}" autocomplete="off" placeholder="github_pat_…"></div>
      </div>
      <div class="row mt"><button class="btn sm primary" type="button" data-act="i-gh-save">Save settings</button><button class="btn sm" type="button" data-act="i-sync" ${gh.token && gh.repo ? '' : 'disabled'}>Sync now</button>${gh.token ? '<button class="btn sm danger" type="button" data-act="i-gh-forget">Forget token</button>' : ''}</div>
      <p class="tiny muted mt">${I.lastSync ? 'Last synced ' + esc(new Date(I.lastSync).toLocaleString()) : 'Never synced.'}</p>
      <hr class="sep">
      <div class="row"><button class="btn sm" type="button" data-act="i-export-json">Download JSON</button><button class="btn sm" type="button" data-act="i-export-csv">Download CSV</button><label class="btn sm" for="i-import">Import JSON<input id="i-import" type="file" accept="application/json,.json" class="sr-only"></label><button class="btn sm danger" type="button" data-act="i-clear">Erase all entries</button></div>`;
  }

  function mergeIntake(remote) {
    if (!remote || typeof remote !== 'object') return 0; let changed = 0;
    const rd = remote.days || {};
    for (const k of Object.keys(rd)) { const a = I.days[k], b = rd[k]; if (!b || typeof b !== 'object') continue; if (!a || (b.updated || '') > (a.updated || '')) { I.days[k] = b; changed++; } }
    if (remote.targets && (remote.targetsUpdated || '') > (I.targetsUpdated || '')) { I.targets = Object.assign({}, DEFAULT_TARGETS, remote.targets); I.targetsUpdated = remote.targetsUpdated; changed++; }
    return changed;
  }
  function exportIntake() { return { version: 1, exported: new Date().toISOString(), targets: I.targets, targetsUpdated: I.targetsUpdated || null, days: I.days }; }
  function download(name, text, type) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
  function intakeCsv() { const keys = Object.keys(I.days).sort(); const q = (s) => '"' + String(s == null ? '' : s).replace(/"/g, '""') + '"'; return ['date,calcium_mg,water_l,sodium_mg,oxalate_mg,notes'].concat(keys.map((k) => { const d = I.days[k]; if (d.deleted) return null; return [k, d.calcium, d.water, d.sodium, d.oxalate, q(d.notes)].map((x) => (x == null ? '' : x)).join(','); }).filter(Boolean)).join('\n') + '\n'; }

  async function syncIntake() {
    const gh = lsGet(INTAKE_GH_KEY, null); if (!gh || !gh.token || !gh.repo) { toast('Save the private repository settings first'); return; }
    const btn = $('[data-act="i-sync"]'); btn.disabled = true; btn.textContent = 'Syncing…';
    try {
      let sha = null, remote = null;
      try { const file = await ghFetch(gh, `contents/${gh.path}?ref=${encodeURIComponent(gh.branch || 'main')}`); sha = file.sha; remote = JSON.parse(b64decode(file.content)); }
      catch (e) { if (!/404/.test(e.message)) throw e; }
      const pulled = remote ? mergeIntake(remote) : 0;
      const out = JSON.stringify(exportIntake(), null, 2);
      const same = remote && JSON.stringify(remote.days) === JSON.stringify(I.days) && JSON.stringify(remote.targets) === JSON.stringify(I.targets);
      if (!same) await ghFetch(gh, `contents/${gh.path}`, { method: 'PUT', body: JSON.stringify(Object.assign({ message: 'Update intake log ' + todayIso(), content: b64encode(out), branch: gh.branch || 'main' }, sha ? { sha } : {})) });
      I.lastSync = new Date().toISOString(); saveIntake(); paintIntake();
      toast(same ? 'Already in sync' : `Synced (${pulled} day${pulled === 1 ? '' : 's'} pulled)`);
    } catch (e) { console.error(e); alert('Sync failed: ' + e.message + '\n\nCheck that the repository exists, the token has Contents read/write on it, and the branch name is right.'); }
    finally { btn.disabled = false; btn.textContent = 'Sync now'; }
  }

  function bindIntake(v) {
    v.addEventListener('click', (e) => {
      const cell = e.target.closest('[data-day]'); if (cell) { commitEditor(); intakeUI.selected = cell.dataset.day; const d = fromIso(intakeUI.selected); intakeUI.month = new Date(d.getFullYear(), d.getMonth(), 1); paintWeek(); paintCalendar(); paintEditor(); paintStats(); return; }
      const nav = e.target.closest('[data-cal]'); if (nav) { commitEditor(); const n = +nav.dataset.cal; if (n === 0) { const t = new Date(); intakeUI.month = new Date(t.getFullYear(), t.getMonth(), 1); intakeUI.selected = todayIso(); } else intakeUI.month = new Date(intakeUI.month.getFullYear(), intakeUI.month.getMonth() + n, 1); paintWeek(); paintCalendar(); paintEditor(); paintStats(); return; }
      const lp = e.target.closest('[data-logpick]'); if (lp) { commitEditor(); const i = lp.dataset.logpick.indexOf(':'); const it = logItem(lp.dataset.logpick.slice(0, i), lp.dataset.logpick.slice(i + 1), intakeUI.selected); paintIntake(); if (it) toast('Added ' + it.name); return; }
      const un = e.target.closest('[data-unlog]'); if (un) { commitEditor(); unlogItem(intakeUI.selected, +un.dataset.unlog); paintIntake(); return; }
      const btn = e.target.closest('[data-act]'); if (!btn) return; const act = btn.dataset.act;
      if (act === 'i-toggle-cal') { const cal = $('#i-cal'); cal.hidden = !cal.hidden; btn.setAttribute('aria-expanded', cal.hidden ? 'false' : 'true'); }
      else if (act === 'i-pick') { const box = $('#i-picker'); box.hidden = !box.hidden; btn.setAttribute('aria-expanded', box.hidden ? 'false' : 'true'); if (!box.hidden) $('#i-pick-in').focus(); }
      else if (act === 'i-water') { commitEditor(); const iso = intakeUI.selected; const day = Object.assign({}, I.days[iso] || {}); day.water = Math.round(((day.water || 0) + 0.25) * 100) / 100; touchDay(iso, day); paintIntake(); toast('Added 250 ml'); }
      else if (act === 'i-delete') { if (confirm('Delete everything logged for ' + intakeUI.selected + '?')) { clearTimeout(intakeTimer); delete I.days[intakeUI.selected]; saveIntake(); paintIntake(); } }
      else if (act === 'i-targets-save') { const t = JSON.parse(JSON.stringify(I.targets)); $$('[data-t]', v).forEach((inp) => { const val = num(inp.value); if (val == null) return; const [k, i] = inp.dataset.t.split('.'); if (i != null) t[k][+i] = val; else t[k] = val; }); I.targets = t; I.targetsUpdated = new Date().toISOString(); saveIntake(); paintIntake(); toast('Targets saved'); }
      else if (act === 'i-targets-reset') { I.targets = JSON.parse(JSON.stringify(DEFAULT_TARGETS)); I.targetsUpdated = new Date().toISOString(); saveIntake(); paintIntake(); }
      else if (act === 'i-gh-save') { lsSet(INTAKE_GH_KEY, { owner: $('#ig-owner').value.trim(), repo: $('#ig-repo').value.trim(), branch: $('#ig-branch').value.trim() || 'main', path: $('#ig-path').value.trim() || 'intake.json', token: $('#ig-token').value.trim() }); toast('Sync settings saved in this browser'); paintSync(); }
      else if (act === 'i-gh-forget') { try { localStorage.removeItem(INTAKE_GH_KEY); } catch (err) { /* ignore */ } paintSync(); }
      else if (act === 'i-sync') { commitEditor(); syncIntake(); }
      else if (act === 'i-export-json') { commitEditor(); download('oxalate-intake-' + todayIso() + '.json', JSON.stringify(exportIntake(), null, 2), 'application/json'); }
      else if (act === 'i-export-csv') { commitEditor(); download('oxalate-intake-' + todayIso() + '.csv', intakeCsv(), 'text/csv'); }
      else if (act === 'i-clear') { if (confirm('Erase every intake entry stored in this browser? (A synced copy in your private repository is not touched.)')) { clearTimeout(intakeTimer); I.days = {}; saveIntake(); paintIntake(); } }
    });
    v.addEventListener('change', (e) => {
      if (e.target.dataset.m) commitEditor();
      if (e.target.id === 'i-import' && e.target.files[0]) { const r = new FileReader(); r.onload = () => { try { const n = mergeIntake(JSON.parse(r.result)); saveIntake(); paintIntake(); toast(`Imported ${n} day${n === 1 ? '' : 's'}`); } catch (err) { alert('Could not read that file: ' + err.message); } }; r.readAsText(e.target.files[0]); e.target.value = ''; }
    });
    v.addEventListener('input', (e) => {
      if (e.target.id === 'i-pick-in') { openLogPicker(); return; }
      if (e.target.dataset.m) { clearTimeout(intakeTimer); intakeTimer = setTimeout(commitEditor, 500); }
    });
    v.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && e.target.dataset.m) { e.preventDefault(); commitEditor(); e.target.blur(); }
      if (e.target.id === 'i-pick-in') { const items = $$('[data-logpick]', $('#i-picker')); if (e.key === 'Enter' && items.length) { e.preventDefault(); items[0].click(); } else if (e.key === 'Escape') { $('#i-picker').hidden = true; } }
    });
  }

  // ------------------------------------------------------------------ sources
  function renderSources() {
    $('#sourcesMeta').innerHTML = `Curated foods: ${FOODS.length} (updated ${esc(FMETA.lastUpdated || '')}) · Harvard rows: ${HARV.length} (posted ${esc(HMETA.posted || '')}, imported ${esc(HMETA.importedOn || '')}) · Recipes: ${RECIPES.length}`;
    const el = $('#changelog'); if (el.dataset.done) return;
    el.innerHTML = (LOG.releases || []).map((rel, k) => {
      const groups = {}; for (const c of rel.changes || []) (groups[c.field] = groups[c.field] || []).push(c);
      const fieldLabel = { added: 'Added', removed: 'Removed', oxalateMg: 'Oxalate value changed', riskLevel: 'Risk level changed', serving: 'Serving changed', category: 'Category corrected', source: 'Source relabelled', name: 'Renamed' };
      const nameOf = (id) => (foodById.get(id) ? `<a href="#/food/${id}">${esc(foodById.get(id).name)}</a>` : `<code>${esc(id)}</code>`);
      return `<details${k === 0 ? ' open' : ''}><summary>${esc(rel.date)} — ${esc(rel.title)} <span class="muted">(${(rel.changes || []).length} changes)</span></summary><div class="body">
        <p>${esc(rel.summary)}</p>
        ${Object.entries(groups).map(([field, list]) => `<h3 class="mt">${esc(fieldLabel[field] || field)} <span class="muted">(${list.length})</span></h3><div class="tbl-wrap"><table class="tbl"><tr><th>Food</th><th>Before</th><th>After</th><th>Why</th></tr>${list.map((c) => `<tr><td>${nameOf(c.id)}</td><td>${esc(c.before == null ? '–' : c.before)}</td><td>${esc(c.after == null ? '–' : c.after)}</td><td class="small">${esc(c.why)}</td></tr>`).join('')}</table></div>`).join('')}
      </div></details>`;
    }).join('') || '<p class="muted">No changes recorded.</p>';
    el.dataset.done = '1';
  }

  // ------------------------------------------------------------------ theme
  function toggleTheme() {
    const cur = document.documentElement.getAttribute('data-theme');
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const next = (cur ? cur === 'dark' : prefersDark) ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next); try { localStorage.setItem('oxg.theme', next); } catch (e) { /* ignore */ }
  }

  // ------------------------------------------------------------------ init
  function init() {
    $('#searchInput').addEventListener('input', onSearchInput);
    $('#searchInput').addEventListener('keydown', onSearchKey);
    $('#searchClear').addEventListener('click', () => { $('#searchInput').value = ''; $('#searchWrap').classList.remove('has-value'); location.hash = '#/'; });
    document.addEventListener('click', (e) => {
      if (e.target.closest('[data-back]')) { goBack(); return; }
      if (e.target.closest('[data-theme-toggle]')) { toggleTheme(); return; }
      const all = e.target.closest('[data-steps-all]'); if (all) { const ol = all.parentElement.querySelector('.steps'); if (ol) ol.classList.remove('collapsed'); all.remove(); return; }
      const log = e.target.closest('[data-log]');
      if (log) { const i = log.dataset.log.indexOf(':'); const it = logItem(log.dataset.log.slice(0, i), log.dataset.log.slice(i + 1)); if (it) toast('Added to today: ' + it.name); }
    });
    document.addEventListener('keydown', (e) => { if (e.key === '/' && !/input|textarea|select/i.test(document.activeElement.tagName)) { e.preventDefault(); $('#searchInput').focus(); } });
    window.addEventListener('hashchange', route);
    route();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

  // expose a little for debugging in the console
  window.OXG = { search, FOODS, HARV, RECIPES, ingredientCalc, parseServing };
})();
