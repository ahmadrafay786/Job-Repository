// Merges hand-reviewed jobs (jobs.js) and automatic listings (live.js) into jobs.json for the phone app.
import { readFile, writeFile } from 'node:fs/promises';

const load = async (file, names) => new Function(`${await readFile(new URL(file, import.meta.url), 'utf8')};return {${names}}`)();
const { JOBS, SOURCES } = await load('./jobs.js', 'JOBS,SOURCES');
let LIVE = null;
try { ({ LIVE } = await load('./live.js', 'LIVE')); } catch { /* no live data yet */ }

const reviewed = JOBS.map(j => ({
  id: `reviewed|${j.org}|${j.title}`, title: j.title, org: j.org, city: j.city ?? null,
  deadline: j.deadline, published: null, firstSeen: null, url: SOURCES[j.sources?.[0]]?.[1] ?? null,
  domicile: j.domicile ?? null, minAge: j.minAge ?? null, maxAge: j.maxAge ?? null, expMonths: j.expMonths ?? 0,
  req: j.req ?? null, check: j.check ?? [], block: j.block ?? null, ready: Boolean(j.ready), priority: j.priority ?? 9,
  note: j.note ?? null, pay: j.pay, it: true, reviewed: true,
  sources: (j.sources ?? []).map(s => ({ name: SOURCES[s][0], url: SOURCES[s][1] })),
}));

const lead = t => t.toLowerCase().split(/[,(]/)[0].trim();
const covered = live => reviewed.some(r => lead(r.title).startsWith(lead(live.title)) || lead(live.title).startsWith(lead(r.title)));

const automatic = (LIVE?.items ?? []).filter(i => !covered(i)).map(i => ({
  id: i.id, title: i.title, org: i.org, city: null, deadline: i.closing ?? null, published: i.published ?? null,
  firstSeen: i.firstSeen ?? null, url: i.url, domicile: i.domicile ?? null, minAge: null, maxAge: null, expMonths: 0,
  req: null, check: [], block: null, ready: false, priority: 9, note: null,
  pay: { type: 'none', text: 'Not published', sort: 0, note: 'Open the advertisement for pay.' },
  it: Boolean(i.it), reviewed: false, sources: [{ name: 'Official page', url: i.url }],
}));

const feed = { checkedAt: LIVE?.checkedAt ?? new Date().toISOString(),
  sites: (LIVE?.sites ?? []).map(s => ({ name: s.name, ok: s.ok, lastOk: s.lastOk ?? null, url: s.url })), jobs: [...reviewed, ...automatic] };
await writeFile(new URL('./jobs.json', import.meta.url), JSON.stringify(feed, null, 1));
console.log(`jobs.json: ${reviewed.length} reviewed + ${automatic.length} automatic`);
