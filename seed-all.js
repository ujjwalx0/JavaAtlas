/**
 * seed-all.js — Seeds ALL chapter JSON files from /public/chapters into Supabase.
 * Run with: node seed-all.js
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname  = path.dirname(__filename);

const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = process.env.VITE_SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error('❌  Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY in .env');
  process.exit(1);
}

// ── Chapter catalogue ──────────────────────────────────────────────────────────
// Edit titles / categories / tiers here before running.
const CATALOGUE = [
  { id: 'ch-jvm',                    title: 'JVM Internals & Memory Model',        category: 'Core Java',           tier: 'premium', order_index: 1  },
  { id: 'ch-jmm-deep',               title: 'Java Memory Model — Deep Dive',       category: 'Core Java',           tier: 'premium', order_index: 2  },
  { id: 'ch-concurrency',            title: 'Java Concurrency & Threading',        category: 'Core Java',           tier: 'premium', order_index: 3  },
  { id: 'ch-spring',                 title: 'Spring Boot Architecture',             category: 'Backend Frameworks',  tier: 'premium', order_index: 4  },
  { id: 'ch-spring-part2',           title: 'Spring Advanced — Security & Tests',  category: 'Backend Frameworks',  tier: 'premium', order_index: 5  },
  { id: 'ch-database',               title: 'Database Engineering',                category: 'Data Layer',          tier: 'premium', order_index: 6  },
  { id: 'ch-redis',                  title: 'Redis — Caching & Data Structures',   category: 'Data Layer',          tier: 'premium', order_index: 7  },
  { id: 'ch-kafka',                  title: 'Apache Kafka — Event Streaming',      category: 'Distributed Systems', tier: 'premium', order_index: 8  },
  { id: 'ch-distributed',            title: 'Distributed Systems Fundamentals',    category: 'Distributed Systems', tier: 'premium', order_index: 9  },
  { id: 'ch-microservices',          title: 'Microservices Architecture',          category: 'Distributed Systems', tier: 'premium', order_index: 10 },
  { id: 'ch-highscale',              title: 'High-Scale System Design',            category: 'System Design',       tier: 'premium', order_index: 11 },
  { id: 'ch-systemdesign',           title: 'System Design — Core Patterns',       category: 'System Design',       tier: 'premium', order_index: 12 },
  { id: 'ch-systemdesign-part2',     title: 'System Design — Case Studies',        category: 'System Design',       tier: 'premium', order_index: 13 },
  { id: 'ch-dsa',                    title: 'DSA — Complete Guide',                category: 'Algorithms & DSA',    tier: 'free',    order_index: 14 },
  { id: 'ch-dsa-part1',              title: 'DSA — Arrays, Strings & Hashing',    category: 'Algorithms & DSA',    tier: 'free',    order_index: 15 },
  { id: 'ch-dsa-part2',              title: 'DSA — Trees & Graphs',               category: 'Algorithms & DSA',    tier: 'free',    order_index: 16 },
  { id: 'ch-dsa-part3',              title: 'DSA — Dynamic Programming',          category: 'Algorithms & DSA',    tier: 'premium', order_index: 17 },
  { id: 'ch-dsa-practice',           title: 'DSA — Interview Practice Problems',  category: 'Algorithms & DSA',    tier: 'premium', order_index: 18 },
  { id: 'ch-observability-production', title: 'Observability & Production',       category: 'Engineering Craft',   tier: 'premium', order_index: 19 },
  { id: 'ch-interview-cheatsheet',   title: 'Interview Cheat Sheet',              category: 'Engineering Craft',   tier: 'free',    order_index: 20 },
];

const CHAPTERS_DIR = path.join(__dirname, 'public', 'chapters');

async function upsertChapter(chapter) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/chapters`, {
    method: 'POST',
    headers: {
      'apikey':        SUPABASE_KEY,
      'Authorization': `Bearer ${SUPABASE_KEY}`,
      'Content-Type':  'application/json',
      'Prefer':        'resolution=merge-duplicates',   // UPSERT on id conflict
    },
    body: JSON.stringify(chapter),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`HTTP ${res.status}: ${err}`);
  }
}

async function main() {
  const chaptersDir = CHAPTERS_DIR;
  let seeded = 0;
  let failed = 0;

  for (const entry of CATALOGUE) {
    const filePath = path.join(chaptersDir, `${entry.id}.json`);

    if (!fs.existsSync(filePath)) {
      console.warn(`  ⚠️  Skipping ${entry.id} — JSON file not found`);
      continue;
    }

    let blocks = [];
    try {
      const raw = fs.readFileSync(filePath, 'utf-8');
      const parsed = JSON.parse(raw);
      blocks = parsed.blocks || [];
    } catch (e) {
      console.error(`  ❌  Failed to parse ${entry.id}.json: ${e.message}`);
      failed++;
      continue;
    }

    const chapter = {
      ...entry,
      is_published: true,
      blocks,
    };

    try {
      await upsertChapter(chapter);
      console.log(`  ✅  ${entry.id.padEnd(35)} → ${entry.category}`);
      seeded++;
    } catch (e) {
      console.error(`  ❌  ${entry.id}: ${e.message}`);
      failed++;
    }
  }

  console.log(`\n──────────────────────────────`);
  console.log(`  Seeded : ${seeded}`);
  console.log(`  Failed : ${failed}`);
  console.log(`──────────────────────────────\n`);
}

main();
