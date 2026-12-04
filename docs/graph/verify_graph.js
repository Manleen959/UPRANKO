const assert = require('assert');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const repoRoot = path.resolve(__dirname, '..', '..');
const graphPath = path.join(__dirname, 'knowledge-graph.json');
const kg = JSON.parse(fs.readFileSync(graphPath, 'utf8'));

// Gate 1: Source SHA256 integrity (no drift) & uniqueness
const sourceByPath = new Map();
const sourceBySha = new Map();
for (const src of kg.sources) {
  assert(!sourceByPath.has(src.raw_path), `Duplicate source path: ${src.raw_path}`);
  assert(!sourceBySha.has(src.sha256), `Duplicate source sha256: ${src.sha256}`);
  const absPath = path.join(repoRoot, src.raw_path);
  assert(fs.existsSync(absPath), `Missing source file: ${src.raw_path}`);
  const actualSha = crypto.createHash('sha256').update(fs.readFileSync(absPath)).digest('hex');
  assert.strictEqual(actualSha, src.sha256, `SHA256 drift detected on ${src.raw_path}`);
  sourceByPath.set(src.raw_path, src);
  sourceBySha.set(src.sha256, src);
}

// Gate 2 & 3: Entity schema, provenance completeness, and threshold-gated promotion
const entityMap = new Map();
const minSources = kg.schema.corroboration_min_sources || 2;
for (const ent of kg.entities) {
  assert(!entityMap.has(ent.entity_id), `Duplicate entity_id: ${ent.entity_id}`);
  assert(kg.schema.entity_types.includes(ent.type), `Invalid entity type ${ent.type} on ${ent.entity_id}`);
  assert(Array.isArray(ent.derived_from) && ent.derived_from.length >= 1, `Missing DERIVED_FROM on ${ent.entity_id}`);
  const uniqueSources = new Set(ent.derived_from);
  for (const p of uniqueSources) {
    assert(sourceByPath.has(p), `Dangling source ref ${p} on ${ent.entity_id}`);
  }
  assert.strictEqual(ent.source_count, uniqueSources.size, `source_count mismatch on ${ent.entity_id}`);
  assert.strictEqual(ent.needs_review, uniqueSources.size < minSources, `needs_review mismatch on ${ent.entity_id}`);
  entityMap.set(ent.entity_id, ent);
}

// Gate 4: Zero dangling relationships & schema-compliant relationship types
const inboundCount = new Map([...entityMap.keys()].map(id => [id, 0]));
for (const rel of kg.relationships) {
  assert(entityMap.has(rel.from), `Dangling rel.from: ${rel.from}`);
  assert(entityMap.has(rel.to), `Dangling rel.to: ${rel.to}`);
  assert(kg.schema.relationship_types.includes(rel.type), `Invalid rel type: ${rel.type}`);
  assert(sourceBySha.has(rel.source_sha), `Dangling rel.source_sha: ${rel.source_sha}`);
  inboundCount.set(rel.to, inboundCount.get(rel.to) + 1);
}

// Gate 5: Contested flag consistency across all CONTRADICTS edges
const contestedIds = new Set();
for (const con of kg.contradictions) {
  assert(entityMap.has(con.a) && entityMap.has(con.b), `Dangling contradiction node: ${con.a} <-> ${con.b}`);
  for (const sha of con.sources) assert(sourceBySha.has(sha), `Dangling contradiction sha: ${sha}`);
  contestedIds.add(con.a);
  contestedIds.add(con.b);
}
for (const ent of kg.entities) {
  assert.strictEqual(ent.contested, contestedIds.has(ent.entity_id), `contested flag mismatch on ${ent.entity_id}`);
}

// Gate 6: Audit log present, structural edge connectivity, and SVG visual sync
assert(Array.isArray(kg.audit_log) && kg.audit_log.length >= 1, 'Missing audit_log entry');
const connected = new Set();
for (const rel of kg.relationships) { connected.add(rel.from); connected.add(rel.to); }
for (const ent of kg.entities) assert(connected.has(ent.entity_id), `Isolated entity without RELATES edge: ${ent.entity_id}`);

const svgPath = path.join(__dirname, 'knowledge-graph.svg');
assert(fs.existsSync(svgPath), 'Missing visual graph docs/graph/knowledge-graph.svg');
const svgText = fs.readFileSync(svgPath, 'utf8');
for (const ent of kg.entities) assert(svgText.includes(ent.entity_id), `Entity missing from SVG: ${ent.entity_id}`);

const needsReviewCount = kg.entities.filter(e => e.needs_review).length;
console.log(JSON.stringify({
  status: 'PASS',
  sources: kg.sources.length,
  entities: kg.entities.length,
  corroborated: kg.entities.length - needsReviewCount,
  needs_review: needsReviewCount,
  relationships: kg.relationships.length,
  contradictions: kg.contradictions.length,
  sha256_drift: 0,
  dangling_refs: 0,
  provenance_completeness: '100%'
}, null, 2));

