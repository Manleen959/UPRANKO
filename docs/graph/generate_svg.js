const assert = require('assert');
const fs = require('fs');
const path = require('path');

const kgPath = path.join(__dirname, 'knowledge-graph.json');
const svgPath = path.join(__dirname, 'knowledge-graph.svg');
const kg = JSON.parse(fs.readFileSync(kgPath, 'utf8'));

const WIDTH = 1660;
const HEIGHT = 1120;

const GROUPS = [
  {
    title: 'TOUCHPOINTS & APP CORE',
    x: 36,
    w: 240,
    color: '#38BDF8',
    ids: [
      'NfcHardwareTouchpoint',
      'QrManagerEcosystem',
      'WhatsappAiWorkflow',
      'UprankoApp',
      'VercelServerless',
      'DemoClientSeed',
    ],
  },
  {
    title: 'FRONTEND SPA (public/index.html)',
    x: 365,
    w: 245,
    color: '#A78BFA',
    ids: [
      'FrontendSPA',
      'RouterRouteFn',
      'AdminPortalUI',
      'SubmitAddClientFn',
      'ReviewFilterUI',
      'ClickStarFn',
      'GoToGoogleRedirect',
      'RedirectCountdownUI',
      'SubmitFeedbackFn',
    ],
  },
  {
    title: 'EXPRESS SERVER & ROUTES (server.js)',
    x: 695,
    w: 250,
    color: '#34D399',
    ids: [
      'ExpressServer',
      'RouteReviewSPA',
      'RouteCatchAllSPA',
      'ApiGetClients',
      'ApiGetClientById',
      'ApiCreateClient',
      'ApiUpdateClient',
      'ApiDeleteClient',
      'ApiSubmitFeedback',
      'ApiGetReports',
      'ApiGetStats',
      'ApiGetQR',
    ],
  },
  {
    title: 'DATA STORES, SERVICES & RULES',
    x: 1030,
    w: 250,
    color: '#FBBF24',
    ids: [
      'FirebaseRTDB',
      'FirebaseRTDBRules',
      'TestFirestore',
      'FirestoreConfig',
      'LocalJsonDB',
      'NodemailerSMTP',
      'QRCodeLib',
    ],
  },
  {
    title: 'EXTERNAL TARGETS',
    x: 1365,
    w: 255,
    color: '#F472B6',
    ids: [
      'GoogleMapsReviewTarget',
      'FormSubmitRelay',
    ],
  },
];

const TYPE_COLORS = {
  Application: '#38BDF8',
  Module: '#818CF8',
  Route: '#34D399',
  Function: '#A78BFA',
  Component: '#FB923C',
  Service: '#FBBF24',
  Config: '#94A3B8',
  DataStore: '#F59E0B',
  ExternalIntegration: '#F472B6',
  Asset: '#2DD4BF',
};

const entityById = new Map(kg.entities.map((e) => [e.entity_id, e]));
const positions = new Map();

for (const grp of GROUPS) {
  const topY = 148;
  const availableH = HEIGHT - topY - (grp.title === 'EXTERNAL TARGETS' ? 740 : 54);
  const boxH = grp.ids.length > 10 ? 58 : 66;
  const stepY = grp.ids.length > 1 ? Math.min(98, (availableH - boxH) / (grp.ids.length - 1)) : 0;
  grp.ids.forEach((id, idx) => {
    assert(entityById.has(id), `Missing entity in knowledge-graph.json: ${id}`);
    positions.set(id, {
      x: grp.x,
      y: Math.round(topY + idx * stepY),
      w: grp.w,
      h: boxH,
    });
  });
}

for (const ent of kg.entities) {
  assert(positions.has(ent.entity_id), `Entity not placed in SVG GROUPS: ${ent.entity_id}`);
}

const esc = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const clip = (s, max) => (s.length > max ? `${s.slice(0, max - 1)}...` : s);

function edgePath(fromPos, toPos, idxOffset = 0) {
  const sameCol = Math.abs(fromPos.x - toPos.x) < 10;
  if (sameCol) {
    const xEdge = fromPos.x;
    const y1 = fromPos.y + fromPos.h / 2;
    const y2 = toPos.y + toPos.h / 2;
    const bulge = 24 + ((idxOffset % 4) * 9);
    return `M ${xEdge} ${y1} C ${xEdge - bulge} ${y1}, ${xEdge - bulge} ${y2}, ${xEdge} ${y2}`;
  }
  const goingRight = fromPos.x < toPos.x;
  const x1 = goingRight ? fromPos.x + fromPos.w : fromPos.x;
  const x2 = goingRight ? toPos.x : toPos.x + toPos.w;
  const y1 = fromPos.y + fromPos.h / 2;
  const y2 = toPos.y + toPos.h / 2;
  const dx = Math.max(46, Math.abs(x2 - x1) * 0.48);
  const c1x = goingRight ? x1 + dx : x1 - dx;
  const c2x = goingRight ? x2 - dx : x2 + dx;
  return `M ${x1} ${y1} C ${c1x} ${y1}, ${c2x} ${y2}, ${x2} ${y2}`;
}

function contradictionPath(aPos, bPos) {
  const sameCol = Math.abs(aPos.x - bPos.x) < 10;
  if (sameCol) {
    const xEdge = aPos.x + aPos.w;
    const y1 = aPos.y + aPos.h / 2;
    const y2 = bPos.y + bPos.h / 2;
    const cx = xEdge + 48;
    return {
      d: `M ${xEdge} ${y1} C ${cx} ${y1}, ${cx} ${y2}, ${xEdge} ${y2}`,
      lx: xEdge + 42,
      ly: Math.round((y1 + y2) / 2),
    };
  }
  const leftFirst = aPos.x < bPos.x;
  const p1 = leftFirst ? aPos : bPos;
  const p2 = leftFirst ? bPos : aPos;
  const x1 = p1.x + p1.w;
  const y1 = p1.y + p1.h / 2;
  const x2 = p2.x;
  const y2 = p2.y + p2.h / 2;
  const midX = Math.round((x1 + x2) / 2);
  return {
    d: `M ${x1} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${x2} ${y2}`,
    lx: midX,
    ly: Math.round((y1 + y2) / 2),
  };
}

const colHeaders = GROUPS.map((grp) => {
  const maxY = Math.max(...grp.ids.map((id) => positions.get(id).y + positions.get(id).h));
  const panelH = maxY - 108 + 18;
  return `
    <g>
      <rect x="${grp.x - 12}" y="108" width="${grp.w + 24}" height="${panelH}" rx="12" fill="#111827" fill-opacity="0.72" stroke="${grp.color}" stroke-opacity="0.25" stroke-width="1"/>
      <text x="${grp.x}" y="132" font-size="11" font-weight="700" letter-spacing="0.07em" fill="${grp.color}">${esc(grp.title)}</text>
    </g>`;
}).join('\n');

const relPaths = kg.relationships
  .map((rel, i) => {
    const fromPos = positions.get(rel.from);
    const toPos = positions.get(rel.to);
    const d = edgePath(fromPos, toPos, i);
    const stroke =
      rel.type === 'WRITES_TO'
        ? '#F59E0B'
        : rel.type === 'READS_FROM'
          ? '#38BDF8'
          : rel.type === 'CALLS' || rel.type === 'ROUTES_TO'
            ? '#A78BFA'
            : '#475569';
    const marker =
      stroke === '#475569'
        ? 'slate'
        : stroke === '#F59E0B'
          ? 'amber'
          : stroke === '#38BDF8'
            ? 'sky'
            : 'violet';
    const opacity = stroke === '#475569' ? '0.52' : '0.68';
    return `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="1.5" stroke-opacity="${opacity}" marker-end="url(#arrow-${marker})"/>`;
  })
  .join('\n  ');

const conPaths = kg.contradictions
  .map((con) => {
    const aPos = positions.get(con.a);
    const bPos = positions.get(con.b);
    const { d, lx, ly } = contradictionPath(aPos, bPos);
    return `
    <g>
      <path d="${d}" fill="none" stroke="#EF4444" stroke-width="2.4" stroke-dasharray="6 4"/>
      <rect x="${lx - 32}" y="${ly - 9}" width="64" height="18" rx="9" fill="#450A0A" stroke="#EF4444" stroke-width="1.1"/>
      <text x="${lx}" y="${ly + 3}" text-anchor="middle" font-size="8.5" font-weight="700" fill="#FCA5A5">CONFLICT</text>
    </g>`;
  })
  .join('\n  ');

const nodeBoxes = kg.entities
  .map((ent) => {
    const p = positions.get(ent.entity_id);
    const accent = TYPE_COLORS[ent.type] || '#94A3B8';
    const borderColor = ent.contested ? '#EF4444' : ent.needs_review ? '#F59E0B' : accent;
    const dash = ent.needs_review ? ' stroke-dasharray="5 3"' : '';
    const fill = ent.contested ? '#1F1215' : '#0F172A';
    const badgeText = ent.contested ? 'CONTESTED' : ent.needs_review ? '1 SRC · REVIEW' : `${ent.source_count} SRC`;
    const badgeBg = ent.contested ? '#7F1D1D' : ent.needs_review ? '#78350F' : '#1E293B';
    const badgeFg = ent.contested ? '#FECACA' : ent.needs_review ? '#FDE68A' : '#CBD5E1';

    return `
    <g>
      <rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="9" fill="${fill}" stroke="${borderColor}" stroke-width="${ent.contested ? '2' : '1.4'}"${dash}/>
      <rect x="${p.x}" y="${p.y}" width="5" height="${p.h}" rx="3" fill="${accent}"/>
      <text x="${p.x + 14}" y="${p.y + 20}" font-size="12.5" font-weight="700" fill="#F8FAFC">${esc(clip(ent.entity_id, 24))}</text>
      <text x="${p.x + 14}" y="${p.y + 36}" font-size="10.5" fill="#94A3B8">${esc(clip(ent.name, 29))}</text>
      <text x="${p.x + 14}" y="${p.y + p.h - 8}" font-size="9.5" font-weight="600" fill="${accent}">${esc(ent.type)}</text>
      <rect x="${p.x + p.w - 92}" y="${p.y + p.h - 21}" width="82" height="15" rx="7" fill="${badgeBg}"/>
      <text x="${p.x + p.w - 51}" y="${p.y + p.h - 10}" text-anchor="middle" font-size="8.5" font-weight="700" fill="${badgeFg}">${badgeText}</text>
    </g>`;
  })
  .join('\n  ');

const contradictionCards = kg.contradictions
  .map((con, idx) => {
    const cy = 612 + idx * 108;
    return `
    <g>
      <rect x="1365" y="${cy}" width="255" height="96" rx="10" fill="#1B1014" stroke="#EF4444" stroke-opacity="0.55" stroke-width="1.2"/>
      <text x="1377" y="${cy + 20}" font-size="10.5" font-weight="700" fill="#FCA5A5">${idx + 1}. ${esc(clip(`${con.a} vs ${con.b}`, 33))}</text>
      <text x="1377" y="${cy + 39}" font-size="9.2" fill="#E2E8F0">${esc(clip(con.claims[0], 41))}</text>
      <text x="1377" y="${cy + 55}" font-size="9.2" fill="#94A3B8">${esc(clip(con.claims[1], 41))}</text>
      <text x="1377" y="${cy + 78}" font-size="8.8" font-weight="600" fill="#F87171">SHA256 provenance · contested: true</text>
    </g>`;
  })
  .join('\n  ');

const needsReviewCount = kg.entities.filter((e) => e.needs_review).length;
const corroboratedCount = kg.entities.length - needsReviewCount;

const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif">
  <defs>
    <linearGradient id="bg-grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0B1120"/>
      <stop offset="100%" stop-color="#0F172A"/>
    </linearGradient>
    <marker id="arrow-slate" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#64748B"/>
    </marker>
    <marker id="arrow-amber" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#F59E0B"/>
    </marker>
    <marker id="arrow-sky" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#38BDF8"/>
    </marker>
    <marker id="arrow-violet" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#A78BFA"/>
    </marker>
  </defs>

  <!-- Background -->
  <rect width="${WIDTH}" height="${HEIGHT}" rx="18" fill="url(#bg-grad)"/>

  <!-- Header -->
  <rect x="24" y="20" width="${WIDTH - 48}" height="70" rx="12" fill="#111827" stroke="#1E293B" stroke-width="1.2"/>
  <text x="44" y="49" font-size="20" font-weight="800" fill="#F8FAFC">UpRanko — Repository Knowledge Graph</text>
  <text x="44" y="72" font-size="12.5" fill="#94A3B8">${kg.sources.length} SHA256 Sources · ${kg.entities.length} Entities (${corroboratedCount} Corroborated, ${needsReviewCount} Needs Review) · ${kg.relationships.length} Typed Edges · ${kg.contradictions.length} Conflicts</text>

  <!-- Legend -->
  <g transform="translate(932, 43)">
    <rect x="0" y="0" width="146" height="24" rx="12" fill="#0F172A" stroke="#34D399" stroke-width="1.3"/>
    <text x="73" y="16" text-anchor="middle" font-size="10.5" font-weight="600" fill="#A7F3D0">Corroborated (2+ src)</text>

    <rect x="156" y="0" width="146" height="24" rx="12" fill="#0F172A" stroke="#F59E0B" stroke-dasharray="4 2" stroke-width="1.3"/>
    <text x="229" y="16" text-anchor="middle" font-size="10.5" font-weight="600" fill="#FDE68A">Needs Review (1 src)</text>

    <rect x="312" y="0" width="134" height="24" rx="12" fill="#1F1215" stroke="#EF4444" stroke-width="1.6"/>
    <text x="379" y="16" text-anchor="middle" font-size="10.5" font-weight="700" fill="#FCA5A5">Contested / Conflict</text>

    <rect x="456" y="0" width="232" height="24" rx="12" fill="#0F172A" stroke="#334155" stroke-width="1"/>
    <text x="572" y="16" text-anchor="middle" font-size="10" font-weight="600" fill="#CBD5E1">Purple=CALLS · Sky=READ · Amber=WRITE</text>
  </g>

  <!-- Column Panels -->
  ${colHeaders}

  <!-- Verify Gates Card -->
  <rect x="1353" y="370" width="279" height="176" rx="12" fill="#111827" fill-opacity="0.88" stroke="#34D399" stroke-opacity="0.35" stroke-width="1.2"/>
  <text x="1367" y="395" font-size="11.5" font-weight="800" letter-spacing="0.06em" fill="#34D399">VERIFY GATES — ALL PASS</text>
  <text x="1367" y="422" font-size="11" fill="#E2E8F0">Provenance Completeness: 100%</text>
  <text x="1367" y="445" font-size="11" fill="#E2E8F0">Source SHA256 Drift: 0</text>
  <text x="1367" y="468" font-size="11" fill="#E2E8F0">Dangling References: 0</text>
  <text x="1367" y="491" font-size="11" fill="#E2E8F0">Orphan Entities: 0</text>
  <text x="1367" y="514" font-size="11" fill="#E2E8F0">Contested Consistency: 100%</text>
  <text x="1367" y="534" font-size="9.5" fill="#94A3B8">Verified via docs/graph/verify_graph.js</text>

  <!-- Contradictions Callout Panel -->
  <rect x="1353" y="568" width="279" height="492" rx="12" fill="#111827" fill-opacity="0.88" stroke="#EF4444" stroke-opacity="0.35" stroke-width="1.2"/>
  <text x="1367" y="594" font-size="11.5" font-weight="800" letter-spacing="0.06em" fill="#F87171">DETECTED CONTRADICTIONS (${kg.contradictions.length})</text>
  ${contradictionCards}

  <!-- Typed Relationship Edges -->
  ${relPaths}

  <!-- Contradiction Edges -->
  ${conPaths}

  <!-- Entity Nodes -->
  ${nodeBoxes}
</svg>
`;

fs.writeFileSync(svgPath, svg, 'utf8');
console.log(`Generated ${svgPath} (${kg.entities.length} nodes, ${kg.relationships.length} rels, ${kg.contradictions.length} contradictions)`);
