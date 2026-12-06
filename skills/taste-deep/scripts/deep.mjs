// taste-deep crawler. Usage: node deep.mjs <url> <outRoot> [--pages 8] [--steps 28] [--budget 240]
// Writes <outRoot>/<domain>/{pages/<slug>/..., site.json}. No LLM calls: pure measurement.
// Sites that block automated browsers are recorded as blocked and skipped; nothing here tries to evade bot checks.
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const argv = process.argv.slice(2);
const startUrl = argv[0].startsWith('http') ? argv[0] : 'https://' + argv[0];
const outRoot = argv[1];
const opt = (k, d) => { const i = argv.indexOf('--' + k); return i > -1 ? argv[i + 1] : d; };
const MAXP = +opt('pages', 8), MAXSTEPS = +opt('steps', 28), BUDGET = +opt('budget', 240) * 1000;
const domain = new URL(startUrl).hostname.replace(/^www\./, '');
const siteDir = path.join(outRoot, domain);
fs.mkdirSync(siteDir, { recursive: true });

function findChrome() {
  if (process.env.TASTE_CHROME) return process.env.TASTE_CHROME;
  const base = path.join(os.homedir(), 'AppData/Local/ms-playwright');
  const dirs = fs.readdirSync(base).filter(d => /^chromium-\d+$/.test(d)).sort((a, b) => +b.split('-')[1] - +a.split('-')[1]);
  for (const d of dirs) { const p = path.join(base, d, 'chrome-win64/chrome.exe'); if (fs.existsSync(p)) return p; }
  throw new Error('no chromium found');
}

const sleep = ms => new Promise(r => setTimeout(r, ms));
const t0 = Date.now();
const log = (...a) => console.log(`[${((Date.now() - t0) / 1000).toFixed(0)}s]`, domain, ...a);
const safe = async (label, fn, errs) => { try { return await fn(); } catch (e) { errs.push(label + ': ' + String(e.message).split('\n')[0].slice(0, 160)); return null; } };

// ---------------- in-page helpers ----------------
const DISMISS_JS = () => {
  const vw = innerWidth, vh = innerHeight; let removed = 0;
  document.querySelectorAll('body *').forEach(el => {
    const s = getComputedStyle(el);
    if (s.position !== 'fixed' && s.position !== 'sticky') return;
    const r = el.getBoundingClientRect(); if (r.width * r.height === 0) return;
    const cover = (r.width * r.height) / (vw * vh); const z = parseInt(s.zIndex) || 0;
    const txt = (el.innerText || '').toLowerCase().slice(0, 400);
    const isHeader = el.tagName === 'HEADER' || el.querySelector('nav') || el.matches('nav');
    const consent = /cookie|consent|we use cookies|privacy|gdpr|newsletter|subscribe|sign up for|% off/.test(txt);
    if (!isHeader && ((cover > 0.25 && z >= 10) || (consent && cover > 0.02 && r.top > vh * 0.3) || (consent && cover > 0.1))) { el.remove(); removed++; }
  });
  document.documentElement.style.overflow = 'auto'; if (document.body) document.body.style.overflow = 'auto';
  return removed;
};
async function dismiss(page) {
  const names = ['Accept all', 'Accept All Cookies', 'Accept', 'I agree', 'Agree', 'Allow all', 'Got it', 'Reject all', 'Reject', 'Decline', 'No thanks', 'Close'];
  for (const n of names) {
    try { const l = page.getByRole('button', { name: new RegExp('^\\s*' + n + '\\s*$', 'i') }).first(); if (await l.isVisible({ timeout: 120 })) { await l.click({ timeout: 700 }); await sleep(150); } } catch {}
  }
  for (const f of page.frames().slice(1, 6)) { try { const l = f.getByRole('button', { name: /^(close|accept|reject|no thanks)/i }).first(); if (await l.isVisible({ timeout: 80 })) await l.click({ timeout: 500 }); } catch {} }
  return (await page.evaluate(DISMISS_JS).catch(() => 0)) || 0;
}

const TOKENS_JS = () => {
  const els = [...document.body.querySelectorAll('*')].filter(e => { const s = getComputedStyle(e), b = e.getBoundingClientRect(); return s.display !== 'none' && s.visibility !== 'hidden' && b.width > 0 && b.height > 0; });
  const m = (k, c) => { k && c.set(k, (c.get(k) || 0) + 1); };
  const top = (c, n) => [...c].sort((a, b) => b[1] - a[1]).slice(0, n).map(([v, k]) => [v, k]);
  const fg = new Map(), fam = new Map(), sz = new Map(), wt = new Map(), rad = new Map(), sh = new Map(), tr = new Map(), sp = new Map(), ls = new Map(), area = new Map(), lh = new Map(); let tot = 0;
  for (const e of els) {
    const s = getComputedStyle(e), b = e.getBoundingClientRect();
    if (s.backgroundColor !== 'rgba(0, 0, 0, 0)') { const a = b.width * b.height; area.set(s.backgroundColor, (area.get(s.backgroundColor) || 0) + a); tot += a; }
    if ([...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) {
      m(s.color, fg); m(s.fontSize, sz); m(s.fontWeight, wt); m(s.fontFamily.split(',')[0].replace(/["']/g, ''), fam);
      if (s.letterSpacing !== 'normal') m(s.fontSize + '/' + s.letterSpacing, ls);
      m(s.fontSize + '/' + s.lineHeight, lh);
    }
    if (s.borderRadius !== '0px') m(s.borderRadius, rad);
    if (s.boxShadow !== 'none') m(s.boxShadow.slice(0, 120), sh);
    if (s.transitionDuration !== '0s') m(s.transitionProperty.slice(0, 30) + ' ' + s.transitionDuration + ' ' + s.transitionTimingFunction.slice(0, 40), tr);
    for (const p of ['gap', 'paddingTop', 'paddingBottom', 'marginTop', 'marginBottom']) { const v = s[p]; if (v && v !== '0px' && v.endsWith('px')) m(v, sp); }
  }
  const H = {}; for (const t of ['h1', 'h2', 'h3', 'h4']) { const e = document.querySelector(t); if (e) { const s = getComputedStyle(e); H[t] = [s.fontSize, s.fontWeight, s.lineHeight, s.letterSpacing, s.fontFamily.split(',')[0].replace(/["']/g, ''), s.textTransform, s.textAlign].join(' | '); } }
  const btn = new Map(); document.querySelectorAll('button,a[role=button],a[class*=btn],a[class*=button],a[class*=cta]').forEach(e => { const s = getComputedStyle(e), b = e.getBoundingClientRect(); if (b.width > 0) m([s.fontSize, s.fontWeight, s.borderRadius, s.paddingTop + ' ' + s.paddingLeft, s.backgroundColor, s.color, s.textTransform, Math.round(b.height) + 'h'].join(' | '), btn); });
  let fv = false, rm = false, ct = false, sn = false;
  for (const sh of document.styleSheets) { try { for (const r of sh.cssRules) { const t = r.cssText || ''; if (t.includes(':focus-visible')) fv = true; if (t.includes('prefers-reduced-motion')) rm = true; if (t.includes('prefers-color-scheme')) ct = true; if (t.includes('scroll-snap')) sn = true; } } catch { } }
  const imgs = [...document.images].filter(i => i.naturalWidth > 80 && i.getBoundingClientRect().width > 40).slice(0, 14).map(i => (i.naturalWidth / i.naturalHeight).toFixed(2) + ':1@' + Math.round(i.getBoundingClientRect().width) + 'w');
  let grid = null, ga = 0; for (const e of els) { const s = getComputedStyle(e); if (s.display === 'grid') { const c = s.gridTemplateColumns.split(/\s+(?![^()]*\))/).filter(Boolean); const b = e.getBoundingClientRect(); if (c.length >= 2 && b.width * b.height > ga) { ga = b.width * b.height; grid = c.length + ' cols, gap ' + s.gap; } } }
  const mw = [...new Set([...document.querySelectorAll('main,[class*=container],[class*=wrapper],section>div')].map(e => getComputedStyle(e).maxWidth).filter(x => x !== 'none'))].slice(0, 5);
  const body = getComputedStyle(document.body);
  return { h: document.documentElement.scrollHeight, bodyBg: body.backgroundColor, bgArea: [...area].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([v, a]) => [v, +(a / tot * 100).toFixed(1)]), text: top(fg, 7), fam: top(fam, 5), sizes: top(sz, 10), weights: top(wt, 5), tracking: top(ls, 6), lineHeights: top(lh, 6), H, radii: top(rad, 6), shadows: top(sh, 5), trans: top(tr, 6), spacing: top(sp, 14), buttons: top(btn, 5), fv, rm, colorScheme: ct, scrollSnap: sn, imgs, grid, maxw: mw };
};

const SECTIONS_JS = () => {
  const root = (() => { const base = document.querySelector('main') || document.body; let best = base, bestN = 0; const q = [[base, 0]]; while (q.length) { const [e, d] = q.shift(); const kids = [...e.children].filter(c => { const r = c.getBoundingClientRect(); return r.height > 100 && r.width > innerWidth * 0.7 && !/^(script|style|link|header|footer|nav)$/i.test(c.tagName); }); if (kids.length > bestN) { best = e; bestN = kids.length; } if (d < 6) for (const c of e.children) if (c.getBoundingClientRect().height > 300) q.push([c, d + 1]); } return best; })();
  const bgOf = el => { let e = el; while (e && e !== document.documentElement) { const c = getComputedStyle(e).backgroundColor; if (c !== 'rgba(0, 0, 0, 0)' && c !== 'transparent') return c; e = e.parentElement; } return 'transparent'; };
  const out = []; const hdr = document.querySelector('header'); if (hdr) out.push({ kind: 'header', top: 0, h: Math.round(hdr.getBoundingClientRect().height), pos: getComputedStyle(hdr).position, bg: bgOf(hdr), links: hdr.querySelectorAll('a').length });
  const kids = [...root.children].filter(c => c.getBoundingClientRect().height > 100 && !/^(script|style|link|header|footer)$/i.test(c.tagName));
  for (const c of kids.slice(0, 26)) {
    const r = c.getBoundingClientRect(); const hd = c.querySelector('h1,h2,h3'); const hs = hd ? getComputedStyle(hd) : null;
    let layout = 'block'; let probe = c; for (let i = 0; i < 3 && probe; i++) { const s = getComputedStyle(probe); if (s.display === 'grid') { layout = 'grid ' + s.gridTemplateColumns.split(/\s+(?![^()]*\))/).filter(Boolean).length + 'col'; break; } if (s.display === 'flex' && probe.children.length > 1) { layout = 'flex ' + s.flexDirection + ' x' + probe.children.length; break; } probe = probe.children.length === 1 ? probe.children[0] : [...probe.children].find(x => x.getBoundingClientRect().height > r.height * 0.5) || null; }
    out.push({ kind: c.tagName.toLowerCase() + (c.id ? '#' + c.id : ''), top: Math.round(r.top + scrollY), h: Math.round(r.height), w: Math.round(r.width), bg: bgOf(c), heading: hd ? (hd.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 70) : '', hSize: hs ? hs.fontSize : '', hAlign: hs ? hs.textAlign : '', layout, imgs: c.querySelectorAll('img,picture,canvas').length, video: c.querySelectorAll('video').length, links: c.querySelectorAll('a').length, buttons: c.querySelectorAll('button,[class*=btn],[class*=button]').length, form: c.querySelectorAll('form,input').length });
  }
  const ft = document.querySelector('footer'); if (ft) { const r = ft.getBoundingClientRect(); out.push({ kind: 'footer', top: Math.round(r.top + scrollY), h: Math.round(r.height), bg: bgOf(ft), links: ft.querySelectorAll('a').length, layout: (() => { const g = [...ft.querySelectorAll('*')].find(e => getComputedStyle(e).display === 'grid'); return g ? 'grid ' + getComputedStyle(g).gridTemplateColumns.split(/\s+(?![^()]*\))/).filter(Boolean).length + 'col' : 'flex/block'; })() }); }
  return out;
};

const PREP_SAMPLER_JS = () => {
  const flag = [], bigs = []; const all = document.body.querySelectorAll('*');
  for (const el of all) {
    const s = getComputedStyle(el), r = el.getBoundingClientRect(); if (s.display === 'none') continue;
    const fx = s.transform !== 'none' || parseFloat(s.opacity) < 1 || s.position === 'fixed' || s.position === 'sticky' || s.willChange !== 'auto' || s.clipPath !== 'none' || s.filter !== 'none' || (s.animationTimeline && s.animationTimeline !== 'auto') || (el.getAttribute('style') || '').length > 0 && /transform|opacity|--/.test(el.getAttribute('style'));
    if (r.width === 0 || r.height === 0) { if (fx && flag.length < 200) flag.push(el); continue; }
    const big = r.height >= 120 && r.width >= 200;
    if (fx && flag.length < 200) flag.push(el); else if (big && bigs.length < 160) bigs.push(el);
  }
  const cands = [...new Set([...flag, ...bigs])].slice(0, 340);
  window.__tc = cands;
  window.__mut = new Map();
  try { new MutationObserver(list => { for (const m of list) { const el = m.target; let r = window.__mut.get(el); if (!r) { r = { n: 0, props: new Set(), first: null, last: null, y0: Math.round(scrollY), y1: 0 }; window.__mut.set(el, r); } r.n++; const st = el.getAttribute('style') || ''; if (r.first === null) r.first = st.slice(0, 170); r.last = st.slice(0, 170); r.y1 = Math.round(scrollY); st.split(';').forEach(p => { const k = p.split(':')[0].trim(); if (k && r.props.size < 12) r.props.add(k); }); } }).observe(document.documentElement, { attributes: true, attributeFilter: ['style'], subtree: true }); } catch { }
  const name = el => el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
  window.__tn = cands.map(name);
  window.__tf = cands.map(el => { for (let e = el; e && e !== document.body; e = e.parentElement) if (getComputedStyle(e).position === 'fixed') return 1; return 0; });
  window.__hdr = cands.find(el => { const s = getComputedStyle(el), r = el.getBoundingClientRect(); return (s.position === 'fixed' || s.position === 'sticky') && r.top <= 2 && r.height < 200 && r.width > innerWidth * 0.7 && parseFloat(s.opacity) > 0; }) || document.querySelector('header');
  return cands.length;
};
const SAMPLE_JS = () => {
  const rows = (window.__tc || []).map(el => { const s = getComputedStyle(el), r = el.getBoundingClientRect(); return [Math.round(r.top), Math.round(r.height), s.transform === 'none' ? '' : s.transform.slice(0, 60), s.opacity, s.filter === 'none' ? '' : s.filter.slice(0, 40), s.clipPath === 'none' ? '' : s.clipPath.slice(0, 40), s.position]; });
  const anims = (document.getAnimations ? document.getAnimations() : []).slice(0, 60).map(a => { let t = '', nm = '', props = '', dur = '', ease = '', st = false; try { const e = a.effect; const tm = e && e.getComputedTiming ? e.getComputedTiming() : {}; dur = tm.duration; ease = e && e.getTiming ? e.getTiming().easing : ''; nm = a.animationName || a.transitionProperty || ''; t = a.constructor.name; st = !!(a.timeline && a.timeline.constructor.name !== 'DocumentTimeline'); const kf = e && e.getKeyframes ? e.getKeyframes() : []; props = [...new Set(kf.flatMap(k => Object.keys(k)).filter(k => !['offset', 'computedOffset', 'easing', 'composite'].includes(k)))].join(','); } catch { } return t + '|' + nm + '|' + props + '|' + dur + '|' + ease + '|' + (st ? 'SCROLL' : ''); });
  const hd = window.__hdr; let hdr = null; if (hd) { const s = getComputedStyle(hd), r = hd.getBoundingClientRect(); hdr = [Math.round(r.top), Math.round(r.height), s.backgroundColor, s.boxShadow === 'none' ? '' : s.boxShadow.slice(0, 60), s.backdropFilter === 'none' ? '' : s.backdropFilter, s.transform === 'none' ? '' : s.transform.slice(0, 40), s.color]; }
  const vids = [...document.querySelectorAll('video')].slice(0, 8).map(v => [Math.round(v.currentTime * 100) / 100, v.paused ? 1 : 0, Math.round((v.duration || 0) * 10) / 10]);
  return { y: Math.round(scrollY), H: document.documentElement.scrollHeight, vh: innerHeight, rows, anims, hdr, vids };
};

const LIBS_JS = () => {
  const L = []; const w = window; const chk = { gsap: !!w.gsap, ScrollTrigger: !!w.ScrollTrigger, Lenis: !!w.Lenis || !!document.querySelector('.lenis'), Locomotive: !!w.LocomotiveScroll || !!document.querySelector('[data-scroll-container]'), canvas: !!document.querySelector('canvas'), three: !!w.THREE, lottie: !!w.lottie || !!document.querySelector('lottie-player,dotlottie-player,[data-lottie]'), Webflow: !!w.Webflow, Next: !!w.__NEXT_DATA__ || !!document.getElementById('__next'), Framer: !!document.querySelector('[data-framer-name],[data-framer-component-type]'), Swiper: !!w.Swiper || !!document.querySelector('.swiper'), Splide: !!document.querySelector('.splide'), Shopify: !!w.Shopify, Wix: !!document.querySelector('meta[name=generator][content*=Wix]') };
  for (const k in chk) if (chk[k]) L.push(k);
  const src = [...document.scripts].map(s => s.src).filter(Boolean).filter(u => /gsap|lenis|locomotive|three|lottie|framer|swiper|splide|barba|scrolltrigger|motion/i.test(u)).map(u => u.split('/').pop().slice(0, 40));
  return { globals: L, scripts: [...new Set(src)].slice(0, 8), videos: document.querySelectorAll('video').length, autoplayVideos: [...document.querySelectorAll('video')].filter(v => v.autoplay || v.muted).length, canvases: document.querySelectorAll('canvas').length, svgAnimate: document.querySelectorAll('svg animate, svg animateTransform').length };
};

const SNAP_STYLE = ['color', 'backgroundColor', 'borderColor', 'boxShadow', 'transform', 'opacity', 'textDecorationLine', 'outlineStyle', 'filter', 'scale', 'translate', 'letterSpacing', 'fontWeight', 'borderRadius', 'width', 'height'];

const LINKS_JS = () => {
  const o = location.origin, out = [], seen = new Set();
  const add = (a, where) => { try { const u = new URL(a.href); if (u.origin !== o) return; u.hash = ''; const p = u.pathname.replace(/\/$/, '') || '/'; const key = p + u.search; if (seen.has(key)) return; if (/\.(pdf|jpe?g|png|zip|xml|svg|webp)$/i.test(p)) return; if (/login|log-in|signin|sign-in|signup|sign-up|register|cart|checkout|account|password|logout|cdn-cgi/i.test(p)) return; seen.add(key); out.push({ href: u.origin + p + u.search, path: p, text: (a.innerText || a.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 40), where }); } catch { } };
  document.querySelectorAll('header a[href],nav a[href],[role=navigation] a[href]').forEach(a => add(a, 'nav'));
  document.querySelectorAll('main a[href]').forEach(a => add(a, 'main'));
  document.querySelectorAll('footer a[href]').forEach(a => add(a, 'footer'));
  return out;
};
const KW = [['pricing', /pric|plans?\b/], ['product', /product|platform|feature|solution|shop|store|collection|categor|catalog|browse|explore|learn|courses?|work|project|case|portfolio/], ['about', /about|story|company|mission|philosophy|studio|people|team/], ['content', /blog|news|journal|stories|article|library|magazine|insight|resources?|docs?|help|guide/], ['contact', /contact|stores?|locations?|find|support/]];
const tkey = p => { const segs = p.split('/').filter(Boolean); const first = (segs[0] || '').replace(/\d+/g, '#'); let kw = 'other'; for (const [k, re] of KW) if (re.test(p.toLowerCase())) { kw = k; break; } return kw + ':' + first + ':' + Math.min(segs.length, 3); };
const slugOf = (p, i) => (i + '-' + (p === '/' ? 'home' : p.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').slice(0, 30))).toLowerCase();

async function capturePage(ctx, url, slug, errs, isHome) {
  const dir = path.join(siteDir, 'pages', slug); fs.mkdirSync(path.join(dir, 'steps'), { recursive: true });
  const page = await ctx.newPage(); const P = { url, slug, errors: errs };
  await page.setViewportSize({ width: 1440, height: 900 });
  const resp = await safe('goto', () => page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 }), errs);
  P.status = resp ? resp.status() : 0; P.finalUrl = page.url();
  await sleep(2200); P.removedOverlays = await dismiss(page); await page.waitForLoadState('networkidle', { timeout: 4000 }).catch(() => { }); await sleep(500); P.removedOverlays += await dismiss(page);
  P.title = await page.title().catch(() => '');
  if (P.status >= 400 || /maintenance/i.test(P.finalUrl) || /access denied|403|just a moment|attention required|not found|maintenance|robot/i.test(P.title + '')) { P.blocked = true; await page.screenshot({ path: path.join(dir, 'blocked.jpg'), type: 'jpeg', quality: 60 }).catch(() => { }); await page.close(); return P; }
  await safe('warm', async () => { for (let i = 0; i < 8; i++) { await page.mouse.wheel(0, 1600); await sleep(180); } await page.evaluate(() => scrollTo(0, 0)); await sleep(600); }, errs);
  await page.screenshot({ path: path.join(dir, 'steps', '00-top.jpg'), type: 'jpeg', quality: 60 }).catch(() => { });
  P.tokens = await safe('tokens', () => page.evaluate(TOKENS_JS), errs);
  P.sections = await safe('sections', () => page.evaluate(SECTIONS_JS), errs);
  P.libs = await safe('libs', () => page.evaluate(LIBS_JS), errs);
  P.links = await safe('links', () => page.evaluate(LINKS_JS), errs) || [];
  // ---- scroll pass with sampling ----
  const n = await safe('prep', () => page.evaluate(PREP_SAMPLER_JS), errs) || 0; P.sampled = n;
  const names = await page.evaluate(() => window.__tn || []).catch(() => []);
  const fx = await page.evaluate(() => window.__tf || []).catch(() => []);
  const samples = []; const animAgg = new Map();
  const totalH = P.tokens ? P.tokens.h : 6000; const stepPx = Math.max(720, Math.round(totalH / MAXSTEPS));
  let lastY = -1, stuck = 0;
  for (let i = 1; i <= MAXSTEPS + 4; i++) {
    await page.mouse.move(720, 450); await page.mouse.wheel(0, stepPx); await sleep(420);
    const s = await page.evaluate(SAMPLE_JS).catch(() => null); if (!s) break;
    samples.push(s); for (const a of s.anims) animAgg.set(a, (animAgg.get(a) || 0) + 1);
    if (samples.length <= MAXSTEPS) await page.screenshot({ path: path.join(dir, 'steps', String(i).padStart(2, '0') + '.jpg'), type: 'jpeg', quality: 55 }).catch(() => { });
    if (s.y === lastY) { if (++stuck >= 2) break; } else stuck = 0; lastY = s.y;
    if (s.y + s.vh >= s.H - 4) break;
    if (Date.now() - t0 > BUDGET * 2) break;
  }
  P.scrollSteps = samples.length; P.scrollStepPx = stepPx;
  { const hs = samples.map(s => s.hdr).filter(Boolean); const uniq = i => [...new Set(hs.map(h => h[i]))].slice(0, 5); if (hs.length) P.stickyHeader = { samples: hs.length, tops: uniq(0), heights: uniq(1), bgs: uniq(2), shadows: uniq(3), blur: uniq(4), transforms: uniq(5), colors: uniq(6), firstTopOfSteps: hs.slice(0, 6).map(h => h[0]) }; }
  const reactive = [];
  for (let k = 0; k < n; k++) {
    const series = samples.map(s => s.rows[k]).filter(Boolean); if (series.length < 3) continue;
    const props = []; const tr = new Set(series.map(r => r[2])), op = new Set(series.map(r => r[3])), fl = new Set(series.map(r => r[4])), cp = new Set(series.map(r => r[5]));
    if (tr.size >= 3) props.push('transform'); if (op.size >= 3) props.push('opacity'); if (fl.size >= 3) props.push('filter'); if (cp.size >= 3) props.push('clip-path');
    const heights = new Set(series.map(r => r[1])); if (heights.size >= 4 && series[0][1] > 0) props.push('height');
    let pinned = 0, run = 0; for (let j = 1; j < series.length; j++) { if (Math.abs(series[j][0] - series[j - 1][0]) <= 1 && series[j][1] >= 300) { run++; pinned = Math.max(pinned, run); } else run = 0; }
    const poss = new Set(series.map(r => r[6])); const fixedAnc = fx[k] === 1;
    if (series[0][6] === 'fixed' || series[0][6] === 'sticky') props.push(series[0][6]);
    else if (poss.has('fixed') && poss.size > 1) props.push('pinned-by-JS (position becomes fixed while scrolling)');
    else if (pinned >= 2 && !fixedAnc && series[0][1] >= 300) props.push('pinned x' + (pinned + 1) + ' steps (transform or sticky ancestor)');
    if (poss.has('sticky') && series[0][1] >= 300 && !props.some(p => /sticky|pinned/.test(p))) props.push('sticky section');
    if (props.length) { const ex = []; let last = null; series.forEach((r, i) => { const v = r[2] + '|' + r[3] + '|' + r[4] + '|' + r[5]; if (v !== last && ex.length < 5) { ex.push({ step: i, tr: r[2], op: r[3], f: r[4], cp: r[5], top: r[0] }); last = v; } }); reactive.push({ el: names[k], props, h: series[0][1], ex }); }
  }
  P.mutations = await safe('mut', () => page.evaluate(() => { const nm = el => el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : ''); return [...(window.__mut || new Map())].sort((a, b) => b[1].n - a[1].n).slice(0, 14).map(([el, r]) => ({ el: nm(el).slice(0, 70), n: r.n, props: [...r.props], first: r.first, last: r.last, h: Math.round(el.getBoundingClientRect().height), scrollRange: [r.y0, r.y1] })); }), errs) || [];
  { const vs = []; const nV = Math.max(0, ...samples.map(s => (s.vids || []).length)); for (let v = 0; v < nV; v++) { const ser = samples.map(s => (s.vids || [])[v]).filter(Boolean); if (ser.length < 3) continue; const times = new Set(ser.map(x => x[0])); const pausedShare = ser.filter(x => x[1] === 1).length / ser.length; vs.push({ idx: v, duration: ser[0][2], distinctTimes: times.size, pausedShare: +pausedShare.toFixed(2), kind: times.size >= 4 && pausedShare > 0.6 ? 'SCRUBBED BY SCROLL (time changes while paused)' : pausedShare < 0.4 ? 'plays/loops' : 'mostly paused' }); } P.videoBehaviour = vs; }
  P.reactive = reactive.filter(r => r.props.some(p => !/fixed|sticky/.test(p))).slice(0, 18);
  P.fixedEls = reactive.filter(r => r.props.includes('fixed') || r.props.includes('sticky')).slice(0, 6).map(r => r.el);
  P.animations = [...animAgg].sort((a, b) => b[1] - a[1]).slice(0, 14).map(([k, c]) => { const [type, name, props, dur, ease, st] = k.split('|'); return { type, name, props, dur, ease, scrollDriven: !!st, seen: c }; });
  P.headerScrolled = await safe('hdr', () => page.evaluate(() => { const h = document.querySelector('header'); if (!h) return null; const s = getComputedStyle(h), r = h.getBoundingClientRect(); return { scrolledY: Math.round(scrollY), pos: s.position, top: Math.round(r.top), h: Math.round(r.height), bg: s.backgroundColor, shadow: s.boxShadow === 'none' ? '' : s.boxShadow.slice(0, 80), blur: s.backdropFilter }; }), errs);
  await page.evaluate(() => scrollTo(0, 0)); await sleep(700);
  P.headerTop = await safe('hdr0', () => page.evaluate(() => { const h = document.querySelector('header'); if (!h) return null; const s = getComputedStyle(h), r = h.getBoundingClientRect(); return { pos: s.position, h: Math.round(r.height), bg: s.backgroundColor, shadow: s.boxShadow === 'none' ? '' : s.boxShadow.slice(0, 80), blur: s.backdropFilter }; }), errs);

  // ---- hover tests ----
  if (Date.now() - t0 < BUDGET * 3) P.hover = await safe('hover', async () => {
    const cats = await page.evaluate(() => {
      const vis = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 20 && r.height > 12 && s.visibility !== 'hidden' && s.display !== 'none' && r.top >= 0 && r.top < innerHeight * 3; };
      const pick = {}; let id = 0; const tag = (cat, e) => { if (pick[cat] !== undefined || !e) return; e.setAttribute('data-taste-h', String(id++)); pick[cat] = id - 1; };
      const hdrA = [...document.querySelectorAll('header a, nav a')].filter(vis); tag('nav-link', hdrA[1] || hdrA[0]);
      const btns = [...document.querySelectorAll('a,button')].filter(vis).filter(e => (e.innerText || '').trim().length > 1 && e.getBoundingClientRect().height > 24);
      const small = e => { const r = e.getBoundingClientRect(); return r.height <= 80 && r.width <= 420; };
      tag('primary-button', btns.find(e => getComputedStyle(e).backgroundColor !== 'rgba(0, 0, 0, 0)' && small(e)));
      tag('outline-button', btns.find(e => { const s = getComputedStyle(e); return s.backgroundColor === 'rgba(0, 0, 0, 0)' && parseFloat(s.borderTopWidth) > 0 && small(e); }));
      tag('card', [...document.querySelectorAll('main a, section a')].filter(vis).find(e => e.querySelector('img,picture,video') && e.getBoundingClientRect().width > 150 && e.getBoundingClientRect().width < 800));
      tag('text-link', [...document.querySelectorAll('main p a, main li a, section p a, article a')].filter(vis).find(e => e.getBoundingClientRect().height <= 40 && (e.innerText || '').trim().length > 2));
      tag('footer-link', [...document.querySelectorAll('footer a')].filter(vis)[0]);
      tag('icon-button', [...document.querySelectorAll('header button, header [role=button]')].filter(vis).find(e => !(e.innerText || '').trim()));
      return pick;
    });
    const res = []; let k = 0;
    for (const [cat, id] of Object.entries(cats)) {
      const loc = page.locator(`[data-taste-h="${id}"]`).first();
      try {
        await loc.scrollIntoViewIfNeeded({ timeout: 1500 }); await sleep(250);
        const box = await loc.boundingBox(); if (!box) continue;
        const snap = () => loc.evaluate((el, props) => { const f = e => { const s = getComputedStyle(e), o = {}; for (const p of props) o[p] = s[p]; return o; }; const img = el.querySelector('img,video,picture img'); return { el: f(el), child: img ? f(img) : null, trans: getComputedStyle(el).transition.slice(0, 120) }; }, SNAP_STYLE);
        const clip = { x: Math.max(0, box.x - 20), y: Math.max(0, box.y - 20), width: Math.min(box.width + 40, 700), height: Math.min(box.height + 40, 420) };
        const before = await snap(); await page.screenshot({ path: path.join(dir, `hover-${k}-${cat}-a.jpg`), clip, type: 'jpeg', quality: 60 }).catch(() => { });
        await loc.hover({ timeout: 1500 }); await sleep(120);
        const an = await loc.evaluate(el => el.getAnimations({ subtree: true }).slice(0, 4).map(a => { const t = a.effect && a.effect.getTiming ? a.effect.getTiming() : {}; return [a.transitionProperty || a.animationName || '', t.duration, t.easing].join('|'); })).catch(() => []);
        await sleep(450); const after = await snap(); await page.screenshot({ path: path.join(dir, `hover-${k}-${cat}-b.jpg`), clip, type: 'jpeg', quality: 60 }).catch(() => { });
        const diff = {}; for (const key of Object.keys(before.el)) if (before.el[key] !== after.el[key]) diff[key] = before.el[key].slice(0, 40) + ' -> ' + after.el[key].slice(0, 40);
        const cdiff = {}; if (before.child && after.child) for (const key of Object.keys(before.child)) if (before.child[key] !== after.child[key]) cdiff[key] = before.child[key].slice(0, 40) + ' -> ' + after.child[key].slice(0, 40);
        res.push({ cat, size: Math.round(box.width) + 'x' + Math.round(box.height), transition: before.trans, changes: diff, childChanges: cdiff, animations: an }); k++;
        await page.mouse.move(5, 5); await sleep(150);
      } catch (e) { res.push({ cat, error: String(e.message).split('\n')[0].slice(0, 100) }); }
    }
    return res;
  }, errs);

  // ---- click tests ----
  if (Date.now() - t0 < BUDGET * 4) P.clicks = await safe('clicks', async () => {
    await page.evaluate(() => scrollTo(0, 0)); await sleep(400);
    const found = await page.evaluate(() => {
      const vis = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 16 && r.height > 12 && s.visibility !== 'hidden' && s.display !== 'none' && r.top >= 0 && r.top < innerHeight * 2.2; };
      const sel = [['menu-trigger', 'header [aria-haspopup]:not([aria-haspopup=false]), header [aria-expanded=false], nav [aria-expanded=false]', 3], ['tab', '[role=tab][aria-selected=false]', 2], ['accordion', 'main [aria-expanded=false], details:not([open]) > summary', 2], ['search', 'button[aria-label*=search i], a[aria-label*=search i], [role=search] button, input[type=search], header [class*=search] button, header [class*=search] a', 1], ['filter-sort', 'button[class*=filter i], button[class*=sort i], [aria-label*=filter i]', 1], ['carousel-next', 'button[aria-label*=next i], [class*=next] button, button[class*=next i]', 1]];
      const out = []; let id = 0; const used = new Set();
      for (const [label, q, max] of sel) { let c = 0; for (const e of document.querySelectorAll(q)) { if (c >= max) break; if (used.has(e) || !vis(e)) continue; used.add(e); e.setAttribute('data-taste-c', String(id)); out.push({ id: id++, label, text: (e.innerText || e.getAttribute('aria-label') || '').trim().slice(0, 30) }); c++; } }
      return out;
    });
    const res = []; let k = 0;
    for (const f of found.slice(0, isHome ? 9 : 6)) {
      if (Date.now() - t0 > BUDGET * 5) break;
      const loc = page.locator(`[data-taste-c="${f.id}"]`).first(); const url0 = page.url();
      try {
        await page.evaluate(() => { document.querySelectorAll('body *').forEach(e => { if (!e.hasAttribute('data-taste-seen')) { const r = e.getBoundingClientRect(); if (r.width * r.height > 8000) e.setAttribute('data-taste-seen', '1'); } }); });
        let mode = 'click'; await loc.scrollIntoViewIfNeeded({ timeout: 1200 }).catch(() => { });
        try { await loc.click({ timeout: 2000 }); } catch { mode = 'hover'; await loc.hover({ timeout: 1500 }); }
        await sleep(750);
        const info = await page.evaluate(() => { const nu = []; document.querySelectorAll('body *').forEach(e => { if (e.hasAttribute('data-taste-seen')) return; const r = e.getBoundingClientRect(), s = getComputedStyle(e); if (r.width * r.height > 12000 && s.visibility !== 'hidden' && s.display !== 'none' && parseFloat(s.opacity) > 0.1) nu.push({ tag: e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/)[0].slice(0, 30) : ''), x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height), bg: s.backgroundColor, radius: s.borderRadius, shadow: s.boxShadow === 'none' ? '' : s.boxShadow.slice(0, 70), pos: s.position, text: (e.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 70) }); }); const an = (document.getAnimations ? document.getAnimations() : []).slice(0, 5).map(a => { const t = a.effect && a.effect.getTiming ? a.effect.getTiming() : {}; return [a.transitionProperty || a.animationName || '', t.duration, t.easing].join('|'); }); return { newBlocks: nu.slice(0, 3), animations: an, expandedNow: document.querySelectorAll('[aria-expanded=true]').length }; });
        await page.screenshot({ path: path.join(dir, `click-${k}-${f.label}.jpg`), type: 'jpeg', quality: 58 }).catch(() => { });
        res.push({ label: f.label, text: f.text, mode, urlChanged: page.url() !== url0, ...info }); k++;
        if (page.url() !== url0) { await page.goBack({ timeout: 8000 }).catch(() => { }); await sleep(900); await dismiss(page); } else { await page.keyboard.press('Escape'); await sleep(250); }
      } catch (e) { res.push({ label: f.label, text: f.text, error: String(e.message).split('\n')[0].slice(0, 100) }); }
    }
    return res;
  }, errs);

  // ---- focus + form states ----
  if (Date.now() - t0 < BUDGET * 5) P.focus = await safe('focus', async () => {
    await page.evaluate(() => scrollTo(0, 0)); await page.mouse.click(5, 5).catch(() => { }); const out = [];
    for (let i = 0; i < 7; i++) { await page.keyboard.press('Tab'); await sleep(120); const f = await page.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return null; const s = getComputedStyle(e); return { el: e.tagName.toLowerCase() + ':' + (e.innerText || e.getAttribute('aria-label') || '').trim().slice(0, 18), outline: s.outlineStyle === 'none' ? 'none' : s.outlineWidth + ' ' + s.outlineStyle + ' ' + s.outlineColor, offset: s.outlineOffset, shadow: s.boxShadow === 'none' ? '' : s.boxShadow.slice(0, 70) }; }); if (f) out.push(f); if (i === 1) await page.screenshot({ path: path.join(dir, 'focus.jpg'), type: 'jpeg', quality: 55 }).catch(() => { }); }
    return out;
  }, errs);
  P.form = await safe('form', async () => {
    const inp = page.locator('input[type=email]:visible,input[name*=email i]:visible').first(); if (!(await inp.count())) return null;
    await inp.scrollIntoViewIfNeeded({ timeout: 1500 }); const before = await inp.evaluate(e => { const s = getComputedStyle(e); return [s.height, s.borderRadius, s.borderColor, s.backgroundColor, s.fontSize].join(' | '); });
    await inp.click({ timeout: 1500 }); const focus = await inp.evaluate(e => { const s = getComputedStyle(e); return [s.borderColor, s.outlineStyle === 'none' ? 'no outline' : s.outlineWidth + ' ' + s.outlineColor, s.boxShadow === 'none' ? '' : s.boxShadow.slice(0, 60)].join(' | '); });
    await inp.fill('not-an-email'); await page.keyboard.press('Tab'); await sleep(400);
    const invalid = await inp.evaluate(e => { const s = getComputedStyle(e); return [s.borderColor, s.boxShadow === 'none' ? '' : s.boxShadow.slice(0, 60), e.validationMessage].join(' | '); });
    await page.screenshot({ path: path.join(dir, 'form-invalid.jpg'), type: 'jpeg', quality: 58 }).catch(() => { });
    return { resting: before, focus, invalid };
  }, errs);

  fs.writeFileSync(path.join(dir, 'data.json'), JSON.stringify(P, null, 1));
  await page.close(); return P;
}

async function responsive(ctx, url, slug, errs) {
  const dir = path.join(siteDir, 'pages', slug, 'mobile'); fs.mkdirSync(dir, { recursive: true });
  const page = await ctx.newPage(); const R = {};
  await safe('mobile', async () => {
    await page.setViewportSize({ width: 375, height: 812 }); await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 }); await sleep(2200); await dismiss(page); await sleep(400);
    R.m = await page.evaluate(() => ({ overflowX: document.documentElement.scrollWidth > innerWidth + 1, scrollW: document.documentElement.scrollWidth, h: document.documentElement.scrollHeight, h1: (() => { const e = document.querySelector('h1'); return e ? getComputedStyle(e).fontSize + ' / ' + getComputedStyle(e).lineHeight : ''; })(), headerLinksVisible: [...document.querySelectorAll('header a, nav a')].filter(a => { const r = a.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.top < 200; }).length, bodyFont: getComputedStyle(document.body).fontSize }));
    await page.screenshot({ path: path.join(dir, '0-top.jpg'), type: 'jpeg', quality: 60 });
    const ham = page.locator('header button[aria-label*=menu i], header button[aria-label*=nav i], button[aria-controls], header [class*=burger], header [class*=hamburger], header button:has(svg)').first();
    if (await ham.count()) { await ham.click({ timeout: 2000 }).catch(() => { }); await sleep(900); await page.screenshot({ path: path.join(dir, '1-menu.jpg'), type: 'jpeg', quality: 60 }); R.menu = await page.evaluate(() => { const o = [...document.querySelectorAll('body *')].filter(e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 250 && r.height > 300 && (s.position === 'fixed' || s.position === 'absolute') && s.visibility !== 'hidden' && s.display !== 'none'; })[0]; if (!o) return null; const s = getComputedStyle(o), r = o.getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height), bg: s.backgroundColor, text: (o.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 90) }; }); await page.keyboard.press('Escape'); await page.reload({ waitUntil: 'domcontentloaded' }).catch(() => { }); await sleep(1500); await dismiss(page); }
    for (let i = 2; i <= 5; i++) { await page.mouse.wheel(0, 760); await sleep(450); await page.screenshot({ path: path.join(dir, i + '-s.jpg'), type: 'jpeg', quality: 55 }); }
    await page.setViewportSize({ width: 768, height: 1024 }); await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 }); await sleep(1800); await dismiss(page); await sleep(300);
    R.t = await page.evaluate(() => ({ overflowX: document.documentElement.scrollWidth > innerWidth + 1, headerLinksVisible: [...document.querySelectorAll('header a, nav a')].filter(a => { const r = a.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.top < 200; }).length }));
    await page.screenshot({ path: path.join(dir, '6-tablet.jpg'), type: 'jpeg', quality: 55 });
  }, errs);
  await page.close(); return R;
}

// ---------------- main ----------------
(async () => {
  const browser = await chromium.launch({ executablePath: findChrome(), headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, locale: 'en-US' });
  const pages = []; const visited = new Set(); const keysDone = new Set();
  const queue = [{ url: startUrl, path: '/' }];
  let detailAdded = false; let idx = 0;
  while (queue.length && pages.length < MAXP && Date.now() - t0 < BUDGET * 8) {
    const q = queue.shift(); if (visited.has(q.url)) continue; visited.add(q.url);
    const errs = []; const slug = slugOf(q.path, idx++); log('page', pages.length + 1, q.url);
    const P = await capturePage(ctx, q.url, slug, errs, pages.length === 0).catch(e => ({ url: q.url, slug, fatal: String(e.message).slice(0, 200), errors: errs }));
    pages.push(P); keysDone.add(tkey(q.path));
    if (P.blocked) { log('blocked', P.status, P.title); continue; }
    if (pages.length === 1) {
      // plan once from the home page: the site's own nav order, then one detail page per listing, then fill by page type
      const LOW = /career|job|privacy|terms|legal|cookie|sitemap|press|investor|accessib|login|archive|search/i;
      const clean = l => !LOW.test(l.path) && l.path !== '/' && !visited.has(l.href);
      const plan = []; const keys = new Set();
      const add = l => { const k = tkey(l.path); if (keys.has(k) || plan.length >= MAXP - 1) return false; keys.add(k); plan.push(l); return true; };
      const nav = (P.links || []).filter(l => l.where === 'nav' && clean(l));
      for (const l of nav) add(l);
      // one detail page under each of the first two listings
      let details = 0;
      for (const l of nav) { if (details >= 2 || plan.length >= MAXP - 1) break; const seg = l.path.split('/').filter(Boolean)[0]; const deep = (P.links || []).find(x => x.where === 'main' && x.path.split('/').filter(Boolean)[0] === seg && x.path.split('/').length > l.path.split('/').length && !visited.has(x.href)); if (deep && !plan.includes(deep)) { plan.push(deep); details++; } }
      const rest = (P.links || []).filter(l => l.where !== 'nav' && clean(l)); const kwRank = p => ['pricing', 'product', 'about', 'content', 'contact', 'other'].indexOf(tkey(p).split(':')[0]);
      for (const l of rest.sort((a, b) => kwRank(a.path) - kwRank(b.path))) { if (plan.length >= MAXP - 1) break; add(l); }
      for (const c of plan.slice(0, MAXP - 1)) queue.push({ url: c.href, path: c.path });
    }
  }
  const okPages = pages.filter(p => !p.blocked && !p.fatal);
  const resp = {};
  if (okPages[0]) resp.home = await responsive(ctx, okPages[0].finalUrl || okPages[0].url, okPages[0].slug, []);
  if (okPages[1]) resp.inner = await responsive(ctx, okPages[1].finalUrl || okPages[1].url, okPages[1].slug, []);
  await browser.close();
  fs.writeFileSync(path.join(siteDir, 'site.json'), JSON.stringify({ domain, startUrl, capturedWith: 'taste-deep', pages: pages.map(({ links, ...r }) => r), responsive: resp }, null, 1));
  log('done', pages.length, 'pages');
})().catch(e => { console.error('FATAL', e); process.exit(1); });
