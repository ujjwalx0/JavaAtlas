import dotenv from 'dotenv';
dotenv.config();

const URL_ = process.env.VITE_SUPABASE_URL;
const KEY  = process.env.VITE_SUPABASE_ANON_KEY;
const HDRS = {
  'Content-Type': 'application/json',
  'apikey': KEY,
  'Authorization': `Bearer ${KEY}`,
  'Prefer': 'resolution=merge-duplicates',
};

const chaptersToSeed = [
  // --- CORE JAVA CATEGORY ---
  {
    id: 'ch-jvm-internals',
    title: '1.1 JVM Internals & Memory Layout',
    category: 'Chapter 1: Core Java',
    tier: 'free',
    is_published: true,
    order_index: 10,
    blocks: [
      {
        type: 'chapter-header',
        title: 'JVM Internals & Memory Layout',
        description: 'Understand how the Java Virtual Machine manages memory, class loading, and execution.',
        badges: ['JVM', 'Core', 'Memory']
      },
      {
        type: 'markdown',
        content: 'This subchapter covers the JVM heap, stack, and Metaspace.'
      }
    ]
  },
  {
    id: 'ch-multithreading',
    title: '1.2 Multithreading & Concurrency',
    category: 'Chapter 1: Core Java',
    tier: 'free',
    is_published: true,
    order_index: 11,
    blocks: [
      {
        type: 'chapter-header',
        title: 'Multithreading & Concurrency',
        description: 'Deep dive into locks, volatile, and the Java Memory Model.',
        badges: ['Concurrency', 'Threads']
      },
      {
        type: 'markdown',
        content: 'Topics include synchronized blocks, ReentrantLock, and ThreadLocal.'
      }
    ]
  },

  // --- SYSTEM DESIGN CATEGORY ---
  {
    id: 'ch-databases',
    title: '2.2 Databases & Sharding',
    category: 'Chapter 2: System Design',
    tier: 'free',
    is_published: true,
    order_index: 21,
    blocks: [
      {
        type: 'chapter-header',
        title: 'Databases & Sharding',
        description: 'Scaling databases using replication and sharding strategies.',
        badges: ['DB', 'Scaling']
      },
      {
        type: 'markdown',
        content: 'SQL vs NoSQL, CAP Theorem, and Consistent Hashing.'
      }
    ]
  },
  {
    id: 'ch-load-balancing',
    title: '2.3 Load Balancing & API Gateways',
    category: 'Chapter 2: System Design',
    tier: 'premium',
    is_published: true,
    order_index: 22,
    blocks: [
      {
        type: 'chapter-header',
        title: 'Load Balancing & API Gateways',
        description: 'Routing traffic efficiently in microservice architectures.',
        badges: ['Networking', 'Premium']
      },
      {
        type: 'markdown',
        content: 'L4 vs L7 load balancing, Nginx, and Envoy.'
      }
    ]
  }
];

async function run() {
  for (const chapter of chaptersToSeed) {
    const res = await fetch(`${URL_}/rest/v1/chapters`, {
      method: 'POST', headers: HDRS, body: JSON.stringify(chapter),
    });
    if (!res.ok) {
      console.error(`Error inserting ${chapter.id}: ${await res.text()}`);
    } else {
      console.log(`Successfully added ${chapter.id}`);
    }
  }

  // Also update the previously added architecture pattern to be in "Chapter 2: System Design"
  const patchRes = await fetch(`${URL_}/rest/v1/chapters?id=eq.ch-architecture-patterns`, {
    method: 'PATCH',
    headers: HDRS,
    body: JSON.stringify({ category: 'Chapter 2: System Design', title: '2.1 Architecture Patterns' })
  });
  if (patchRes.ok) console.log('Updated ch-architecture-patterns to Chapter 2');
}

run().catch(console.error);
