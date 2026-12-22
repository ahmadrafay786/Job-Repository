// Reads official job pages and writes live.js. Run daily: node update.mjs
// Sites that refuse automated requests (NADRA returns 403) are left for manual checking.
import { readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const OUT = new URL('./live.js', import.meta.url);

const decode = s => s.replace(/&amp;/g, '&').replace(/&nbsp;|&#160;/g, ' ').replace(/&#0?39;|&rsquo;|&#8217;/g, "'")
  .replace(/&quot;/g, '"').replace(/&#8211;|&ndash;/g, '-').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
export const text = html => decode(html.replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' '))
  .replace(/\s+/g, ' ').trim();
/** dd-mm-yyyy -> yyyy-mm-dd */
const iso = s => { const m = /(\d{1,2})-(\d{1,2})-(\d{4})/.exec(s); return m ? `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}` : null; };
const link = (href, base) => {
  try { const u = new URL(decode(href), base); return /^https?:$/.test(u.protocol) ? u.href : base; } catch { return base; }
};
const rowsOf = html => [...html.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)].map(r => r[1]);
const cellsOf = row => [...row.matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map(c => c[1]);

export const PARSERS = {
  // Columns: sr, ad no, case no, post, fee, department, ad date, closing date
  ppsc(html, base) {
    return rowsOf(html).map(cellsOf).filter(c => c.length >= 8).map(c => c.map(text))
      .filter(c => /^\d+\/\d{4}$/.test(c[1]) && iso(c[7]))
      .map(c => ({ title: c[3], org: c[5], closing: iso(c[7]), url: base, domicile: 'Punjab' }));
  },
  // Columns: title, opening date, closing date, advertisement link, ...
  psca(html, base) {
    return rowsOf(html).map(cellsOf).filter(c => c.length >= 4 && iso(text(c[2])))
      .map(c => ({
        title: text(c[0]), org: 'Punjab Safe Cities Authority', closing: iso(text(c[2])),
        url: link(/href="([^"]+)"/.exec(c[3])?.[1] ?? base, base), itOrg: true,
      }));
  },
  // Each advertisement shows "Deadline: yyyy-mm-dd" followed by its description.
  cppa(html, base) {
    const parts = html.split(/Deadline:\s*(\d{4}-\d{2}-\d{2})/);
    const out = [];
    for (let i = 1; i < parts.length; i += 2) {
      const heading = [...parts[i - 1].matchAll(/<h[2-6]\b[^>]*>([\s\S]*?)<\/h[2-6]>/gi)].map(m => text(m[1])).filter(Boolean).pop();
      const body = parts[i + 1].split(/GENERAL INSTRUCTIONS/i)[0];
      const roles = [...body.matchAll(/<strong>([\s\S]*?)<\/strong>/gi)].map(m => text(m[1])).filter(t => t.length > 5);
      const title = roles.join('; ') || heading;
      if (title) out.push({ title, org: 'CPPA-G', closing: parts[i], url: base });
    }
    return out;
  },
  // FPSC lists advertisements as dated headings; the posts are inside PDFs.
  fpsc(html, base) {
    return [...html.matchAll(/<p\b[^>]*>\s*([A-Z][a-z]+ \d{1,2}, \d{4})\s*<\/p>\s*<h2\b[^>]*>([\s\S]*?)<\/h2>/g)]
      .map(m => ({ title: text(m[2]), org: `Federal Public Service Commission, published ${m[1]}`, closing: null,
        url: base, published: new Date(`${m[1]} UTC`).toISOString().slice(0, 10), openPdf: true }));
  },
};

export const SITES = [
  { key: 'ppsc', name: 'Punjab PSC', url: 'https://www.ppsc.gop.pk/Jobs.aspx' },
  { key: 'psca', name: 'Punjab Safe Cities', url: 'https://psca.gop.pk/career/' },
  { key: 'cppa', name: 'CPPA-G', url: 'https://www.cppa.gov.pk/career' },
  { key: 'fpsc', name: 'Federal PSC', url: 'https://www.fpsc.gov.pk/jobs' },
];

const IT = /software|developer|programmer|computer|\bIT\b|information (technology|security|system)|database|data (scien|analy|model)|cyber|network|devops|oracle|\bweb\b|\bMIS\b|\bAI\b|system admin|security (analyst|engineer)|analyst associate/i;

/** Keep open jobs only; FPSC items have no closing date, so keep those published in the last 45 days. */
export function isCurrent(item, today) {
  if (item.closing) return item.closing >= today;
  return Boolean(item.published) && (Date.parse(today) - Date.parse(item.published)) / 864e5 <= 45;
}

async function previous() {
  try {
    return JSON.parse((await readFile(OUT, 'utf8')).replace(/^[^{]*/, '').replace(/;\s*$/, ''));
  } catch { return null; }
}

async function run() {
  const old = await previous();
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Karachi' }).format(new Date());
  const items = [], sites = [];

  for (const site of SITES) {
    const before = old?.items.filter(i => i.site === site.key) ?? [];
    const lastOk = old?.sites.find(s => s.key === site.key)?.lastOk ?? null;
    try {
      const res = await fetch(site.url, { headers: { 'User-Agent': 'job-checker' }, signal: AbortSignal.timeout(45_000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const found = PARSERS[site.key](await res.text(), site.url);
      // No rows at all usually means the page layout changed, not that there are no jobs.
      if (!found.length) throw new Error('page read but no listings recognised');
      for (const job of found.filter(j => isCurrent(j, today))) {
        const id = `${site.key}|${job.title}|${job.closing ?? job.published}`;
        const seen = before.find(i => i.id === id);
        // On a site's first successful run everything is a starting point, not "new".
        const firstSeen = seen ? seen.firstSeen : lastOk ? today : null;
        items.push({ ...job, id, site: site.key, firstSeen, it: Boolean(job.itOrg) || IT.test(`${job.title} ${job.org}`) });
      }
      sites.push({ ...site, ok: true, lastOk: today });
    } catch (err) {
      items.push(...before.filter(i => isCurrent(i, today))); // keep the last good results
      sites.push({ ...site, ok: false, lastOk, error: err.message });
    }
  }

  const data = { checkedAt: new Date().toISOString(), sites, items };
  await writeFile(OUT, `// Written by update.mjs. Do not edit.\nconst LIVE = ${JSON.stringify(data, null, 1)};\n`);
  for (const s of sites) console.log(`${s.ok ? 'OK    ' : 'FAILED'} ${s.name}: ${items.filter(i => i.site === s.key).length} current${s.error ? ` (${s.error})` : ''}`);
  if (sites.every(s => !s.ok)) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await run();
