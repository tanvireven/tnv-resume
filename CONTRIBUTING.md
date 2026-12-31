# Contributing to TNV Resume

Thank you for your interest in improving **TNV Resume**. Contributions that strengthen privacy, accessibility, template craft, document-export reliability, and test coverage are warmly welcomed.

## Core Principles

Before opening a pull request, please ensure your change respects these non-negotiable rules:

1. **Privacy first:** Never transmit personal CV data to any server, analytics provider, or third-party API, and never persist personal CV data to `localStorage`, `IndexedDB`, or cookies.
2. **Strict TypeScript:** Do not introduce `any`, `@ts-ignore`, or unchecked array indexing.
3. **Accessibility:** Maintain WCAG 2.2 AA compliance, keyboard operability, and visible focus states.
4. **No fake functionality:** Every control and template must work cleanly across live preview, PDF export, and DOCX export.

## Development Workflow

```bash
pnpm install
pnpm dev