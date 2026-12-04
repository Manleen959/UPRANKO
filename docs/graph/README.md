# 🧠 UpRanko Repository Knowledge Graph

Interactive property-graph representation of the **UpRanko** codebase, configurations, external integrations, demo assets, and architectural contradictions — built with strict **SHA256 source provenance**, **threshold-gated promotion** (`2+` independent sources), and **zero-overwrite contradiction tracking**.

- **Canonical Graph JSON:** [knowledge-graph.json](knowledge-graph.json)
- **Neo4j Cypher Schema & Import:** [graph.cypher](graph.cypher)
- **Automated Gate Verifier:** [verify_graph.js](verify_graph.js)

---

## 📊 Graph Health Summary

| Metric | Value | Gate Policy |
| :--- | :--- | :--- |
| **Indexed `(:Source)` Nodes** | `21` | All tracked repository files hashed via SHA256 |
| **Merged `(:Entity)` Nodes** | `36` | Zero dangling references; 100% `DERIVED_FROM` provenance |
| **Corroborated Entities** | `31` | Supported by `>= 2` independent `(:Source)` nodes |
| **Single-Source (`needs_review`)** | `5` | Present in graph, flagged `needs_review: true` |
| **Typed `[:RELATES]` Edges** | `54` | Tagged with `type`, `confidence`, `claim`, and `source_sha` |
| **Contested Pairs (`[:CONTRADICTS]`)** | `4` | Preserved side-by-side (`contested: true` on both nodes) |
| **SHA256 Drift / Orphans** | `0 / 0` | Enforced by `node docs/graph/verify_graph.js` |

---

## 🕸️ Repository Knowledge Graph

```mermaid
flowchart LR
    subgraph Touchpoints["Physical & Ecosystem Touchpoints"]
        NFC["NfcHardwareTouchpoint<br/>(NFC Card & QR Standee)"]
        QRM["QrManagerEcosystem<br/>(upRanko QR Manager)"]
        WA["WhatsappAiWorkflow<br/>(n8n WhatsApp AI)"]
    end

    subgraph Frontend["SPA Frontend (public/index.html)"]
        SPA["FrontendSPA"]
        RTR["route()"]
        ADMIN["AdminPortalUI"]
        REV["ReviewFilterUI"]
        STAR["clickStar(n)"]
        GOOG["goToGoogleRedirect(n) ⚡"]
        CDWN["#rv-countdown ⚡"]
        FBK["submitFeedback()"]
        ADD["submitAddClient()"]
    end

    subgraph Backend["Express Server (server.js) & Vercel"]
        EXP["ExpressServer"]
        VRC["VercelServerless"]
        R_CLI["GET /api/clients"]
        R_ONE["GET /api/client/:id"]
        R_ADD["POST /api/clients"]
        R_DEL["DELETE /api/clients/:id"]
        R_FB["POST /api/feedback"]
        R_REP["GET /api/reports"]
        R_QR["GET /api/qr/:clientId"]
        R_REV["GET /review/:id"]
        SEED["DemoClientSeed"]
        SMTP["NodemailerSMTP ⚡"]
    end

    subgraph Storage["DataStores & External Services"]
        RTDB["FirebaseRTDB ⚡<br/>(upranko-db-test123)"]
        RULES["FirebaseRTDBRules"]
        TFB["TestFirestore ⚡<br/>(bustrack-d929f)"]
        JSON["LocalJsonDB ⚡<br/>(data/db.json)"]
        FSUB["FormSubmitRelay ⚡<br/>(formsubmit.co)"]
        QRLIB["QRCodeLib"]
        GMAP["GoogleMapsReviewTarget"]
    end

    NFC -->|LINKS_TO| R_REV
    QRM -->|INTEGRATES_WITH| EXP
    WA -->|INTEGRATES_WITH| EXP

    VRC -->|HOSTED_ON| EXP
    R_REV -->|RENDERS| SPA
    SPA -->|CONTAINS| RTR
    RTR -->|RENDERS| ADMIN
    RTR -->|RENDERS| REV

    ADMIN -->|CALLS| R_CLI
    ADMIN -->|CALLS| R_REP
    ADMIN -->|CALLS| R_DEL
    ADMIN -->|CALLS| R_QR
    ADMIN -->|CONTAINS| ADD
    ADD -->|CALLS| R_ADD
    ADD -->|CALLS| FSUB

    REV -->|CALLS| R_ONE
    REV -->|CONTAINS| STAR
    REV -->|CONTAINS| FBK
    REV -->|CONTAINS| CDWN
    STAR -->|"n >= 4"| GOOG
    GOOG -->|ROUTES_TO| GMAP
    FBK -->|CALLS| R_FB
    FBK -->|CALLS| FSUB

    EXP -->|EXPOSES| R_CLI
    EXP -->|EXPOSES| R_ONE
    EXP -->|EXPOSES| R_ADD
    EXP -->|EXPOSES| R_DEL
    EXP -->|EXPOSES| R_FB
    EXP -->|EXPOSES| R_REP
    EXP -->|EXPOSES| R_QR
    EXP -->|EXPOSES| R_REV
    EXP -->|WRITES_TO| SEED
    SEED -->|WRITES_TO| RTDB

    R_CLI -->|READS_FROM| RTDB
    R_ONE -->|READS_FROM| RTDB
    R_REP -->|READS_FROM| RTDB
    R_ADD -->|WRITES_TO| RTDB
    R_DEL -->|WRITES_TO| RTDB
    R_FB -->|WRITES_TO| RTDB
    R_QR -->|DEPENDS_ON| QRLIB
    RULES -->|CONFIGURES| RTDB

    RTDB -.->|CONTRADICTS| TFB
    RTDB -.->|CONTRADICTS| JSON
    FSUB -.->|CONTRADICTS| SMTP
    GOOG -.->|CONTRADICTS| CDWN
```

---

## ⚡ Contested Claims (`CONTRADICTS`)

Instead of silently discarding unused or conflicting implementations, the graph preserves all contested nodes with `contested: true` and links them back to source SHA256 hashes:

| Node A | Node B | Conflicting Reality in Repo | Sources |
| :--- | :--- | :--- | :--- |
| `FirebaseRTDB` | `TestFirestore` | `server.js` + `.firebaserc` target RTDB project `upranko-db-test123`, whereas `test_fb.js` writes to Cloud Firestore on a separate project `bustrack-d929f`. | `server.js`, `test_fb.js` |
| `FirebaseRTDB` | `LocalJsonDB` | `server.js` reads/writes strictly to Firebase RTDB while `data/db.json` holds a legacy local snapshot (and `server.js` still imports unused `fs`). | `server.js`, `data/db.json` |
| `FormSubmitRelay` | `NodemailerSMTP` | `public/index.html` dispatches emails client-side via `formsubmit.co/ajax`, leaving `createTransporter()` / `buildEmailHTML()` / `.env.example` SMTP uninvoked. | `public/index.html`, `server.js`, `.env.example` |
| `GoToGoogleRedirect` | `RedirectCountdownUI` | `goToGoogleRedirect()` hides `#rv-countdown` and redirects immediately, while `<div id="rv-countdown">3</div>` remains in `#rs-redirect` HTML. | `public/index.html` |

---

## 🔎 Lookup Index by Entity Type

<details>
<summary><b>Click to browse all 36 Entities grouped by type (including 5 <code>needs_review</code> single-source nodes)</b></summary>

- **Application (`1`):** `UprankoApp`
- **Modules (`4`):** `ExpressServer`, `FrontendSPA`, `AdminPortalUI`, `ReviewFilterUI`
- **Routes (`11`):** `ApiGetClients`, `ApiGetClientById`, `ApiCreateClient`, `ApiUpdateClient`, `ApiDeleteClient`, `ApiSubmitFeedback`, `ApiGetReports`, `ApiGetStats`, `ApiGetQR`, `RouteReviewSPA`, `RouteCatchAllSPA` *(needs_review)*
- **Functions & Components (`6`):** `ClickStarFn`, `GoToGoogleRedirect` *(contested)*, `SubmitFeedbackFn`, `RouterRouteFn` *(needs_review)*, `SubmitAddClientFn` *(needs_review)*, `RedirectCountdownUI` *(contested, needs_review)*
- **DataStores (`4`):** `FirebaseRTDB` *(contested)*, `DemoClientSeed`, `LocalJsonDB` *(contested)*, `TestFirestore` *(contested, needs_review)*
- **Services & Configs (`5`):** `QRCodeLib`, `NodemailerSMTP` *(contested)*, `VercelServerless`, `FirebaseRTDBRules`, `FirestoreConfig`
- **External Integrations & Assets (`5`):** `FormSubmitRelay` *(contested)*, `GoogleMapsReviewTarget`, `NfcHardwareTouchpoint`, `QrManagerEcosystem`, `WhatsappAiWorkflow`

</details>

---

## 🧪 Verify & Query Locally

Run all 6 integrity gates (SHA256 drift, zero dangling references, 100% `DERIVED_FROM` provenance, `needs_review` threshold check, `contested` consistency, and connectivity):

```bash
node docs/graph/verify_graph.js
```

Load into Neo4j using [graph.cypher](graph.cypher) (requires APOC `apoc.load.json` enabled and `knowledge-graph.json` placed in Neo4j's `import/` folder).
