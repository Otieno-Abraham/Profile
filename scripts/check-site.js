const fs = require('fs');
const path = require('path');

const siteDir = path.join(__dirname, '..', '_site');
const files = [];
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.name.endsWith('.html')) files.push(full);
  }
}
walk(siteDir);

const knownUrls = new Set();
function walkAll(dir, base) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkAll(full, base);
    else knownUrls.add('/' + path.relative(base, full).split(path.sep).join('/'));
  }
}
walkAll(siteDir, siteDir);
for (const f of files) {
  const rel = '/' + path.relative(siteDir, f).split(path.sep).join('/').replace(/index\.html$/, '');
  knownUrls.add(rel);
  knownUrls.add(rel.replace(/\/$/, ''));
}

const issues = [];

for (const f of files) {
  const html = fs.readFileSync(f, 'utf8');
  const rel = '/' + path.relative(siteDir, f).split(path.sep).join('/');
  const pageUrl = rel.replace(/index\.html$/, '');

  const titleMatch = html.match(/<title>([^<]*)<\/title>/);
  if (titleMatch) {
    const t = titleMatch[1];
    if (t.length > 65) issues.push(pageUrl + ': TITLE too long (' + t.length + 'ch): "' + t + '"');
  } else {
    issues.push(pageUrl + ': MISSING <title>');
  }

  const descMatch = html.match(/<meta name="description" content="([^"]*)"/);
  if (descMatch) {
    const d = descMatch[1];
    if (d.length > 165) issues.push(pageUrl + ': META DESCRIPTION too long (' + d.length + 'ch)');
  } else {
    issues.push(pageUrl + ': MISSING meta description');
  }

  if (!/<link rel="canonical"/.test(html)) {
    issues.push(pageUrl + ': MISSING canonical');
  }

  const hrefRe = /href="(\/[^"]*)"/g;
  let m;
  while ((m = hrefRe.exec(html))) {
    let href = m[1];
    if (href.startsWith('//')) continue;
    href = href.split('#')[0].split('?')[0];
    if (!href) continue;
    const normalized = href.endsWith('/') || href.includes('.') ? href : href + '/';
    if (!knownUrls.has(href) && !knownUrls.has(normalized) && !knownUrls.has(href.replace(/\/$/, ''))) {
      issues.push(pageUrl + ': BROKEN internal link -> ' + href);
    }
  }

  const imgRe = /<img\b[^>]*>/g;
  let im;
  while ((im = imgRe.exec(html))) {
    const tag = im[0];
    if (!/alt="/.test(tag)) issues.push(pageUrl + ': IMG missing alt attribute: ' + tag.slice(0, 80));
  }
}

const titleMap = {}, descMap = {};
for (const f of files) {
  const html = fs.readFileSync(f, 'utf8');
  const rel = '/' + path.relative(siteDir, f).split(path.sep).join('/');
  const t = (html.match(/<title>([^<]*)<\/title>/) || [])[1];
  const d = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1];
  if (t) (titleMap[t] = titleMap[t] || []).push(rel);
  if (d) (descMap[d] = descMap[d] || []).push(rel);
}
for (const t in titleMap) {
  if (titleMap[t].length > 1) issues.push('DUPLICATE TITLE "' + t + '" on: ' + titleMap[t].join(', '));
}
for (const d in descMap) {
  if (descMap[d].length > 1) issues.push('DUPLICATE DESCRIPTION on: ' + descMap[d].join(', '));
}

console.log('Checked ' + files.length + ' pages.');
console.log('Found ' + issues.length + ' issues:\n');
issues.forEach(function(i) { console.log(' - ' + i); });
