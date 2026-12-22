// Job data checked on 1 December 2026. Edit this file to add or update jobs.
// Rules: domicile (null = no restriction seen), maxAge/minAge, expMonths = required experience,
// check = things that must be confirmed by hand, block = a requirement the profile is unlikely to meet.

const CHECKED_ON = '2026-12-01';

const SOURCES = {
  nadra: ['NADRA careers (official)', 'https://careers.nadra.gov.pk/JobListing'],
  ppsc: ['PPSC (apply here)', 'https://www.ppsc.gop.pk/'],
  ppscSummary: ['Advertisement extracts (third party)', 'https://pakuran.com/ppsc-advertisement-13-2026/'],
  pscaAd: ['Safe Cities advertisement (official)', 'https://psca.gop.pk/wp-content/uploads/2026/11/Advertisement-26-Nov-2026-1.pdf'],
  pscaApply: ['Safe Cities application portal', 'https://hr.psca.gop.pk/'],
  cppa: ['CPPA-G careers (official)', 'https://www.cppa.gov.pk/career'],
  cppaReq: ['Requirements (third party)', 'https://www.ilmkidunya.com/jobs/deputy-manager-jobs-in-central-power-purchasing-agency-guarantee-limited-243212'],
  fpsc: ['FPSC jobs (official)', 'https://www.fpsc.gov.pk/jobs'],
  spsc: ['SPSC summary (third party)', 'https://pakjobalert.pk/spsc-advertisement-07-2026/'],
  bps16: ['BPS-16 federal pay scale (third party)', 'https://pakjobsolution.com/bps-16-salary-2026/'],
  nadraPay1: ['NADRA pay estimate A (third party)', 'https://rozgarkro.com/nadra-jobs-2026/'],
  nadraPay2: ['NADRA pay estimate B (third party)', 'https://thenokri.com/pakistan-salary-insights/nadra-salary-pakistan/'],
};

// Salary types: advertised | scale | estimate | none
const pscaPay = n => ({ type: 'advertised', text: `Rs ${n.toLocaleString('en-US')} / month`, sort: n,
  note: 'Salary package printed in the official advertisement. Take-home pay after tax is lower.' });

const nadraDadPay = { type: 'estimate', text: 'Rs 70,000 – 220,000 / month', sort: 70000,
  note: 'Not in the advertisement. Unofficial websites disagree widely (about 70k–100k on one, 90k–220k on another). Do not rely on it.' };

const ctdPay = { type: 'none', text: 'Not published', sort: 0,
  note: 'No reliable figure found. Check the job description on the PPSC website.' };

const ctd = (title, extra) => ({
  title, org: 'Counter Terrorism Department, Punjab Police (PPSC)', city: 'Anywhere in Punjab',
  deadline: '2026-12-07', domicile: 'Punjab', minAge: 25, maxAge: 40, pay: ctdPay,
  note: 'Physical standards were not seen in the extract for this post. Read the official advertisement.',
  sources: ['ppsc', 'ppscSummary'], ...extra,
});

const pscaCheck = ['Experience, age and degree rules are not in the advertisement. Read the job description first.',
  'Internships, part-time and self-employed work do not count as experience.'];

const psca = (title, pay, extra = {}) => ({
  title, org: 'Punjab Safe Cities Authority (contract)', city: 'Check job description (authority is based in Lahore)',
  deadline: '2026-12-14', domicile: null, pay: pscaPay(pay), check: pscaCheck,
  sources: ['pscaAd', 'pscaApply'], ...extra,
});

const JOBS = [
  { title: 'Assistant IT, BS-16 (6 posts)', org: 'Board of Revenue Punjab / PDMA (PPSC 60-RG/2026)', city: 'Anywhere in Punjab',
    deadline: '2026-12-07', domicile: 'Punjab', minAge: 22, maxAge: 33, expMonths: 0, priority: 1,
    req: 'BS (Hons) in CS, IT, SE or CS Engineering, at least 2nd division. No experience required. 100-mark subject MCQ test.',
    check: ['Your degree must be at least 2nd division. Have marks or percentage proof: the extract says CGPA alone is not accepted.',
      'Other websites report a 3-year contract.'],
    ready: true,
    pay: { type: 'estimate', text: 'About Rs 70,000 – 100,000 / month gross', sort: 70000,
      note: 'My rough estimate, not an official figure. The federal BPS-16 starting basic is Rs 33,720 (Rs 36,080 with 7% relief) before other allowances. Punjab or contract pay may differ.' },
    sources: ['ppsc', 'ppscSummary', 'bps16'] },

  { title: 'Deputy Assistant Director (Database Administrator)', org: 'NADRA (contract)', city: 'Islamabad',
    deadline: '2026-12-06', domicile: null, maxAge: 30, expMonths: 0, priority: 2,
    req: '4-year BS in CS, IT or SE. 1 year of experience preferred. Database administration in Oracle, SQL Server, MySQL or Teradata; strong SQL.',
    check: ['Apply if your work includes database administration, for example SQL Server tuning, backups or ETL.',
      'Degree must be HEC attested.'],
    pay: nadraDadPay, sources: ['nadra', 'nadraPay1', 'nadraPay2'] },

  psca('Deputy Executive: Software Engineer / Full Stack Developer', 200000, { priority: 3,
    req: 'Software engineering role. Detailed requirements not confirmed.' }),
  psca('Deputy Executive: Software Engineer / Mobile App Developer', 200000, {
    req: 'Mobile development role. Detailed requirements not confirmed.' }),
  psca('Deputy Executive Officer: DevOps, Database or Quality Assurance', 200000, {
    req: 'Separate posts. Detailed requirements not confirmed.' }),
  psca('Assistant Executive Officer: Databases, System Admin, Cyber Security or AI/ML', 150000, {
    req: 'Separate posts. Detailed requirements not confirmed.' }),
  psca('Junior Executive Officer: AI/ML', 100000, { req: 'Detailed requirements not confirmed.' }),

  { title: 'Assistant Director (Data Modeler)', org: 'NADRA (contract)', city: 'Islamabad',
    deadline: '2026-12-06', domicile: null, maxAge: 37, expMonths: 0,
    req: 'BS in CS, SE or related. At least 2 years in data modelling, database design, data management or warehousing.',
    check: ['The 2 years must be relevant data work, not just general software development. Ask whether pre-degree work counts.'],
    pay: { type: 'estimate', text: 'Rs 90,000 – 220,000 / month', sort: 90000,
      note: 'Not in the advertisement. General Assistant Director figures from unofficial websites, which disagree widely.' },
    sources: ['nadra', 'nadraPay1', 'nadraPay2'] },

  ctd('Software Developer, BS-17', { expMonths: 24, req: '2 years as a Java, PHP or .NET developer. Only experience after the degree counts.' }),
  ctd('Analyst Associate, BS-16', { expMonths: 12, req: 'BS Computer Science. 1 year in investigation, malware, intrusion detection or digital forensics.',
    block: 'Needs 1 year of specified security or forensics experience. General software development is unlikely to count.' }),
  ctd('Oracle Developer, BS-16', { expMonths: 12, req: '1 year as an Oracle Developer.',
    block: 'Needs 1 year as an Oracle Developer.' }),
  ctd('Cyber security posts, BS-16 and BS-17', { expMonths: 12, req: '1–2 years of relevant security experience and TWO listed certificates (differs by post).',
    block: 'Needs security experience and two certificates. Skip unless you hold both.' }),

  { title: 'Deputy Assistant Director (Technical)', org: 'NADRA (contract)', city: 'Chaghi, Balochistan',
    deadline: '2026-12-06', domicile: null, maxAge: 30, expMonths: 12,
    req: '1 year after the degree in IT infrastructure, communication and network operations.',
    block: 'Needs infrastructure and network experience, which differs from software development. Check local hiring rules too.',
    pay: nadraDadPay, sources: ['nadra', 'nadraPay1', 'nadraPay2'] },
  { title: 'Assistant Director (Cyber Threat Intelligence)', org: 'NADRA (contract)', city: 'Islamabad',
    deadline: '2026-12-13', domicile: null, maxAge: 37, expMonths: 24,
    req: '2–3 years of cyber security experience after graduation.',
    pay: { type: 'none', text: 'Not published', sort: 0, note: 'No reliable figure for this post.' }, sources: ['nadra'] },
  { title: 'Assistant Manager IT (Oracle APEX Developer)', org: 'CPPA-G', city: 'Islamabad',
    deadline: '2026-12-14', domicile: null, maxAge: 35, expMonths: 36,
    req: '3 years of Oracle development experience after the degree.',
    pay: { type: 'none', text: 'Not published', sort: 0, note: 'No reliable figure found.' }, sources: ['cppa', 'cppaReq'] },

  { title: 'MIS Officer, BS-16 (7 posts)', org: 'Federal Board of Revenue (FPSC 4-B)', city: 'Anywhere in Pakistan',
    deadline: '2026-12-14', domicile: 'Balochistan', maxAge: 33, expMonths: 0, req: 'Degree in CS, IT or equivalent.',
    pay: { type: 'scale', text: 'BPS-16: basic from Rs 33,720 + allowances', sort: 33720, note: 'Federal starting basic pay, not total salary.' },
    sources: ['fpsc', 'bps16'] },
  { title: 'Computer Operator, BS-16 (3 posts)', org: 'National Highways & Motorway Police (FPSC 4-B)', city: 'Anywhere in Pakistan',
    deadline: '2026-12-14', domicile: 'Balochistan', maxAge: 33, expMonths: 0, req: 'Bachelor’s degree in Computer Science.',
    pay: { type: 'scale', text: 'BPS-16: basic from Rs 33,720 + allowances', sort: 33720, note: 'Federal starting basic pay, not total salary.' },
    sources: ['fpsc', 'bps16'] },
  { title: 'Programmer, BS-17', org: 'Sindh Energy Department (SPSC 07/2026)', city: 'Sindh',
    deadline: '2026-12-14', domicile: 'Sindh', req: 'Eligibility details not checked.',
    pay: { type: 'none', text: 'Not published in the source read', sort: 0, note: 'Pay scale is BPS-17.' }, sources: ['spsc'] },
];
