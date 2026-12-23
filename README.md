# indus-aicoder

Personal brand profile website for **Om** (`indus-aicoder`) — AI engineering, systems architecture, and kinetic web interfaces.

## Features
- Precision obsidian dark aesthetic with live accent switching (`Volt`, `Ice`, `Ember`)
- Interactive cursor-reactive constellation canvas in the hero section
- Specular bento capability cards and architecture blueprint drawer
- Live interactive `om@indus-aicoder` command console
- Keyboard-first `⌘K` / `Ctrl+K` command palette
- Dedicated `/checkout` subscription page ready for **Stripe** or **Dodo Payments** (configure in `checkout.js`)
- Zero-dependency static architecture (HTML, CSS, vanilla ES6 JS) deployed on Vercel

## Connecting Payments Later
Open `checkout.js` and edit `window.INDUS_CHECKOUT_CONFIG`:
- **Option A (Payment Links):** Paste your Stripe or Dodo Payments hosted checkout URLs into `paymentLinks.stripe` or `paymentLinks.dodo` and set `mode: "link"`.
- **Option B (Checkout API):** Deploy `/api/checkout` returning `{ checkout_url }` and set `mode: "api"`.

## Links
- GitHub: [https://github.com/indus-aicode](https://github.com/indus-aicode)
