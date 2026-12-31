# TNV Resume

**Build a CV that gets noticed.**

TNV Resume is a free, open-source, privacy-first CV and resume builder engineered with **Next.js (App Router)**, **React 19**, **strict TypeScript**, and **Tailwind CSS v4**. Create, customize, preview, and export searchable **PDF** and editable **Microsoft Word (.docx)** resumes directly inside your browser—with **no account, no database, no server uploads, no subscriptions, and no watermarks**.

> **Live Demo:** `[Add your Vercel production URL after deployment]`

---

## Core Philosophy

- **Privacy by design:** All CV content lives strictly in browser memory (RAM). Nothing is uploaded to a backend, stored in a database, or persisted automatically to `localStorage`, `IndexedDB`, or cookies.
- **No account or paywall:** Open `/builder` and start writing immediately.
- **No external AI or tracking dependencies:** Zero third-party analytics, zero session replay, and zero mandatory API keys.
- **Production-quality document exports:** Generates real searchable vector PDFs (`@react-pdf/renderer`) and native editable Word documents (`docx`)—never blurry HTML screenshots.

---

## Features

- **10 Structurally Distinct Templates:** Classic, Modern, Minimal, Executive, Tech, Creative, Academic, Graduate, Professional, and Compact—each with its own layout geometry, typography pairing, and visual hierarchy.
- **Full CV Editor (`/builder`):** Personal Info (with optional local canvas photo cropper that strips EXIF metadata), Professional Summary, Work Experience, Education, Skills, Projects, Certifications, Languages, Awards, Publications, Research, Volunteer, Leadership, Training, Conferences, Memberships, Interests, References, and unlimited Custom Sections.
- **Accessible Drag-and-Drop & Keyboard Reordering:** Reorder sections via pointer drag-and-drop (`@dnd-kit`) or keyboard-accessible Move Up / Move Down buttons, plus show/hide toggles.
- **WCAG-Aware Customization Engine:** 5 print-safe Document Themes, 10 WCAG AA preset palettes, custom HEX color pickers with real-time contrast warnings, 6 self-hosted font families, font/line-height/spacing scales, A4 & US Letter page sizes, margins, and template-aware layout controls.
- **Deterministic Multi-Page Live Preview:** Block-measured A4/Letter pagination preventing stranded section headings and clipped lines, complete with Zoom, Fit-to-Width, Fit-to-Page, Print view, and Full-Screen preview.
- **Client-Side PDF, DOCX & JSON Export:**
  - **Searchable PDF (`.pdf`):** Selectable text, clickable links, embedded self-hosted fonts, multi-page pagination, plus an inline **Verify Exact PDF** modal.
  - **Editable Word (`.docx`):** Native OOXML headings, paragraphs, right-aligned date tabs, bullets, hyperlinks, tables, and embedded photos—with an honest pre-download layout choice for two-column templates.
  - **Portable JSON Backup (`.json`):** Schema-versioned, Zod-validated local backup export and import.
- **Independent UI Dark Mode:** Light, Dark, and System workspace themes never alter the print-ready paper appearance of exported CVs.
- **WCAG 2.2 AA Verified:** Automated `axe-core` + Playwright accessibility audits pass with zero critical or serious violations across all routes.

---

## Screenshots

> Add real screenshots after deploying or capturing locally:
>
> - Landing page: `![TNV Resume Landing Page](public/images/screenshot-landing.png)`
> - Builder workspace: `![TNV Resume Builder Workspace](public/images/screenshot-builder.png)`
> - Template gallery: `![TNV Resume Template Gallery](public/images/screenshot-templates.png)`

---

## Template Showcase

| Template | Layout | Category | Recommended For | ATS-Conscious |
| :--- | :--- | :--- | :--- | :--- |
| **Classic** | Single-column | Traditional | Government, banking, administration, corporate | Yes |
| **Modern** | Single-column | Modern | Software, IT, product, consulting, business | Yes |
| **Minimal** | Single-column | Minimal | Strict monochrome linear reading order | Yes |
| **Executive** | Single-column | Executive | Senior managers, directors, principals | Yes |
| **Tech** | Single-column | Technical | Software engineers, DevOps, systems roles | Yes |
| **Creative** | Two-column | Creative | Designers, brand strategists, marketing | Partial (disclosed) |
| **Academic** | Single-column | Academic | Researchers, lecturers, multi-page CVs | Yes |
| **Graduate** | Single-column | Graduate | Students, fresh CSE/engineering graduates | Yes |
| **Professional** | Single-column | Modern | Experienced corporate professionals | Yes |
| **Compact** | Single-column | Minimal | Crisp one-page resumes with readable 9.5pt floor | Yes |

*Note: ATS-conscious templates follow clean reading order and selectable text conventions, but automated parsing varies between employers and ATS software.*

---

## Technology Stack

- **Framework:** Next.js 16 (App Router, Turbopack), React 19, TypeScript (strict mode + `noUncheckedIndexedAccess`)
- **Styling & UI:** Tailwind CSS v4, Radix UI primitives, Lucide React, `next-themes`, Sonner
- **State & Validation:** Zustand (strictly in-memory + bounded 50-step Undo/Redo), Zod, React Hook Form
- **Drag & Drop:** `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities`
- **Document Generation:** `@react-pdf/renderer` (vector PDF), `docx` (native OOXML Word)
- **Testing & QA:** Vitest, React Testing Library, `unpdf` (PDF binary text extraction), `jszip` (DOCX XML inspection), Playwright, `@axe-core/playwright`

---

## Architecture Overview

```text
Browser (100% Local Execution)
  ├── Next.js App Router UI (/, /templates, /builder, /privacy, /terms)
  ├── Zustand In-Memory Store (RAM only — zero localStorage/IndexedDB CV persistence)
  ├── buildNormalizedCV() — Single-Source-of-Truth ViewModel
  ├── Template Registry (10 Blueprints)
  │     ├── HTML Renderers & Block-Measured Multi-Page Paginator
  │     ├── Lazy-Loaded @react-pdf/renderer PDF Exporter
  │     └── Lazy-Loaded docx Native OOXML Word Exporter
  └── Browser Blob Download (.pdf / .docx / .json)