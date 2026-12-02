---
title: "Parasat: Cable TV and Internet Provider Platform"
date: "August 2026 - Present"
tags: [Astro, TailwindCSS, NestJS, PostgreSQL, Docker]
order: 3
liveUrl: https://parasat.tv
---

Live platform for a regional cable TV and internet provider. Customers make real online payments.

Staff sign in by magic link and see only the pages their role allows.

Releases ship as Docker images to Linux VMs through CI gates and tagged releases, with a staging step first. The backup and restore scripts keep working when the schema changes.

Referral codes import from CSV. The parser and validator are pure functions with unit tests, and the import shows every bad row before anything is saved.
