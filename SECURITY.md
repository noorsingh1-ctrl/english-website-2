# Security, privacy and deployment reality

## What is actually hardened

1. **No backend, third-party form endpoint or API keys.** Field notes and action plans are stored in `localStorage` only; there is no external comment publication service.
2. **User input is never inserted as HTML.** Notes are trimmed, bounded to 220 characters and displayed via `textContent` using explicit DOM nodes, preventing user-supplied HTML/JavaScript interpretation. Stored records are type-checked and count-limited before display.
3. **Conservative meta CSP** exists in `index.html`: only self plus one pinned trusted JS CDN and Google Fonts. No `unsafe-inline` script, `unsafe-eval`, arbitrary network APIs, plugins or frames.
4. **Full CSP and security headers** are provided in `_headers` for compatible static hosts such as Cloudflare Pages: anti-framing, MIME sniff protection, referrer policy and permission restrictions.
5. **Third-party packages are optional.** GSAP and Lenis are pinned to specific CDN versions. Native DOM/CSS behaviour works if they cannot load. No WebGL runs on this site.
6. **Resilience:** interactions have defensive input checks, localStorage exception handling, reduced-motion support, GSAP/Lenis try/catch fallbacks, throttled scroll and debounced resize listeners.
7. **External links** opened in a new tab use `rel="noopener noreferrer"`.

## Important host-specific limitation

**GitHub Pages does not offer a supported way to configure arbitrary response security headers from this repository.** The `_headers` file is not applied by GitHub Pages. The HTML meta CSP still restricts much of the document behaviour in supporting browsers, but it cannot enforce `frame-ancestors`, and cannot supply `X-Frame-Options`, `X-Content-Type-Options`, or similar HTTP response headers. Do not claim the GitHub Pages version has the same response-header hardening as the Cloudflare Pages version. For real HTTP header enforcement, use a static host that supports them (for example Cloudflare Pages with `_headers`).

The meta CSP is intentionally compatible with optional Google Fonts and pinned jsDelivr scripts; those service domains will see requests if the browser loads them. If strict all-self hosting is preferred, download and vendor the permitted library and font assets with appropriate licences, then remove these external origins from CSP after verifying the site still works. Do not weaken CSP with wildcard hosts or `unsafe-eval`.

## Privacy and abuse considerations

No user notes, names, addresses, location or email addresses are solicited. There is no logging, analytics, remote storage, public comment feed or tracker embedded by the site. The host may log normal HTTP requests as part of hosting; the site cannot prevent all infrastructure logging. Speech synthesis may depend on the browser/OS voice implementation.

No site can be promised to be unexploitable. Review browser tests and deployment security settings before sharing.
