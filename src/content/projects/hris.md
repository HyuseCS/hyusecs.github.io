---
title: "HRIS: HR and Payroll for Three Companies"
date: "2026"
tags: [SvelteKit, Prisma, PostgreSQL]
order: 2
---

Internal HR and payroll system for three companies, run from one app and one database.

The active company is set once per request. Every write checks that linked records belong to the same company. Access is split by role.

Payroll runs semi-monthly with SSS, PhilHealth, Pag-IBIG and BIR withholding tax. Each pay period moves through fixed steps: open, import attendance, generate, lock.

More than 3,200 unit tests. They found an expired 2018 BIR tax table that over-withheld ₱365.85 a month on a ₱30,000 salary. It was fixed before it reached a real payslip.

Internal tool: no public link and no screenshots.
