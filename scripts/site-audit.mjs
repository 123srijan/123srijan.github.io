import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const root = process.cwd();
const errors = [];
const htmlFiles = [];
const jsFiles = [];

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name === 'node_modules') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.isFile()) {
      const rel = path.relative(root, full).split(path.sep).join('/');
      if (rel.endsWith('.html')) htmlFiles.push(rel);
      if (rel.endsWith('.js') || rel.endsWith('.mjs')) jsFiles.push(rel);
    }
  }
}
walk(root);

function isNoindex(html) {
  const robots = html.match(/<meta\s+[^>]*name=["']robots["'][^>]*content=["']([^"']+)["']/i)?.[1] || '';
  return /noindex/i.test(robots);
}
function resolveLocal(from, raw) {
  if (/^(?:https?:)?\/\//i.test(raw) || /^(?:mailto:|tel:|javascript:|data:|blob:|#)/i.test(raw)) return null;
  const pathname = raw.split(/[?#]/, 1)[0];
  if (!pathname) return null;
  let target = pathname.startsWith('/')
    ? path.join(root, pathname.slice(1))
    : path.resolve(root, path.dirname(from), pathname);
  if (pathname.endsWith('/') || (fs.existsSync(target) && fs.statSync(target).isDirectory())) {
    target = path.join(target, 'index.html');
  }
  return path.relative(root, target).split(path.sep).join('/');
}

for (const file of htmlFiles) {
  const html = fs.readFileSync(file, 'utf8');
  const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.trim();
  if (!isNoindex(html)) {
    if (!title) errors.push(file + ': missing title');
    if (!/<meta\s+[^>]*name=["']description["']/i.test(html)) errors.push(file + ': missing meta description');
    if (!/<link\s+[^>]*rel=["']canonical["']/i.test(html)) errors.push(file + ': missing canonical URL');
    if (!/<h1\b/i.test(html)) errors.push(file + ': missing H1');
  }

  for (const match of html.matchAll(/\b(?:href|src|data-src)=["']([^"']+)["']/gi)) {
    const raw = match[1];
    const target = resolveLocal(file, raw);
    if (target && !fs.existsSync(path.join(root, target))) {
      errors.push(file + ': broken local reference "' + raw + '" -> ' + target);
    }
  }
}

for (const file of jsFiles) {
  try { execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' }); }
  catch (error) { errors.push(file + ': JavaScript syntax check failed: ' + (error.stderr?.toString() || error.message)); }
}

for (const file of ['playgama-games.json', 'gdevelop-examples.json', 'site.webmanifest']) {
  if (fs.existsSync(file)) {
    try { JSON.parse(fs.readFileSync(file, 'utf8')); }
    catch (error) { errors.push(file + ': invalid JSON: ' + error.message); }
  }
}

const sitemapPath = 'sitemap.xml';
if (!fs.existsSync(sitemapPath)) errors.push('sitemap.xml is missing');
else {
  const xml = fs.readFileSync(sitemapPath, 'utf8');
  if (!xml.includes('<urlset') || !xml.includes('</urlset>')) errors.push('sitemap.xml: malformed urlset wrapper');
  for (const match of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    try {
      const url = new URL(match[1]);
      let target = path.join(root, decodeURIComponent(url.pathname.replace(/^\//, '')));
      if (url.pathname.endsWith('/')) target = path.join(target, 'index.html');
      if (!fs.existsSync(target)) errors.push('sitemap URL has no local file: ' + match[1]);
      else if (isNoindex(fs.readFileSync(target, 'utf8'))) errors.push('noindex page is listed in sitemap: ' + match[1]);
    } catch (error) { errors.push('invalid sitemap URL "' + match[1] + '": ' + error.message); }
  }
}

const home = fs.readFileSync('index.html', 'utf8');
const publisher = home.match(/ca-pub-([0-9]+)/)?.[1];
const adsTxt = fs.existsSync('ads.txt') ? fs.readFileSync('ads.txt', 'utf8') : '';
if (!adsTxt.trim()) errors.push('ads.txt is missing or empty');
else if (publisher && !adsTxt.includes('pub-' + publisher)) errors.push('ads.txt publisher ID does not match index.html');

const robots = fs.existsSync('robots.txt') ? fs.readFileSync('robots.txt', 'utf8') : '';
if (!/User-agent:\s*\*/i.test(robots) || !/Allow:\s*\//i.test(robots)) errors.push('robots.txt does not explicitly allow public crawling');
if (!robots.includes('https://123srijan.github.io/sitemap.xml')) errors.push('robots.txt does not reference the canonical sitemap');

if (errors.length) {
  console.error('Site audit failed with ' + errors.length + ' issue(s):');
  for (const error of errors) console.error(' - ' + error);
  process.exit(1);
}
console.log('Site audit passed: ' + htmlFiles.length + ' HTML pages, ' + jsFiles.length + ' JavaScript files, JSON data, sitemap, local references, robots.txt and ads.txt checked.');
