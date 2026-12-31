# Security Policy

## Architecture Summary

**TNV Resume** is a client-first Next.js application with no backend database, no authentication server, and no server-side CV processing. Security controls focus on safe client-side handling of untrusted inputs:

- Strict Zod validation and 2 MB cap on imported `.json` backup files.
- MIME-type and binary magic-byte validation (`JPEG`, `PNG`, `WebP`), 5 MB upload cap, and local `<canvas>` re-encoding (EXIF metadata stripping) for optional profile photos.
- Explicit URL protocol allowlisting (`https:`, `http:`, `mailto:`) across HTML preview, PDF links, and Word hyperlinks.
- Zero `dangerouslySetInnerHTML` usage.
- Strict HTTP security headers including `Content-Security-Policy` (`connect-src 'self' data: blob:`, `frame-ancestors 'none'`).

## Reporting a Vulnerability

If you discover a security vulnerability (such as an XSS vector, CSP bypass, or unsafe file-parsing bug):

1. **Do not** open a public GitHub issue with exploit details.
2. Use GitHub's **Private Vulnerability Reporting** (Security tab → Advisories → Report a vulnerability) or contact the repository maintainer privately.
3. Include reproduction steps and affected file paths where possible.

## Dependency Maintenance

Dependencies are managed with `pnpm` lockfiles and verified via automated GitHub Actions CI (`pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`, and Playwright E2E).