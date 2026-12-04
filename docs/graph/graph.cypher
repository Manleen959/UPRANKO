// UpRanko Repository Knowledge Graph — Neo4j Schema & Ingestion Script
// Generated with SHA256 source provenance and threshold-gated entity promotion.

// ─── 1. Constraints & Indexes ─────────────────────────────────────────────────
CREATE CONSTRAINT entity_unique IF NOT EXISTS
FOR (e:Entity) REQUIRE e.entity_id IS UNIQUE;

CREATE CONSTRAINT source_unique IF NOT EXISTS
FOR (s:Source) REQUIRE s.sha256 IS UNIQUE;

CREATE INDEX entity_type       IF NOT EXISTS FOR (e:Entity) ON (e.type);
CREATE INDEX entity_confidence IF NOT EXISTS FOR (e:Entity) ON (e.confidence);
CREATE INDEX source_date       IF NOT EXISTS FOR (s:Source) ON (s.date);

// ─── 2. Load from docs/graph/knowledge-graph.json (using APOC) ───────────────
// Place knowledge-graph.json in Neo4j's import/ directory (with apoc.import.file.enabled=true).
CALL apoc.load.json("file:///knowledge-graph.json") YIELD value AS kg

// Merge all Source nodes
UNWIND kg.sources AS src
MERGE (s:Source {sha256: src.sha256})
  ON CREATE SET s.raw_path = src.raw_path,
                s.title    = src.title,
                s.type     = src.type,
                s.date     = date(src.date)

WITH kg
// Merge Entity nodes & Provenance (DERIVED_FROM + MENTIONS)
UNWIND kg.entities AS ent
MERGE (e:Entity {entity_id: ent.entity_id})
  ON CREATE SET e.name         = ent.name,
                e.type         = ent.type,
                e.confidence   = ent.confidence,
                e.contested    = ent.contested,
                e.needs_review = ent.needs_review,
                e.source_count = ent.source_count,
                e.summary      = ent.summary,
                e.created      = date(ent.created),
                e.updated      = date(ent.updated)
  ON MATCH  SET e.contested    = ent.contested,
                e.needs_review = ent.needs_review,
                e.source_count = ent.source_count,
                e.updated      = date(ent.updated)

WITH kg, e, ent
UNWIND ent.derived_from AS src_path
MATCH (s:Source {raw_path: src_path})
MERGE (s)-[:MENTIONS {confidence: ent.confidence}]->(e)
MERGE (e)-[:DERIVED_FROM]->(s)

WITH DISTINCT kg
// Merge typed RELATES edges
UNWIND kg.relationships AS rel
MATCH (a:Entity {entity_id: rel.from}), (b:Entity {entity_id: rel.to})
MERGE (a)-[r:RELATES {type: rel.type, source_sha: rel.source_sha}]->(b)
  ON CREATE SET r.confidence = rel.confidence,
                r.claim      = rel.claim,
                r.created    = date()

WITH DISTINCT kg
// Merge CONTRADICTS edges & preserve both claims
UNWIND kg.contradictions AS con
MATCH (a:Entity {entity_id: con.a}), (b:Entity {entity_id: con.b})
MERGE (a)-[c:CONTRADICTS]->(b)
  ON CREATE SET c.detected = date(con.detected),
                c.sources  = con.sources,
                c.claims   = con.claims
SET a.contested = true, b.contested = true;

// ─── 3. Useful Retrieval & Health Queries ─────────────────────────────────────
// A. Contested nodes requiring architectural cleanup:
// MATCH (a:Entity)-[c:CONTRADICTS]-(b:Entity)
// RETURN a.entity_id, b.entity_id, c.claims;

// B. 2-hop impact neighborhood of any entity (e.g. 'FirebaseRTDB'):
// MATCH (e:Entity {entity_id: 'FirebaseRTDB'})
// OPTIONAL MATCH path = (e)-[:RELATES|:CONTRADICTS*1..2]-(neighbor)
// MATCH (e)-[:DERIVED_FROM]->(s:Source)
// RETURN e, collect(DISTINCT neighbor) AS neighborhood, collect(DISTINCT s.raw_path) AS sources;

// C. Single-source entities awaiting corroboration:
// MATCH (e:Entity {needs_review: true})
// RETURN e.entity_id, e.type, e.source_count;

