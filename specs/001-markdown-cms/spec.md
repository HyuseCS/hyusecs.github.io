# Feature Specification: Markdown content instead of the Firestore CMS

**Feature Branch**: `markdown-cms`

**Created**: 2026-12-02

**Status**: Draft

**Input**: User description: "Replace the Firebase/Firestore CMS and the /admin page with plain Markdown/YAML content files, edited by hand and deployed on push. Then apply the pending content updates as file edits." Decisions D1-D8 in `.stratum/handoff.md`, grill answers in `decisions.md`.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Visitors see the same site, read from files (Priority: P1)

A visitor (a recruiter or an engineer) opens https://hyusecs.github.io. Every section shows the
same content and the same design as today. The content now comes from text files in the
repository, not from the online database.

**Why this priority**: The site is the product. Moving the content source must not break or
change what visitors see, except for the approved content updates (User Story 4).

**Independent Test**: Build the site from the content files only, with no database keys present.
Compare each section, title by title, with the exported database data.

**Acceptance Scenarios**:

1. **Given** the content files hold the exported data, **When** the site is built with no database keys, **Then** the navbar, hero, about (experience, education, ongoing project), projects, skills, telemetry and contact sections show every item from the files.
2. **Given** an item has no sort position, **When** the site is built, **Then** the item shows after all items that have one. It is never dropped.
3. **Given** the built site, **When** a visitor looks at any section, **Then** the markup and design match the current live site, except for the content updates.

---

### User Story 2 - The owner edits content as a text file (Priority: P1)

The site owner changes a project, a skill or a contact detail by editing one text file in the
repository and pushing. The site rebuilds and deploys on its own.

**Why this priority**: This is the reason for the change. The owner wants editing to be as simple
as editing a Markdown file, with no admin page and no database.

**Independent Test**: Edit one field in one content file, run the check and the build, and see the
new value in the built page.

**Acceptance Scenarios**:

1. **Given** a project file, **When** the owner changes its description and pushes, **Then** the live site shows the new description after the deploy.
2. **Given** a content file with a missing required field or a wrong field type, **When** the owner runs the check, **Then** the check fails and names the file and the field.
3. **Given** the site settings file or the skills file has a YAML error, is missing, or loses its required keys, **When** the owner runs the check or the build, **Then** it fails. It never builds a page with missing settings.
4. **Given** the README, **When** the owner opens it, **Then** a short "Edit content" section says which file holds which content and how to check it.

---

### User Story 3 - The admin page and the database link are gone (Priority: P2)

The `/admin` page, its sign-in and all code that reads or writes the online database are removed.

**Why this priority**: With no admin page there is no sign-in to attack and no write path to the
database. The build no longer needs database keys.

**Independent Test**: Build the site and check that `/admin` does not exist and that no database
code or keys are in the built files.

**Acceptance Scenarios**:

1. **Given** the built site, **When** a visitor opens `/admin`, **Then** they get the 404 page.
2. **Given** the built files, **When** they are searched for the database client and its key names, **Then** there are no matches.
3. **Given** the deploy workflow, **When** it runs on push or on its daily schedule, **Then** it builds with no database keys and still loads the GitHub activity feed. The trigger that the admin page used to start a deploy is removed.

---

### User Story 4 - Pending content updates are applied (Priority: P3)

The approved wording and settings changes from `content-updates.md` and handoff D5 are in the
content files.

**Why this priority**: The updates are ready and approved. They were waiting for an edit path.

**Independent Test**: Build the site and check each updated item against `content-updates.md` and
the answers in `decisions.md`.

**Acceptance Scenarios**:

1. **Given** the built site, **When** a visitor views Projects, **Then** the order is Radius, HRIS, Parasat, JRJC, Deezcord, then the other projects.
2. **Given** the HRIS card, **When** a visitor views it, **Then** it shows the approved text, date "2026", stack SvelteKit, Prisma, PostgreSQL, and no repo or live link.
3. **Given** the Parasat card, **When** a visitor views it, **Then** it shows the approved text, the live link https://parasat.tv and no repo link.
4. **Given** the JRJC and Deezcord cards, **When** a visitor views them, **Then** they show the approved text and keep their repo links.
5. **Given** the site status, **When** a visitor views it, **Then** it says "Available for part-time freelance work" in the green, online state.
6. **Given** the contact details, **When** a visitor views them, **Then** the email is cjlegaspi60@gmail.com.
7. **Given** the skills, **When** a visitor views them, **Then** SvelteKit, Astro, TypeScript, PostgreSQL and Docker are primary skills, have the lowest sort positions in their groups so they show first, and Docker is in Tools. The names are spelled "SvelteKit" and "PostgreSQL", and PostgreSQL shows once.

### Edge Cases

- A project has no repo link and no live link: the card shows the existing "private: no public link" line.
- A project has no sort position: it shows after the ordered projects.
- Two items share a sort position: the order between them is fixed (by file name), so builds do not reorder them.
- A content file has an unknown field: the check fails, so a typo in a field name is caught.
- The GitHub activity feed is down at build time: the telemetry section behaves as it does today.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The site MUST read all projects, experience, education, skills and site settings from content files in the repository at build time.
- **FR-002**: Each project, experience entry and education entry MUST be one Markdown file. Its long text is the file body. Its other fields are front matter.
- **FR-003**: Skills MUST be one YAML file, and site settings (contact, status, ongoing project, resume link, location) MUST be one YAML file.
- **FR-004**: The project check MUST fail when a content file misses a required field, has a field of the wrong type, or has an unknown field.
- **FR-005**: The check or the build MUST fail when the site settings file or the skills file is missing, cannot be parsed, or lacks its required keys.
- **FR-006**: Projects and skills MUST sort by their sort position. Items with no sort position MUST sort last and MUST still show. Ties MUST sort by file name or id. Experience and education MUST sort by start date, newest first, as today.
- **FR-007**: The built markup and design MUST stay the same as the current site. Only the data source and the approved content change.
- **FR-008**: The hero icon ring MUST take its icons from the primary skills in the three shown skill groups, in the Skills section order: group, then sort position, then id. G3 asked for file order. The content loader does not keep file order, so the built rule uses the sort key (research R5).
- **FR-009**: Skills MUST hold only the three groups the site shows: Languages, Frameworks, Tools. The 22 old-group skills are dropped.
- **FR-010**: The `/admin` page, its components, the database client code and the database packages MUST be removed.
- **FR-011**: The deploy workflow MUST NOT pass database keys and MUST NOT have the admin deploy trigger. It MUST keep the GitHub token, the activity feed and the daily schedule. The telemetry section keeps reading the GitHub token from the build environment, as today.
- **FR-012**: The content updates in User Story 4 MUST be applied as file edits.
- **FR-013**: The README MUST replace the template text with a short "Edit content" section.

### Key Entities

- **Project**: title, date, description (body), tech stack list, optional sort position, optional repo link, optional live link.
- **Experience entry**: title, subtitle, shown date text, start date (for sorting), bullet points (body).
- **Education entry**: title, subtitle, shown date text, start date (for sorting), status, rank, details (body).
- **Skill**: name, group (languages, frameworks, tools), level (primary or familiar), optional sort position.
- **Site settings**: email, phone, location, resume link, status message, status state, status color, ongoing project title, status and description.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of projects, experience entries, education entries and kept skills from the export show on the built site, with the approved updates applied.
- **SC-002**: The site builds with zero database keys present.
- **SC-003**: Removing one required field from any one content file (a project file, the skills file or the settings file) makes the check fail, in 3 out of 3 tries.
- **SC-004**: The owner can change one project description by editing one file, with no other step than commit and push.
- **SC-005**: The built files have zero references to the database client or its key names, and `/admin` gives the 404 page.

## Assumptions

- The owner edits files by hand. No editor UI is in scope (D1).
- The order of projects is Radius, HRIS, Parasat, JRJC, Deezcord, then Jojo Mobile, Border-Tech, Library Management, Happsay (grill answer).
- The HRIS date is "2026" until the owner changes it (grill answer).
- The online database project stays as it is. Deleting it is a later decision, after the new site is live (Q4).
- The constitution names Firebase in principle IV and the stack line, and principle V still says to reuse `src/lib/firebase/`. It is amended after this change with `/stratum:st-constitution` (D7).
- Untracking `graphify-out/` and the optional design round are out of scope (Q2, Q3).
- Changes reach `main` by pull request. A push to `main` deploys (D8).
