# Project entries for the admin Project Database form

Paste each block into the admin form at /admin (Project Database, "Create New Entry", or "Edit" on the existing record).
The form fields are: Title, Date, System Description, Tech Stack (comma separated), Order, Repository Link, Deployment Link (optional), Expose Live Link.

Parasat, JRJC and Deezcord already have records. Edit those records instead of adding new ones, so the old versions do not show twice.
HRIS is a new record.

Order: set HRIS 1, Parasat 2, JRJC 3, Deezcord 4. Move your other projects (Radius, Jojo Mobile, Border-Tech, Library Management, Happsay) to 5 and up.

Blanks marked [BLANK] were not given. Fill them yourself or leave them out where the form allows.

---

## 1. HRIS

- **Title:** HRIS: HR and Payroll for Three Companies
- **Date:** [BLANK: no dates were given. The form requires this field.]
- **System Description:**

```
Internal HR and payroll system for three companies, run from one app and one database.

The active company is set once per request. Every write checks that linked records belong to the same company. Access is split by role.

Payroll runs semi-monthly with SSS, PhilHealth, Pag-IBIG and BIR withholding tax. Each pay period moves through fixed steps: open, import attendance, generate, lock.

More than 3,200 unit tests. They found an expired 2018 BIR tax table that over-withheld ₱365.85 a month on a ₱30,000 salary. It was fixed before it reached a real payslip.

Internal tool: no public link and no screenshots.
```

- **Tech Stack:** SvelteKit, Prisma, PostgreSQL
- **Order:** 1
- **Repository Link:** [BLANK: there is no public repo. The form marks this field as required and only takes a URL. See the note at the end.]
- **Deployment Link:** leave empty
- **Expose Live Link:** unchecked

---

## 2. Parasat (edit the existing "Parasat Promotional Website" record)

- **Title:** Parasat: Cable TV and Internet Provider Platform
- **Date:** August 2026 - Present (taken from the current record, confirm it)
- **System Description:**

```
Live platform for a regional cable TV and internet provider. Customers make real online payments.

Staff sign in by magic link and see only the pages their role allows.

Releases ship as Docker images to Linux VMs through CI gates and tagged releases, with a staging step first. The backup and restore scripts keep working when the schema changes.

Referral codes import from CSV. The parser and validator are pure functions with unit tests, and the import shows every bad row before anything is saved.
```

- **Tech Stack:** Astro, TailwindCSS, NestJS, PostgreSQL, Docker (the current tags plus Docker, confirm them)
- **Order:** 2
- **Repository Link:** https://github.com/Veent-Yuri/Parasat (the current value, unchanged)
- **Deployment Link:** https://parasat.tv
- **Expose Live Link:** checked

---

## 3. JRJC Car Rental Admin (edit the existing "JRJC Car Rental Booking" record)

- **Title:** JRJC Car Rental Admin
- **Date:** Sep 2025 (the current value, unchanged)
- **System Description:**

```
Admin system for a car rental business: a live dashboard, booking management, car management and the content for the public website.

The backend is down right now because of free-tier hosting limits.
```

- **Tech Stack:** Next.js, React, Supabase
- **Order:** 3
- **Repository Link:** https://github.com/seodowa/JRJC (the current value, unchanged)
- **Deployment Link:** https://jrjc.vercel.app
- **Expose Live Link:** checked

---

## 4. Deezcord (edit the existing "Deezcord" record)

- **Title:** Deezcord
- **Date:** May 2026 (the current value, unchanged)
- **System Description:**

```
Real-time chat app. Messages move over full-duplex WebSockets, sorted into rooms and channels, with live user presence.
```

- **Tech Stack:** React, Node.js, Express, Socket.io
- **Order:** 4
- **Repository Link:** https://github.com/seodowa/Deezcord.git (the current value, unchanged)
- **Deployment Link:** https://talk.deezcord.online/ (the current value, unchanged)
- **Expose Live Link:** checked (the current value, unchanged)

---

## Note: HRIS and the required Repository Link

The admin form (src/pages/admin/index.astro, input #p-repo) has `type="url" required`. You cannot save HRIS without a URL.
The home page card now shows "// private: no public link" when a project has no repo link and no live link.
To use it, remove `required` from #p-repo. Do not enter a placeholder URL: the card would then show a "Source Code" button that points to the wrong place.
