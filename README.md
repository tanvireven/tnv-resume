<div align="center">

# TNV Resume

### Build a CV that gets noticed — with zero accounts, zero tracking, and 100% local privacy.

[![Live Demo](https://img.shields.io/badge/Live_Demo-tnv--resume.vercel.app-4F46E5?style=for-the-badge&logo=vercel&logoColor=white)](https://tnv-resume.vercel.app/)
[![CI Quality Gates](https://img.shields.io/github/actions/workflow/status/tanvireven/tnv-resume/ci.yml?branch=main&style=for-the-badge&label=CI%20Pipeline&logo=githubactions&logoColor=white)](https://github.com/tanvireven/tnv-resume/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-166534?style=for-the-badge)](LICENSE)
[![WCAG 2.2 AA](https://img.shields.io/badge/WCAG_2.2-AA_Verified-0F766E?style=for-the-badge&logo=w3c&logoColor=white)](#quality--accessibility)

[**Launch Builder**](https://tnv-resume.vercel.app/builder) · [**Browse 10 Templates**](https://tnv-resume.vercel.app/templates) · [**Privacy Architecture**](https://tnv-resume.vercel.app/privacy) · [**Deployment Guide**](docs/DEPLOYMENT.md)

</div>

---

## Overview

**TNV Resume** is a free, open-source, privacy-first CV and resume builder engineered with **Next.js 16 (App Router)**, **React 19**, **strict TypeScript**, and **Tailwind CSS v4**.

Unlike traditional resume builders that lock exports behind paywalls or store your personal history on remote servers, TNV Resume runs **100% locally inside your browser**. It compiles real, searchable vector **PDF** files and native, editable **Microsoft Word (`.docx`)** documents directly on your device—with **no login, no database, no watermarks, and zero data egress**.

---

## Why TNV Resume?

| Feature | TNV Resume | Typical Online Builders |
| :--- | :--- | :--- |
| **Account / Sign-up** | None — start immediately | Required before export |
| **Data Storage** | Browser RAM only (zero persistence) | Remote servers & databases |
| **PDF Output** | Searchable vector text & clickable links | Often rasterized or watermarked |
| **Word Output (`.docx`)** | Native editable OOXML paragraphs & tables | Paywalled or unavailable |
| **Accessibility** | Automated WCAG 2.2 AA (`axe-core`) | Rarely audited |
| **Cost** | 100% Free & MIT Open Source | Monthly subscription |

---

## Key Features

### 10 Architecturally Distinct Templates
Switch layouts at any time without losing a single word of your CV—or keep your custom palette and fonts while switching.

| Template | Layout | Category | Ideal For | ATS-Conscious |
| :--- | :--- | :--- | :--- | :---: |
| **Classic** | Single-column | Traditional | Government, banking, legal, corporate | Yes |
| **Modern** | Single-column | Modern | Software, IT, product, consulting | Yes |
| **Minimal** | Single-column | Minimal | Strict monochrome linear parsing | Yes |
| **Executive** | Single-column | Executive | Senior managers, directors, principals | Yes |
| **Tech** | Single-column | Technical | Software engineers, DevOps, systems | Yes |
| **Creative** | Two-column | Creative | Designers, brand & marketing leads | Disclosed* |
| **Academic** | Single-column | Academic | Researchers, lecturers, multi-page CVs | Yes |
| **Graduate** | Single-column | Graduate | Students, fresh engineering graduates | Yes |
| **Professional** | Single-column | Modern | Experienced corporate professionals | Yes |
| **Compact** | Single-column | Minimal | Crisp one-page resumes (`9.5pt` floor) | Yes |

*\*When exporting the two-column **Creative** template to Word (`.docx`), TNV Resume transparently offers a choice between a native borderless two-column table or an ATS-safe single-column Word document.*

### Deterministic Multi-Page Live Preview
- **Real Block-Measured Pagination:** Measures actual rendered block heights at true **A4** and **US Letter** proportions so section headings are never stranded at the bottom of a page and lines are never sliced in half.
- **Interactive Viewport Controls:** Zoom (`40%–160%`), Fit-to-Width, Fit-to-Page, live page count, print view, and an accessible Full-Screen preview modal (`Esc` to close).

### WCAG-Aware Customization Engine
- **Colors & Document Themes:** 5 print-safe Document Themes, 10 WCAG AA preset palettes, and custom HEX/color pickers with a **live contrast ratio checker** and one-click readability fix.
- **Self-Hosted Typography:** 6 locally hosted SIL Open Font License families (`Inter`, `Source Sans 3`, `Lora`, `Libre Baskerville`, `Plus Jakarta Sans`, `JetBrains Mono`) with zero external font requests.
- **Independent Dark Mode:** Toggle Light, Dark, or System UI themes without altering the crisp light paper output of your exported CV.

### Client-Side Export & Local Portability
- **Searchable PDF (`.pdf`):** Powered by `@react-pdf/renderer` with embedded local `.woff` fonts, vector contact icons, clickable links, and an inline **Verify Exact PDF** modal.
- **Editable Word (`.docx`):** Powered by `docx` with native Word headings, right-aligned date tab stops, bullets, hyperlinks, and embedded local portraits.
- **Portable JSON Backup (`.json`):** Schema-versioned, Zod-validated local backup export and import so you can safely resume editing later.

---

## Privacy & Security Architecture

```text
Browser (100% Local Execution — Zero Backend)
  ├── Next.js 16 App Router UI (/, /templates, /builder, /privacy, /terms)
  ├── Zustand In-Memory Store (RAM only — zero CV data in localStorage/IndexedDB/cookies)
  ├── Local Canvas Photo Cropper (MIME + magic-byte checks, strips EXIF metadata)
  ├── Single-Source-of-Truth Normalizer (buildNormalizedCV)
  │     ├── 10 HTML Templates + Deterministic Multi-Page Paginator
  │     ├── Lazy-Loaded @react-pdf/renderer Vector PDF Exporter
  │     └── Lazy-Loaded docx Native OOXML Word Exporter
  └── Local Browser Blob Download (.pdf / .docx / .json)