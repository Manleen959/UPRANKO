# UpRanko ✦ Smart NFC & QR Review Management System

[![Live Site](https://img.shields.io/badge/LIVE_SITE-WWW.UPRANKO.IN-F59E0B?style=for-the-badge&logo=googlechrome&logoColor=white)](https://www.upranko.in/)
[![Live Demo](https://img.shields.io/badge/REVIEW_DEMO-UPRANKOADMIN.VERCEL.APP-10B981?style=for-the-badge&logo=vercel&logoColor=white)](https://uprankoadmin.vercel.app/review/demo-001)
[![Node.js](https://img.shields.io/badge/NODE.JS-EXPRESS-1A1917?style=for-the-badge&logo=nodedotjs&logoColor=white)](package.json)
[![Firebase](https://img.shields.io/badge/FIREBASE-REALTIME_DB-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)](server.js)
[![Vercel](https://img.shields.io/badge/VERCEL-SERVERLESS-000000?style=for-the-badge&logo=vercel&logoColor=white)](vercel.json)

**Live Website:** https://www.upranko.in/  
**Live Review Filter Demo:** https://uprankoadmin.vercel.app/review/demo-001  
**Admin Portal:** https://uprankoadmin.vercel.app/

UpRanko is an end-to-end local reputation and smart review management platform combining **physical NFC cards and Google QR standees** with an automated **Smart Review Filter**, **Admin & Private Reports portal**, **QR Batch Manager**, and **WhatsApp AI onboarding workflow**. Customers tap an NFC card or scan a QR standee with zero app installs: **4–5 ★ ratings** route directly to the business's Google Maps review page, while **1–3 ★ ratings** capture private feedback in Firebase Realtime Database and alert the owner immediately by email before hitting public profiles.

Built with **Node.js**, **Express**, **Firebase Realtime Database**, **QRCode**, **FormSubmit** browser-relay alerts, and **Vercel** serverless functions (`@vercel/node`).

> **Quick Jump:** [✨ Key Highlights](#-key-highlights) · [📸 Demo Showcase](#-demo-showcase) · [🧠 Knowledge Graph](#-repository-knowledge-graph) · [🧭 How Smart Filtering Works](#-how-smart-filtering-works) · [🔧 Admin Features](#-admin-portal-features) · [🔌 API Reference](#-api-reference) · [🚀 Quick Start](#-quick-start)

---

## ✨ Key Highlights

- **Instant 4–5 ★ Google Review Routing:** Happy customers (`rating >= 4`) are redirected straight to the client's Google Maps `writereview` URL with no countdown friction.
- **Private 1–3 ★ Feedback Interception:** Low-rating experiences open a clean feedback box, persist reports in Firebase Realtime Database, and notify the owner privately via email.
- **Physical NFC Cards & QR Standees:** Branded tabletop standees and tap-enabled cards link directly to `/review/:clientId` for frictionless, app-free customer check-ins.
- **Client Onboarding & Branded Review Pages:** Multi-tenant admin dashboard supports custom business categories, brand avatar colors (11 swatches), one-click link copying, and downloadable PNG QR codes.
- **Vercel-Safe Email Delivery:** Welcome emails and private feedback alerts dispatch directly from the client browser via FormSubmit AJAX, avoiding serverless datacenter SMTP blocks.
- **Connected Ecosystem:** Integrates alongside the **upRanko QR Manager** (bulk dynamic QR generation, batch tracking, CSV assignment) and an **n8n + Gemini WhatsApp AI Agent** for automated sales, pricing, and order support.

---

## 📸 Demo Showcase

### 1. Live Smart Review Filter (`uprankoadmin.vercel.app/review/demo-001`)

<table>
  <tr>
    <td align="center" width="50%">
      <a href="https://uprankoadmin.vercel.app/review/demo-001">
        <img src="docs/images/review-rating.jpg" alt="UpRanko Smart Star Rating Screen" width="280" />
      </a>
      <br />
      <b>Step 1 — Branded Experience Prompt</b><br />
      <sub>Customers tap NFC or scan QR to rate their visit (1–5 ★)</sub>
    </td>
    <td align="center" width="50%">
      <a href="https://uprankoadmin.vercel.app/review/demo-001">
        <img src="docs/images/review-submitted.jpg" alt="UpRanko Private Feedback Confirmation Screen" width="280" />
      </a>
      <br />
      <b>Step 2 — Private Feedback Intercepted</b><br />
      <sub>1–3 ★ feedback is saved privately and emailed to the owner</sub>
    </td>
  </tr>
</table>

<details>
<summary><b>🔍 Click to trace the live customer experience on <code>/review/demo-001</code></b></summary>

1. Opening `/review/:id` fetches the business profile from `GET /api/client/:id` (business name, category, avatar color, and Google Maps target URL).
2. Hovering or tapping **1–5 stars** updates the rating label (`Terrible` → `Excellent!`).
3. **Selecting 4 or 5 stars** triggers `goToGoogleRedirect()` and navigates immediately to `reviewClient.googleUrl`.
4. **Selecting 1–3 stars** opens the private review textarea (minimum 10 characters, max 600), calls `POST /api/feedback`, sends a formatted alert to `ownerEmail` via FormSubmit, and shows the confirmation view with a **Rate again** reset button.

</details>

---

### 2. Physical Hardware — NFC Cards & Countertop QR Standees

<table>
  <tr>
    <td align="center" width="50%">
      <a href="docs/images/nfc-card.jpg">
        <img src="docs/images/nfc-card.jpg" alt="UpRanko NFC Review Card" width="380" />
      </a>
      <br />
      <b>UpRanko Tap-to-Review NFC Card</b><br />
      <sub>Pocket-sized NFC card for staff, receipts, and table checkouts</sub>
    </td>
    <td align="center" width="50%">
      <a href="docs/images/qr-stand.jpg">
        <img src="docs/images/qr-stand.jpg" alt="UpRanko Google Review QR Standee" width="240" />
      </a>
      <br />
      <b>UpRanko Dual Tap & Scan QR Standee</b><br />
      <sub>Countertop Google review standee with embedded NFC tag + QR code</sub>
    </td>
  </tr>
</table>

<details>
<summary><b>📡 How NFC & QR hardware connects to this portal</b></summary>

- Each card and standee encodes a unique client link (`https://<your-domain>/review/<clientId>`), generated and downloadable directly as a PNG from the Admin Portal's **QR Code** modal (`GET /api/qr/:clientId`).
- Because routing is dynamic via Firebase RTDB, a business owner's Google Maps link or email can be updated at any time via `PUT /api/clients/:id` without reprinting physical cards or standees.

</details>

---

### 3. Ecosystem — QR Batch Manager & n8n WhatsApp AI Agent

<table>
  <tr>
    <td align="center" width="50%">
      <a href="docs/images/qr-manager.jpg">
        <img src="docs/images/qr-manager.jpg" alt="UpRanko QR Manager Dashboard" width="440" />
      </a>
      <br />
      <b>upRanko QR Manager Dashboard</b><br />
      <sub>Bulk QR batch generation, scan tracking, print sheets, and CSV assignment</sub>
    </td>
    <td align="center" width="50%">
      <a href="docs/images/whatsapp-ai-workflow.jpg">
        <img src="docs/images/whatsapp-ai-workflow.jpg" alt="UpRanko n8n WhatsApp AI Sales and Support Workflow" width="440" />
      </a>
      <br />
      <b>n8n + Gemini WhatsApp AI Agent</b><br />
      <sub>Automated customer greeting, pricing/bulk order info, and order tracking</sub>
    </td>
  </tr>
</table>

---

## 🧠 Repository Knowledge Graph

[![UpRanko Repository Knowledge Graph](docs/graph/knowledge-graph.svg)](docs/graph/README.md)

> **Verified Graph Stats (`node docs/graph/verify_graph.js`):** `21` SHA256-tracked Sources · `36` Entities (`31` corroborated across `2+` sources, `5` single-source `needs_review`) · `54` Typed Relationships · `4` Contested Contradictions (`CONTRADICTS`) · `0` SHA256 Drift  
> Explore the full interactive graph breakdown, Neo4j loader, and contradiction report in **[docs/graph/README.md](docs/graph/README.md)** · **[knowledge-graph.json](docs/graph/knowledge-graph.json)** · **[graph.cypher](docs/graph/graph.cypher)**.

---

## 🧭 How Smart Filtering Works

```mermaid
flowchart TD
    A["Customer Taps NFC Card or Scans QR Standee"] --> B["Opens /review/:clientId"]
    B --> C{"Selects Star Rating"}
    C -- "4 - 5 Stars" --> D["Instant Redirect to Google Maps Review Form"]
    C -- "1 - 3 Stars" --> E["Private Feedback Form (10-600 chars)"]
    E --> F["POST /api/feedback -> Saved in Firebase RTDB"]
    F --> G["Browser FormSubmit Alert -> Business Owner Email"]
    F --> H["Logged in Admin Private Reports Tab"]
```

| Rating Selected | Customer Route | Stored in Firebase RTDB? | Owner Email Alert? | Public on Google? |
| :--- | :--- | :---: | :---: | :---: |
| **★★★★★ (5)** | Instant redirect to `googleUrl` | — | — | ✅ Yes (via Google) |
| **★★★★☆ (4)** | Instant redirect to `googleUrl` | — | — | ✅ Yes (via Google) |
| **★★★☆☆ (3)** | Private feedback form (`#rs-block`) | ✅ Yes | ✅ Yes | ❌ Blocked privately |
| **★★☆☆☆ (2)** | Private feedback form (`#rs-block`) | ✅ Yes | ✅ Yes | ❌ Blocked privately |
| **★☆☆☆☆ (1)** | Private feedback form (`#rs-block`) | ✅ Yes | ✅ Yes | ❌ Blocked privately |

---

## 🔧 Admin Portal Features

| Module | What It Does |
| :--- | :--- |
| **Clients Directory** | Lists every onboarded business with blocked-review count, average blocked rating, active status badge, **Copy link**, **Preview**, and **Delete**. |
| **QR Code Generator** | Generates a high-contrast `300x300` PNG QR code (`GET /api/qr/:clientId`) with one-click download (`upranko-qr.png`). |
| **Private Reports** | Displays intercepted 1–3 ★ feedback with relative timestamps, email delivery status, and dropdown filters by **Client** and **Star Rating**. |
| **Add Client Onboarding** | Creates a new client UUID, picks from 11 avatar brand colors, and sends a formatted **Welcome Email** containing their smart review link. |

---

## 🔌 API Reference

<details>
<summary><b>Click to expand all backend routes in <code>server.js</code></b></summary>

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/clients` | List all registered businesses from Firebase RTDB |
| `GET` | `/api/client/:id` | Fetch public business profile for `/review/:id` |
| `POST` | `/api/clients` | Create a new client (`name`, `googleUrl`, `ownerEmail` required) |
| `PUT` | `/api/clients/:id` | Update an existing client's fields |
| `DELETE` | `/api/clients/:id` | Remove a client |
| `POST` | `/api/feedback` | Save a private 1–3 ★ report (`clientId`, `rating`, `feedback`) |
| `GET` | `/api/reports` | Fetch all private reports sorted newest-first |
| `GET` | `/api/reports?clientId=X` | Filter private reports for a specific client |
| `GET` | `/api/stats/:clientId` | Return total reports, average rating, and 1–5 ★ breakdown |
| `GET` | `/api/qr/:clientId` | Generate a base64 PNG data-URL QR code for `/review/:clientId` |
| `GET` | `/review/:id` | Serve the customer-facing SPA review view |

</details>

---

## 🚀 Quick Start

<details>
<summary><b>Click to expand local setup, environment variables, and deployment steps</b></summary>

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment (optional for local SMTP / custom `BASE_URL`)
```bash
cp .env.example .env
```
Key optional variables in `.env.example`:
- `PORT` (defaults to `3000`)
- `BASE_URL` (used by `/api/qr/:clientId` when generating QR target URLs; defaults to `http://localhost:${PORT}`)
- `GMAIL_USER` / `GMAIL_APP_PASSWORD` or `SMTP_*` (optional fallback config; production UI dispatches alerts client-side via FormSubmit)

### 3. Run locally
```bash
npm start
# Or watch mode:
npm run dev
```

Open in your browser:
- **Admin Dashboard:** http://localhost:3000/
- **Seeded Demo Review Page:** http://localhost:3000/review/demo-001

### 4. Deploy to Vercel
This repository includes [`vercel.json`](vercel.json), routing all traffic through `server.js` via `@vercel/node`:
```bash
vercel --prod
```
Set `BASE_URL` in your Vercel project environment variables to your production domain so generated QR codes point to your live host.

</details>

---

## 📁 Project Structure & Customization

<details>
<summary><b>Click to expand repository layout and threshold customization</b></summary>

```text
upranko/
├── docs/
│   ├── graph/                 ← Repo Knowledge Graph (JSON, Neo4j Cypher, Mermaid & verifier)
│   └── images/                ← Demo hardware, UI, QR manager & workflow screenshots
├── public/
│   └── index.html             ← Complete SPA frontend (Admin Portal + Customer Review Page)
├── data/
│   └── db.json                ← Sample local data snapshot
├── server.js                  ← Express API + Firebase RTDB integration + QR generator
├── vercel.json                ← Vercel @vercel/node serverless routing config
├── firebase.json              ← Firebase project config
├── database.rules.json        ← Firebase RTDB rules
├── firestore.rules            ← Firestore rules
├── .env.example               ← Environment template
└── package.json
```

**Change the positive redirect star threshold (default `4+ ★`):**
In [`public/index.html`](public/index.html), locate `clickStar(n)` and update:
```js
if (n >= 4) goToGoogleRedirect(n); // Change 4 to 5 for 5-star-only redirects
```

</details>

---

<p align="center">
  Built for <strong><a href="https://www.upranko.in/">UpRanko</a></strong> · Smart NFC & QR Review Filtering Platform
</p>
