import { beforeAll, describe, expect, test } from 'bun:test';
import fs from 'node:fs';
import path from 'node:path';
import { astro, cleanEnv, makeTempSite } from './helpers/temp-site.js';

const decode = (s) =>
  s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const clean = (s) => decode(s).replace(/\s+/g, ' ').trim();

async function scan(html, selectors) {
  const rewriter = new HTMLRewriter();
  const events = [];
  for (const [name, selector] of Object.entries(selectors)) {
    let last;
    rewriter.on(selector, {
      element(el) {
        last = {
          name,
          cls: el.getAttribute('class') ?? '',
          src: el.getAttribute('src') ?? '',
          href: el.getAttribute('href') ?? '',
          text: '',
        };
        events.push(last);
      },
      text(chunk) {
        last.text += chunk.text;
      },
    });
  }
  await rewriter.transform(new Response(html)).text();
  return events.map((e) => ({ ...e, text: clean(e.text) }));
}

async function texts(html, selector) {
  return (await scan(html, { t: selector })).map((e) => e.text);
}

async function groups(html, start, fields) {
  const out = [];
  for (const e of await scan(html, { start, ...fields })) {
    if (e.name === 'start') {
      out.push({ cls: e.cls, fields: Object.fromEntries(Object.keys(fields).map((k) => [k, []])) });
    } else {
      out.at(-1).fields[e.name].push(e.text);
    }
  }
  return out;
}

const USTP = 'University of Science and Technology of Southern Philippines - Cagayan de Oro Campus';
const EDU_DESCRIPTION =
  'Parallel and Distributed Computing, Machine Learning, Software Development, Algorithms and Complexities, Theory of Automata, Networks and Communications, Information Assurance and Security';

test('SC-002: a child process with cleanEnv() and a temp folder has no PUBLIC_FIREBASE_ or GH_TOKEN name', async () => {
  const proc = Bun.spawn([process.execPath, '-e', 'console.log(JSON.stringify(Object.keys(process.env)))'], {
    cwd: makeTempSite(),
    env: cleanEnv(),
    stdout: 'pipe',
    stderr: 'pipe',
  });
  const [out] = await Promise.all([new Response(proc.stdout).text(), proc.exited]);
  const names = JSON.parse(out);
  expect(names.filter((n) => n.startsWith('PUBLIC_FIREBASE_') || n === 'GH_TOKEN')).toEqual([]);
});

describe('site output (FR-001, FR-002, FR-003, FR-006, FR-007, FR-008, SC-001, SC-002)', () => {
  let html;

  beforeAll(async () => {
    const dir = makeTempSite();
    const build = await astro(dir, ['build']);
    if (build.code !== 0) throw new Error(`build exited ${build.code}:\n${build.out}`);
    html = fs.readFileSync(path.join(dir, 'dist', 'index.html'), 'utf8');
  }, 180000);

  test('FR-006, FR-007: projects in order, each with date, tags, buttons and description; no card has stagger-1', async () => {
    const cards = await groups(html, '#projects article', {
      title: '#projects article h3',
      date: '#projects article header > p',
      tags: '#projects article ul > li',
      links: '#projects article a',
      desc: '#projects article .project-desc p',
    });
    expect(cards.some((c) => c.cls.split(/\s+/).includes('stagger-1'))).toBe(false);
    expect(cards.map((c) => c.fields)).toEqual([
      {
        title: ['Parasat Website'],
        date: ['August 2026 - Present'],
        tags: ['Astro', 'TailwindCSS', 'NestJS', 'Postgresql'],
        links: ['[ Live Site ]'],
        desc: ['Maintenance and Development for Promotional Website for Parasat'],
      },
      {
        title: ['Radius by Parafiber Captive Portal System'],
        date: ['June 2026 - Present'],
        tags: ['TypeScript', 'Bun', 'SvelteKit', 'TailwindCSS 4', 'PostgreSQL', 'Drizzle ORM', 'Sentry', 'Playwright'],
        links: ['[ Source Code ]'],
        desc: [
          'I engineered full-stack features for the Veent WiFi Portal, a monetized network administration platform, within a SvelteKit, PostgreSQL, and Bun-workspace monorepo. My core deliverables included an event-driven admin dashboard powered by Postgres LISTEN/NOTIFY, interactive Leaflet coverage maps, and strict infrastructure hardening via mandatory TOTP and atomic rate-limiting. To ensure robust reliability, I integrated per-AP hardware visibility using DHCP Option 82 and deployed comprehensive, PII-compliant Sentry observability.',
        ],
      },
      {
        title: ['Deezcord'],
        date: ['May 2026'],
        tags: ['React', 'Node.js', 'Express', 'Socket.io', 'Tailwind CSS', 'Supabase'],
        links: ['[ Source Code ]', '[ Live Site ]'],
        desc: ['A real-time chat application with Full-duplex Websocket communication.'],
      },
      {
        title: ['Jojo Mobile System'],
        date: ['July 2026 - Present'],
        tags: ['React 19', 'React Native', 'Expo', 'Node.js', 'Express', 'PostgreSQL', 'Drizzle ORM', 'Tailwind CSS'],
        links: ['[ Source Code ]'],
        desc: [
          'As a core Full-Stack Engineer for the Jojo platform, I drove the development of a TanStack Start admin dashboard. Using a strict, spec-driven approach, I architected critical business systems, including a seamless mobile checkout flow, dynamic deal scheduling, and comprehensive staff identity management. Furthermore, I managed PostgreSQL schema migrations and hardened Node.js backend transaction logic to enforce strict Role-Based Access Control and reward exclusivity.',
        ],
      },
      {
        title: ['Border-Tech'],
        date: ['June 2026 - Present'],
        tags: ['Rust', 'Kotlin', 'Slint'],
        links: ['[ Source Code ]'],
        desc: [
          "A phone to PC media ecosystem, where the phone will be used as an input point for media such as microphone, and soon video. Lampyris is the PC Hub; Sonus is the mobile app's gateway for microphone audio capture",
        ],
      },
      {
        title: ['JRJC Car Rental Booking'],
        date: ['Sep 2025'],
        tags: ['NextJS', 'Supabase', 'Vercel'],
        links: ['[ Source Code ]', '[ Live Site ]'],
        desc: [
          "Full-stack Developer (Remote). Developed the booking system's management panel, Live Dashboard, Car Management module, and the Website's Content Management System.",
        ],
      },
      {
        title: ['Library Management & QR Scanner'],
        date: ['May 2025'],
        tags: ['Java', 'PostgreSQL'],
        links: ['[ Source Code ]'],
        desc: [
          'Full-stack Developer. Developed the webcam QR scanning and recognition software natively using JavaFX and successfully integrated it into a local PostgreSQL database for efficient student record fetching.',
        ],
      },
      {
        title: ['Happsay'],
        date: ['Jan 2025'],
        tags: ['React', 'Django REST'],
        links: ['[ Source Code ]', '[ Live Site ]'],
        desc: [
          'Frontend Developer & QA (Remote). Contributed to assessing quality and fixing last-minute UI/UX bugs in the frontend found through rigorous quality assurance testing.',
        ],
      },
    ]);
  });

  test('FR-002, FR-006: experience newest first, each entry with title, subtitle and 2 bullets; 5 ENTRIES', async () => {
    const all = await groups(html, '#about article', {
      title: '#about h4',
      sub: '#about p.mt-1',
      bullet: '#about li > span:not([aria-hidden])',
    });
    expect(all.slice(0, -1).map((e) => e.fields)).toEqual([
      {
        title: ['Full Stack Developer'],
        sub: ['Veent Apps Inc.'],
        bullet: [
          'Engineered a Fully-Function Captive Wifi Portal System with Payment Integration, Administrative Dashboard, Incident Management System, Content Management System, SMTP and SMS Integration, Staff Management System, etc.',
          'Developed an Admin Dashboard for a Fastfood mobile application.',
        ],
      },
      {
        title: ['Full Stack Developer'],
        sub: ['Deezcord'],
        bullet: [
          'Engineered a real-time concurrent chat system; Full-duplex WebSocket communication, Room and channel-based messaging, Live user presence, and Transactional MFA.',
          'Stack: React, Node.js, Express, Socket.io, Tailwind CSS, Supabase',
        ],
      },
      {
        title: ['Full Stack Developer'],
        sub: ['JRJC Car Rental Booking System'],
        bullet: [
          'Developed most of the booking system’s management system; Live Dashboard, Booking management, Car management, and the Website’s Content Management System.',
          'Stack: NextJS, Supabase, Vercel',
        ],
      },
      {
        title: ['Full Stack Developer'],
        sub: ['Biboy Book Keeping Co.'],
        bullet: [
          'Developed the webcam QR scanning and recognition functionality of the software and integrated it into a local database.',
          'Stack: Java, PostgreSQL',
        ],
      },
      {
        title: ['Frontend Developer & QA Engineer'],
        sub: ['Happsay'],
        bullet: [
          'Frontend development and Quality Assurance testing of the app.',
          'Stack: React, Django REST, Supabase, Vercel',
        ],
      },
    ]);
    expect(await texts(html, '#about span')).toContain('5 ENTRIES');
  });

  test('FR-002: education shows its title, rank, status, QUERY description and 1 ENTRIES', async () => {
    const all = await groups(html, '#about article', { title: '#about h4' });
    expect(all.at(-1).fields.title).toEqual([USTP]);
    const spans = await texts(html, '#about span');
    const paragraphs = await texts(html, '#about p');
    expect(paragraphs).toContain("Dean's Lister");
    expect(spans).toContain('Ongoing - 3rd Year');
    expect(paragraphs).toContain(`QUERY:${EDU_DESCRIPTION}`);
    expect(spans).toContain('1 ENTRIES');
  });

  test('FR-003: ongoing project comes from the site settings', async () => {
    expect(await texts(html, '#about p')).toContain('Jojo Mobile');
    expect(await texts(html, '#about span')).toContain('ALPHA_BUILD');
    expect(await texts(html, '#about p')).toContain('Developing an Administration Module for Jojo Potato Mobile App');
  });

  test('FR-003, FR-009: skills in three groups, in order, each with its level and LOADED count', async () => {
    const all = await groups(html, '#skills div.space-y-5', {
      count: '#skills div.space-y-5 > div > span',
      names: '#skills li > div > span:nth-child(1)',
      levels: '#skills li > div > span:nth-child(2)',
    });
    expect(
      all.map((g) => ({
        count: g.fields.count,
        items: g.fields.names.map((name, i) => [name, g.fields.levels[i]]),
      })),
    ).toEqual([
      {
        count: ['[ 10 LOADED ]'],
        items: [
          ['C++', 'familiar'],
          ['Java', 'primary'],
          ['Python', 'primary'],
          ['CSS', 'primary'],
          ['HTML', 'primary'],
          ['JavaScript', 'familiar'],
          ['Kotlin', 'familiar'],
          ['PHP', 'familiar'],
          ['Svelte', 'primary'],
          ['TypeScript', 'primary'],
        ],
      },
      {
        count: ['[ 7 LOADED ]'],
        items: [
          ['Astro', 'familiar'],
          ['Express.js', 'primary'],
          ['NextJS', 'primary'],
          ['React', 'primary'],
          ['Sveltekit', 'primary'],
          ['TailwindCSS', 'primary'],
          ['VueJS', 'familiar'],
        ],
      },
      {
        count: ['[ 11 LOADED ]'],
        items: [
          ['Cloudflare', 'primary'],
          ['Drizzle ORM', 'primary'],
          ['Firebase', 'primary'],
          ['Git', 'primary'],
          ['Linux [ OS ]', 'primary'],
          ['Linux [ Server: "Debian" ]', 'primary'],
          ['MySQL', 'familiar'],
          ['Node.js', 'primary'],
          ['Postgresql', 'primary'],
          ['Sentry', 'familiar'],
          ['Supabase', 'primary'],
        ],
      },
    ]);
  });

  test('FR-008: hero icons come from the primary skills in file order', async () => {
    const icons = (await scan(html, { img: '#hero img' })).map((e) => e.src.match(/simpleicons\.org\/([^/]+)\//)?.[1]);
    expect(icons).toEqual(['python', 'svelte', 'typescript', 'nextdotjs', 'react', 'cloudflare', 'postgresql', 'supabase']);
  });

  test('FR-003: contact shows the mailto link, phone and location from the site settings', async () => {
    const mail = await scan(html, { mail: '#contact a[href^="mailto:"]' });
    expect(mail.map((e) => e.href)).toEqual(['mailto:christianjohn.legaspi@1.ustp.edu.ph']);
    const values = await texts(html, '#contact dd');
    expect(values).toContain('+63 968 301 3514');
    expect(values).toContain('Cagayan de Oro City, Philippines');
  });

  test('FR-001: navbar, hero and contact resume links point to /LEGASPI_RESUME.pdf', async () => {
    const links = await scan(html, {
      nav: 'nav a[href$=".pdf"]',
      hero: '#hero a[href$=".pdf"]',
      contact: '#contact a[href$=".pdf"]',
    });
    expect(links.map((e) => [e.name, e.href])).toEqual([
      ['nav', '/LEGASPI_RESUME.pdf'],
      ['hero', '/LEGASPI_RESUME.pdf'],
      ['contact', '/LEGASPI_RESUME.pdf'],
    ]);
  });

  test('FR-003: telemetry shows the status, the message and a yellow dot', async () => {
    const spans = await texts(html, '#activity span');
    expect(spans).toContain('Status: Online');
    expect(spans).toContain('Employed (Probationary)');
    const dots = await scan(html, { dot: '#activity span.rounded-full' });
    expect(dots.map((e) => e.cls.split(/\s+/).includes('bg-caution-yellow'))).toEqual([true, true]);
  });
});
