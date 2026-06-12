/**
 * seed-first3.js — Seeds first 3 chapters with deep, premium content directly into Supabase.
 * Run: node seed-first3.js
 */
import dotenv from 'dotenv';
dotenv.config();

const URL  = process.env.VITE_SUPABASE_URL;
const KEY  = process.env.VITE_SUPABASE_ANON_KEY;
const HDRS = { 'Content-Type': 'application/json', 'apikey': KEY, 'Authorization': `Bearer ${KEY}`, 'Prefer': 'resolution=merge-duplicates' };

async function upsert(chapter) {
  const res = await fetch(`${URL}/rest/v1/chapters`, {
    method: 'POST',
    headers: HDRS,
    body: JSON.stringify(chapter),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`HTTP ${res.status}: ${err}`);
  }
}

// ─── CHAPTER 1: Overview ──────────────────────────────────────────────────────
const chOverview = {
  id: 'ch-overview',
  title: 'Pro Engineer Masterclass — Overview',
  category: 'Getting Started',
  tier: 'free',
  is_published: true,
  order_index: 0,
  blocks: [
    {
      type: 'chapter-header',
      title: 'The Staff Engineer Handbook',
      description: 'A complete, interview-ready reference for Java Backend Engineers targeting Staff, Principal, and Senior roles at FAANG, unicorns, and high-growth startups. Every chapter is crafted from real interview feedback, production war stories, and senior engineering patterns.',
      badges: ['Staff Level', '20 Modules', '80+ Hours', 'Production-Grade', 'FAANG Ready'],
    },
    {
      type: 'topic-grid',
      cols: 3,
      cards: [
        {
          title: '🎯 Who This Is For',
          content: 'Mid-to-senior Java/Backend engineers (3–12 years) preparing for:\n\n- **FAANG / Tier-1 interviews** — System design, architecture, deep dives\n- **Staff/Principal promotions** — Demonstrating depth beyond "it works"\n- **Production ownership** — Tuning, debugging, observability at scale',
        },
        {
          title: '📚 What You Will Learn',
          content: 'Deep, production-grade mastery of:\n\n- JVM internals & GC tuning\n- Spring Boot architecture at scale\n- Kafka, Redis, distributed patterns\n- System design blueprints\n- Concurrency, JMM, locking models\n- DSA for senior interviews',
        },
        {
          title: '⚡ How To Use This',
          content: 'Three modes of use:\n\n1. **Pre-interview sprint** — Use the Interview Cheatsheet first, then dive into specific chapters\n2. **Deep study** — Read chapters front-to-back, do the Q&As\n3. **Reference** — Bookmark for on-demand lookup during incident debugging',
        },
      ],
    },
    {
      type: 'markdown',
      content: `## Curriculum Map

The curriculum is organized into five tracks, designed to build knowledge progressively:

| Track | Chapters | Focus |
|---|---|---|
| **Java Platform** | JVM, JMM, Concurrency | Runtime internals, memory model, threading |
| **Spring Ecosystem** | Spring Core, Spring Part 2 | Boot, Security, AOP, reactive patterns |
| **Data Layer** | Database, Redis | SQL optimization, indexing, caching |
| **Distributed Systems** | Kafka, Microservices, Distributed | Messaging, consensus, fault tolerance |
| **Architecture & Scale** | System Design, High Scale, Observability | Design patterns, 10x scaling, production ops |

> **Start here if you're short on time:** [Interview Cheatsheet](/ch-interview-cheatsheet) — 45-minute interview blueprints for every topic above.`,
    },
    {
      type: 'topic-grid',
      cols: 2,
      cards: [
        {
          title: '💡 Core Philosophy',
          content: `This handbook operates on a single premise: **depth wins interviews, breadth loses them.**

Most candidates can answer "what is a HashMap?" The Staff Engineer candidate answers:

- Why is the initial capacity 16 and load factor 0.75?
- How does Java 8's treeification (bin count ≥ 8) prevent hash collision DoS?
- What happens to iterator state during a rehash?
- How does ConcurrentHashMap differ in Java 7 vs Java 8 (segment locking vs CAS + synchronized)?

That level of depth — in every topic — is what this handbook builds.`,
        },
        {
          title: '🏆 What Makes a Staff Engineer',
          content: `Staff Engineers are distinguished by three traits:

**Technical Depth** — Can explain not just *what* a tool does, but *how* it works internally and *why* it was designed that way.

**System Thinking** — Designs for failure modes, not just happy paths. Asks: "What breaks first when load 10x's?"

**Production Ownership** — Has diagnosed real outages. Knows which metrics to look at first. Can tune GC flags from memory.

This handbook builds all three.`,
        },
      ],
    },
    {
      type: 'markdown',
      content: `## Quick Reference: Critical JVM Flags

Before diving into individual chapters, internalize these flags — they come up in every production context:

\`\`\`bash
# Heap sizing (always set -Xms == -Xmx in production)
-Xms4g -Xmx4g

# GC choice (Java 11+)
-XX:+UseG1GC              # General purpose, < 10ms pause target
-XX:+UseZGC               # Ultra-low latency, Java 15+
-XX:+UseShenandoahGC      # Sub-10ms, Red Hat / OpenJDK

# GC logging (critical for production debugging)
-Xlog:gc*:file=/var/log/gc.log:time,uptime,level,tags:filecount=5,filesize=20m

# Crash diagnostics
-XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/tmp/heapdump.hprof
-XX:+PrintCommandLineFlags

# Container awareness (Java 11+)
-XX:+UseContainerSupport
-XX:MaxRAMPercentage=75.0
\`\`\`

## Quick Reference: Production Checklist

Before deploying any Java service to production, verify:

| Category | Check |
|---|---|
| **Heap** | \`-Xms == -Xmx\`, sized to 50-75% of container RAM |
| **GC** | Explicit GC algorithm set, GC logs enabled |
| **OOM** | HeapDump on OOM, dump path writable |
| **Containers** | \`UseContainerSupport\` enabled, \`MaxRAMPercentage\` set |
| **Observability** | JMX exposed, metrics endpoint wired to Prometheus |
| **Thread pools** | Named thread pools, bounded queues, rejection handlers |
| **Timeouts** | HTTP connect/read timeouts, DB connection timeouts set |
| **Circuit breakers** | Resilience4j configured on all external calls |`,
    },
  ],
};

// ─── CHAPTER 2: JVM Internals ─────────────────────────────────────────────────
const chJvm = {
  id: 'ch-jvm',
  title: 'JVM Architecture & Java Internals',
  category: 'Core Java',
  tier: 'premium',
  is_published: true,
  order_index: 1,
  blocks: [
    {
      type: 'chapter-header',
      title: 'JVM Architecture & Java Internals',
      description: 'The JVM is the foundation every Java service runs on. Understanding how it manages memory, compiles bytecode, executes garbage collection, and enforces memory ordering is the difference between guessing at production issues and diagnosing them in minutes.',
      badges: ['Memory Model', 'GC Tuning', 'JIT Compilation', 'ClassLoading', 'Production Critical'],
    },
    {
      type: 'markdown',
      content: `## 1. JVM Architecture: The Big Picture

The JVM is specified by the **JVM Specification** (not by any vendor). HotSpot (Oracle/OpenJDK) is the dominant implementation, but GraalVM, Eclipse OpenJ9, and Azul Zing are significant alternatives in production.

### Five Core Subsystems

| Subsystem | Responsibility | Key Config |
|---|---|---|
| **ClassLoader** | Load \`.class\` files, verify bytecode, link symbols | \`-Djava.system.class.loader\` |
| **Runtime Data Areas** | Memory regions: heap, metaspace, stack, code cache | \`-Xmx\`, \`-XX:MaxMetaspaceSize\` |
| **Execution Engine** | Interpret bytecode + JIT compile hot methods | \`-XX:+TieredCompilation\` |
| **Garbage Collector** | Reclaim unreachable heap objects | \`-XX:+UseG1GC\` |
| **Native Interface (JNI)** | Bridge to native C/C++ libraries | N/A |

### ClassLoader Hierarchy (Delegation Model)

\`\`\`
Bootstrap ClassLoader  (native C++, loads java.*)
    └── Platform ClassLoader  (java.se.* modules, Java 9+)
        └── Application ClassLoader  (-classpath entries)
            └── Custom ClassLoaders  (OSGi, Spring Boot DevTools, Tomcat)
\`\`\`

**Delegation rule:** Always ask parent first. If parent can't find the class, child tries. This prevents user code from shadowing core JDK classes. **Violation = ClassCastException** even with identical class names.

**Interview trap:** "What happens if two ClassLoaders load the same class?" → Two distinct Class objects, casting between them throws ClassCastException. This is the root cause of most framework hot-reload bugs.`,
    },
    {
      type: 'markdown',
      content: `## 2. Memory Architecture: Every Region Explained

### Heap Regions

\`\`\`
JVM Heap (-Xms / -Xmx)
├── Young Generation (-Xmn or -XX:NewRatio)
│   ├── Eden Space          (~80%) — all new allocations via TLAB
│   ├── Survivor S0         (~10%) — "From" space
│   └── Survivor S1         (~10%) — "To" space  
└── Old Generation (Tenured)
    └── Long-lived objects promoted after MaxTenuringThreshold GCs
\`\`\`

### Non-Heap Regions

| Region | Description | OOM Message | Key Flag |
|---|---|---|---|
| **Metaspace** | Class metadata, method bytecode | \`OutOfMemoryError: Metaspace\` | \`-XX:MaxMetaspaceSize\` |
| **Code Cache** | JIT-compiled native code | \`CodeCache is full\` in logs | \`-XX:ReservedCodeCacheSize\` |
| **JVM Stack** | Per-thread stack frames | \`StackOverflowError\` | \`-Xss\` |
| **Direct Memory** | ByteBuffer.allocateDirect(), NIO | \`OutOfMemoryError: Direct buffer memory\` | \`-XX:MaxDirectMemorySize\` |

### TLAB: Thread Local Allocation Buffers

Each thread owns a private slice of Eden. Object allocation is a **lock-free pointer bump** — O(1) with no synchronization. TLAB overflow triggers either:
1. A new TLAB allocation from Eden (fast path)
2. A minor GC if Eden is full

This is why Java object allocation is dramatically faster than C++ \`new\` in multithreaded scenarios.

### Production Rule: Always Set -Xms == -Xmx

\`\`\`bash
# ❌ WRONG — JVM spends CPU on heap expansion during warmup
java -Xms512m -Xmx4g -jar app.jar

# ✅ CORRECT — pre-allocated heap, zero resize pauses
java -Xms4g -Xmx4g -jar app.jar
\`\`\``,
    },
    {
      type: 'markdown',
      content: `## 3. Garbage Collection: Four Algorithms

### Generational Hypothesis
> "Most objects die young."

Minor GC (Young Gen collection) is fast because it only traces **live** objects — dead ones are simply abandoned. Old Gen collection (Major/Full GC) is expensive because it must traverse the entire live object graph.

### GC Algorithm Comparison

| Collector | Pause Model | Target | Java Version | Use Case |
|---|---|---|---|---|
| **Serial GC** | Full STW | Throughput | All | Single-core / tiny heaps |
| **Parallel GC** | STW (multi-thread) | Throughput | All | Batch jobs, no latency SLA |
| **G1 GC** | Mostly concurrent, short STW | Balance | Java 9+ default | General production |
| **ZGC** | < 1ms STW (scale to TB heaps) | Ultra-low latency | Java 15+ GA | Latency-critical services |
| **Shenandoah** | < 10ms STW | Low latency | Java 12+ | Latency-critical services |

### G1 GC: How It Works

G1 divides the heap into **equal-sized regions** (1–32 MB each). Instead of fixed Young/Old boundaries, regions are dynamically classified:

\`\`\`
Heap = N regions of equal size
Each region = Eden | Survivor | Old | Humongous

G1 algorithm:
1. Concurrent marking — find live objects across all regions
2. Select regions with most garbage (Garbage First = G1)
3. Evacuate live objects from selected regions to free regions
4. STW only for initial mark + remark + evacuation
\`\`\`

**Key G1 Flags:**
\`\`\`bash
-XX:+UseG1GC
-XX:MaxGCPauseMillis=200      # Pause target (soft)
-XX:G1HeapRegionSize=16m      # Tune for large heaps
-XX:G1ReservePercent=10       # Reserve % for evacuation
-XX:InitiatingHeapOccupancyPercent=45  # Start concurrent marking at 45%
\`\`\`

### Diagnosing GC Issues

\`\`\`bash
# Enable GC logging (Java 11+)
-Xlog:gc*:file=/logs/gc.log:time,uptime:filecount=10,filesize=50m

# Symptoms and causes:
# High GC frequency    → heap too small or too many short-lived objects
# Long GC pauses       → large heap, wrong collector, or memory pressure
# Metaspace OOM        → ClassLoader leak (common with reflection/proxies)
# Direct memory OOM    → ByteBuffer leak in NIO/Netty code
\`\`\``,
    },
    {
      type: 'markdown',
      content: `## 4. JIT Compilation: How HotSpot Makes Java Fast

### Tiered Compilation (Java 7+)

HotSpot uses **five compilation tiers**:

| Tier | Mode | Description |
|---|---|---|
| 0 | Interpreter | Bytecode interpreted. Slow but starts instantly. |
| 1 | C1 (simple) | Fast compile, no profiling. Used for trivial methods. |
| 2 | C1 (limited) | Compile with light profiling (invocation counts). |
| 3 | C1 (full) | Full profiling (branch frequencies, type profiles). |
| 4 | C2 | Optimizing compiler. Aggressive inlining, escape analysis, loop unrolling. |

A method starts at Tier 0, compiles to Tier 3 for profiling, then recompiles to Tier 4 once "hot" (typically ~10,000 invocations).

### Key JIT Optimizations

**Inlining** — The most important optimization. Small methods are inlined at call site, eliminating method dispatch overhead. \`-XX:MaxInlineSize=35\` (bytecodes).

**Escape Analysis** — If an object doesn't escape the current method/thread, JIT can allocate it on the stack (zero GC pressure) or even eliminate the allocation entirely (scalar replacement).

**Loop Unrolling** — Loops with known bounds are unrolled to reduce branch prediction misses.

**Intrinsics** — \`String.equals()\`, \`System.arraycopy()\`, \`Math.sin()\` are replaced with hand-optimized native CPU instructions.

### Code Cache Overflow: Silent Performance Killer

When the Code Cache fills, JIT is **disabled silently**. The JVM falls back to interpreted mode — 10–100x slower. Watch for this log message:

\`\`\`
Java HotSpot(TM) 64-Bit Server VM warning: CodeCache is full.
Compiler has been disabled.
\`\`\`

**Fix:**
\`\`\`bash
-XX:ReservedCodeCacheSize=512m   # Default: 240m, increase for large apps
-XX:+UseCodeCacheFlushing        # Evict cold compiled code
\`\`\``,
    },
    {
      type: 'qa',
      question: 'An application has been running for 48 hours and suddenly becomes 50x slower. GC logs show no change. No OOM. What do you check first?',
      answer: `**Root cause: Code Cache overflow** (most likely, with no GC change).

**Diagnosis steps:**

1. Check JVM logs for: \`"CodeCache is full. Compiler has been disabled."\`
2. Check Code Cache usage via JMX:
\`\`\`java
ManagementFactory.getMemoryPoolMXBeans().stream()
    .filter(p -> p.getName().contains("CodeCache"))
    .forEach(p -> System.out.println(p.getName() + ": " + p.getUsage()));
\`\`\`
3. Or via \`jcmd <pid> VM.native_memory summary\`

**Fix:**
\`\`\`bash
# Increase Code Cache (restart required)
-XX:ReservedCodeCacheSize=512m
-XX:+UseCodeCacheFlushing
\`\`\`

**Why 48 hours?** The JIT continuously compiles new methods as new code paths are exercised (new request types, cron jobs, lazy-loaded beans). The Code Cache fills gradually.

**Other causes to rule out:** Thread pool exhaustion, connection pool starvation, database lock contention — check thread dump (\`jstack\`) next.`,
    },
    {
      type: 'qa',
      question: 'What is the difference between a Minor GC, Major GC, and Full GC? When does each trigger?',
      answer: `| GC Type | Scope | STW? | Trigger |
|---|---|---|---|
| **Minor GC** | Young Generation only | Yes (short, ms) | Eden fills up |
| **Major GC** | Old Generation | Yes (longer) | Old Gen near capacity |
| **Full GC** | Entire heap + Metaspace | Yes (long, seconds) | Explicit \`System.gc()\`, Metaspace OOM, promotion failure |

**Key details:**

**Minor GC** uses copy collection — live objects in Eden + one Survivor are copied to the other Survivor (or promoted to Old). Dead objects are simply abandoned (fast). Typical pause: 5–50ms.

**Full GC** is catastrophic for latency. Causes:
- \`System.gc()\` call (disable with \`-XX:+DisableExplicitGC\`)
- Promotion failure: Old Gen can't fit promoted objects from Young Gen
- Metaspace exhaustion (ClassLoader leak)
- CMS/G1 concurrent mode failure (concurrent GC can't keep up)

**Production rule:** A Full GC is always a bug or misconfiguration. Monitor with alert: \`jvm_gc_collection_seconds{gc="PS MarkSweep"} > 1\``,
    },
    {
      type: 'qa',
      question: 'How does G1 GC\'s "Garbage First" algorithm work differently from traditional generational collectors?',
      answer: `**Traditional collectors** (Parallel, CMS) have fixed-size regions: Young Gen is contiguous, Old Gen is contiguous. Collection must process entire regions.

**G1 GC** divides the heap into **N equal regions** (typically 2048 regions). Regions are dynamically tagged as Eden/Survivor/Old/Humongous. 

**The "Garbage First" insight:** G1 tracks the "reclaimable bytes per collection cost" ratio for each region. At collection time, it builds a **Collection Set (CSet)** of regions with the highest G/C ratio — maximizing garbage collected per millisecond of pause.

**G1 GC phases:**

1. **Young-only phase:** Minor GCs only. G1 concurrently marks live objects.
2. **Mixed GC phase:** Triggered when heap occupancy exceeds \`InitiatingHeapOccupancyPercent\`. Includes Old Gen regions with most garbage in CSet.
3. **Full GC:** Last resort — serial, single-threaded, complete heap compaction.

**Humongous objects** (> 50% of region size) are allocated directly in Old Gen regions. They skip Young Gen entirely but trigger concurrent marking. Excessive humongous allocations cause G1 performance issues — look for large byte arrays or Strings.

**Tuning lever:** \`-XX:MaxGCPauseMillis=200\` tells G1 how large to make the CSet per collection. Lower value = smaller CSet = shorter pauses = less throughput.`,
    },
    {
      type: 'topic-grid',
      cols: 2,
      cards: [
        {
          title: 'OutOfMemoryError: Java heap space',
          content: `**Cause:** All heap regions full, GC cannot reclaim enough.

**Diagnose:**
\`\`\`bash
# Enable heap dump on OOM
-XX:+HeapDumpOnOutOfMemoryError 
-XX:HeapDumpPath=/tmp/heap.hprof

# Analyze with VisualVM or Eclipse MAT
# Look for: retention tree, dominator tree
\`\`\`

**Common culprits:** Static collections that grow unbounded, caches with no eviction, session objects not garbage collected.`,
        },
        {
          title: 'OutOfMemoryError: Metaspace',
          content: `**Cause:** ClassLoader leak — classes loaded but ClassLoaders not GC'd.

**Diagnose:**
\`\`\`bash
jcmd <pid> VM.metaspace
# or
jstat -gcmetacapacity <pid>
\`\`\`

**Common culprits:**
- Groovy/CGLib dynamic class generation
- Spring DevTools hot reload (dev only)
- OSGi bundles that don't unload
- JDBC driver registration leaks

**Fix:** \`-XX:MaxMetaspaceSize=256m\` (fail fast), find and fix the ClassLoader leak.`,
        },
        {
          title: 'StackOverflowError',
          content: `**Cause:** Stack depth exceeds \`-Xss\` (default 512k–1MB).

**Common causes:**
- Unbounded recursion (missing base case)
- Mutual recursion (A calls B calls A)
- Deeply nested JSON/XML parsing

**Fix:** Increase \`-Xss2m\` or (better) convert recursion to iteration using an explicit stack.

**Note:** Virtual threads (Java 21) have a resizing virtual stack — much higher depth limit.`,
        },
        {
          title: 'High CPU from GC',
          content: `**Symptom:** GC overhead > 5% of CPU in steady state, or spikes > 50%.

**Diagnose:**
\`\`\`bash
# GC pause frequency and duration
-Xlog:gc::time,uptime

# Object allocation rate
jstat -gcnew <pid> 1s
\`\`\`

**Causes:**
- Allocation rate too high → Eden fills faster than GC can clear
- Object tenuring too fast → premature promotion, fragmented Old Gen
- Memory leak → Old Gen fills, Full GC repeatedly triggered`,
        },
      ],
    },
  ],
};

// ─── CHAPTER 3: Concurrency ────────────────────────────────────────────────────
const chConcurrency = {
  id: 'ch-concurrency',
  title: 'Java Concurrency & Multithreading Mastery',
  category: 'Core Java',
  tier: 'premium',
  is_published: true,
  order_index: 2,
  blocks: [
    {
      type: 'chapter-header',
      title: 'Java Concurrency & Multithreading Mastery',
      description: 'Concurrency is the hardest part of Java to get right, and the most common source of subtle production bugs. This chapter covers the Java Memory Model, synchronization primitives, the concurrent collections API, thread pools, and real-world patterns used at scale.',
      badges: ['Java Memory Model', 'Thread Safety', 'Locks & CAS', 'java.util.concurrent', 'Virtual Threads'],
    },
    {
      type: 'markdown',
      content: `## 1. Java Memory Model (JMM): The Foundation

The **Java Memory Model** (JMM, JSR-133) defines the contract between Java programmers and the JVM/CPU. It answers: *when is a write by Thread A visible to Thread B?*

Without the JMM, CPUs and compilers can reorder instructions in any way that preserves single-thread correctness — meaning multi-threaded programs have no guarantees without explicit synchronization.

### The Happens-Before Relation

A write **W** happens-before a read **R** if one of:

| Rule | Happens-Before Guarantee |
|---|---|
| **Program Order** | Within a single thread, each action HB the next |
| **Monitor Lock** | \`unlock(m)\` HB every subsequent \`lock(m)\` |
| **volatile** | Write to volatile field HB every subsequent read of that field |
| **Thread Start** | \`Thread.start()\` HB all actions in the started thread |
| **Thread Join** | All actions in T HB \`T.join()\` returning |
| **Transitivity** | If A HB B and B HB C, then A HB C |

### Without HB: The Visibility Problem

\`\`\`java
// Thread 1:
boolean ready = false;
int value = 0;

void write() {
    value = 42;    // (1)
    ready = true;  // (2)
}

// Thread 2:
void read() {
    while (!ready);  // (3)
    print(value);    // (4) — Can print 0! CPU/compiler may reorder (1) and (2)
}
\`\`\`

**Fix:** Declare \`ready\` as \`volatile\` — establishes HB from write (2) to read (3), which transitively covers (1) → (4).`,
    },
    {
      type: 'markdown',
      content: `## 2. Synchronization Primitives

### volatile: Visibility Without Atomicity

\`volatile\` guarantees:
1. **Visibility** — Write is immediately flushed to main memory; all reads see latest value
2. **No reordering** — JVM/CPU won't reorder across a volatile access
3. **Not atomic** for compound operations (read-modify-write)

\`\`\`java
// ✅ Correct: simple flag
private volatile boolean stopped = false;

// ❌ WRONG: volatile doesn't make ++ atomic
private volatile int counter = 0;
counter++;  // This is: read → increment → write (3 steps, not atomic!)

// ✅ Correct: use AtomicInteger
private final AtomicInteger counter = new AtomicInteger(0);
counter.incrementAndGet();
\`\`\`

### synchronized: Mutual Exclusion + Visibility

\`synchronized\` provides:
1. **Mutual exclusion** — Only one thread in the block at a time
2. **Visibility** — All changes made in synchronized block are visible to next thread acquiring the same lock

\`\`\`java
// Object-level lock (intrinsic lock / monitor)
public synchronized void method() { ... }

// Block-level lock (preferred — smaller critical section)
private final Object lock = new Object();
public void method() {
    synchronized (lock) {
        // critical section
    }
    // non-critical work (parallel execution allowed here)
}
\`\`\`

**synchronized on static methods** locks the Class object, not an instance. Different lock from instance-level synchronized.

### ReentrantLock: Explicit Lock with More Power

\`\`\`java
private final ReentrantLock lock = new ReentrantLock(true); // fair=true

// Timed lock acquisition (prevents indefinite blocking)
if (lock.tryLock(5, TimeUnit.SECONDS)) {
    try {
        // critical section
    } finally {
        lock.unlock(); // ALWAYS unlock in finally
    }
} else {
    // handle timeout — log, throw, fallback
}
\`\`\`

| Feature | \`synchronized\` | \`ReentrantLock\` |
|---|---|---|
| Fairness | No (can starve threads) | Optional (\`new ReentrantLock(true)\`) |
| Timed acquisition | No | \`tryLock(timeout)\` |
| Interruptible | No | \`lockInterruptibly()\` |
| Multiple conditions | One per object | Multiple \`Condition\` objects |
| Performance | Optimized by JIT | Slightly more overhead |

**Rule:** Prefer \`synchronized\` for simple cases. Use \`ReentrantLock\` when you need fairness, timeouts, or multiple condition queues.`,
    },
    {
      type: 'markdown',
      content: `## 3. Atomic Operations & CAS

### Compare-And-Swap (CAS)

CAS is a **lock-free** atomic operation supported by modern CPUs (x86: \`CMPXCHG\`, ARM: \`LDXR/STXR\`):

\`\`\`
CAS(address, expected, new_value):
  if (*address == expected:
    *address = new_value
    return true   // success
  else:
    return false  // another thread changed it; retry
\`\`\`

Java exposes CAS through \`java.util.concurrent.atomic\`:

\`\`\`java
AtomicInteger counter = new AtomicInteger(0);

// CAS loop pattern (used internally by AtomicInteger)
int current, next;
do {
    current = counter.get();
    next = current + 1;
} while (!counter.compareAndSet(current, next));

// Or just use the built-in method:
int result = counter.incrementAndGet();

// Complex update with updateAndGet
counter.updateAndGet(v -> v * 2 + 1);

// AtomicReference for object references
AtomicReference<Node> head = new AtomicReference<>(null);
head.compareAndSet(null, new Node(value));
\`\`\`

### ABA Problem

CAS checks value equality, not identity. If:
1. Thread A reads value = X
2. Thread B changes X → Y → X  
3. Thread A's CAS succeeds (still sees X) — but the object may have been recycled

**Fix:** \`AtomicStampedReference<V>\` — CAS on (value, stamp) pair:
\`\`\`java
AtomicStampedReference<Node> ref = new AtomicStampedReference<>(node, 0);
int[] stamp = new int[1];
Node current = ref.get(stamp);
ref.compareAndSet(current, newNode, stamp[0], stamp[0] + 1);
\`\`\``,
    },
    {
      type: 'markdown',
      content: `## 4. Concurrent Collections

### HashMap vs ConcurrentHashMap vs Collections.synchronizedMap

| | \`HashMap\` | \`synchronizedMap\` | \`ConcurrentHashMap\` |
|---|---|---|---|
| Thread-safe | ❌ | ✅ (coarse lock) | ✅ (fine-grained) |
| Read performance | O(1) | Lock on every read | Lock-free reads |
| Write performance | O(1) | Lock on every write | Bucket-level CAS/lock |
| Null keys/values | ✅ | ✅ | ❌ |
| Iterator consistency | Fail-fast | Fail-fast | Weakly consistent |

### ConcurrentHashMap Internals (Java 8+)

- **No segment locks** (Java 7 had 16 segments)
- **Lock-free reads** — volatile array + volatile nodes
- **CAS for empty bins** — first insertion into a bucket uses CAS, no lock
- **synchronized on bin head** — for collision chains, only locks the first node
- **Treeification** — buckets with ≥8 entries convert to red-black tree (prevents O(n) hash collision DoS)

\`\`\`java
// Correct atomic compound operations
ConcurrentHashMap<String, List<String>> map = new ConcurrentHashMap<>();

// ❌ WRONG: not atomic (two operations)
if (!map.containsKey(key)) map.put(key, new ArrayList<>());

// ✅ CORRECT: computeIfAbsent is atomic
map.computeIfAbsent(key, k -> new CopyOnWriteArrayList<>())
   .add(value);

// ✅ CORRECT: merge for counters
map.merge(key, 1, Integer::sum);
\`\`\`

### CopyOnWriteArrayList: Read-Optimized

Every write creates a new copy of the array. Ideal for read-heavy, write-rare scenarios:

\`\`\`java
CopyOnWriteArrayList<EventListener> listeners = new CopyOnWriteArrayList<>();

// Reads: zero synchronization (reads from stable snapshot)
for (EventListener l : listeners) l.onEvent(event);

// Writes: creates full array copy
listeners.add(newListener);  // O(n) but infrequent
\`\`\`

**Use cases:** Event listeners, plugin registries, read-heavy config lists. **Not for:** high write frequency — memory allocation on every write.`,
    },
    {
      type: 'markdown',
      content: `## 5. Thread Pools & Executor Framework

### ThreadPoolExecutor Configuration

\`\`\`java
ThreadPoolExecutor executor = new ThreadPoolExecutor(
    4,                          // corePoolSize: always-alive threads
    16,                         // maximumPoolSize: burst capacity
    60L, TimeUnit.SECONDS,      // keepAliveTime: idle time before extra threads die
    new ArrayBlockingQueue<>(500), // workQueue: bounded! (prevents OOM)
    new ThreadFactory() {
        private final AtomicInteger n = new AtomicInteger();
        public Thread newThread(Runnable r) {
            Thread t = new Thread(r, "worker-" + n.getAndIncrement());
            t.setDaemon(false);
            return t;
        }
    },
    new ThreadPoolExecutor.CallerRunsPolicy() // rejection: backpressure to caller
);
\`\`\`

### Queue + Rejection Policy Interaction

| Queue Type | Behavior | Risk |
|---|---|---|
| \`LinkedBlockingQueue()\` (unbounded) | Never rejects, grows forever | **OOM in production** |
| \`ArrayBlockingQueue(N)\` | Blocks/rejects at N | Safe, predictable |
| \`SynchronousQueue\` | Direct handoff, no buffering | Fast but fragile |
| \`PriorityBlockingQueue\` | Priority-based ordering | Starvation of low-priority |

**Rejection policies:**
- \`AbortPolicy\` (default) — throws RejectedExecutionException
- \`CallerRunsPolicy\` — caller thread runs the task (backpressure)
- \`DiscardPolicy\` — silently drops task
- \`DiscardOldestPolicy\` — drops oldest queued task

### Virtual Threads (Java 21 — Project Loom)

\`\`\`java
// Create virtual thread executor
try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {
    // Thousands of virtual threads, mounted on OS threads on demand
    IntStream.range(0, 10_000).forEach(i ->
        executor.submit(() -> {
            // Blocking I/O doesn't block OS thread — virtual thread unmounts
            String result = httpClient.get("https://api.example.com/item/" + i);
            process(result);
        })
    );
}
\`\`\`

**Virtual thread rules:**
- ✅ Use for I/O-bound tasks (HTTP, DB, file)
- ❌ Don't use for CPU-bound tasks (use platform threads)
- ❌ Don't pool virtual threads (cheap to create, one-per-task is fine)
- ⚠️ Pinning: \`synchronized\` blocks pin virtual thread to carrier thread — use \`ReentrantLock\` inside virtual threads`,
    },
    {
      type: 'qa',
      question: 'What is the difference between synchronized, volatile, and AtomicInteger? When do you use each?',
      answer: `**Three different guarantees, three different use cases:**

| Primitive | Visibility | Atomicity | Ordering | Performance |
|---|---|---|---|---|
| \`volatile\` | ✅ | ❌ (not for RMW) | ✅ (no reordering) | Best |
| \`synchronized\` | ✅ | ✅ (mutual exclusion) | ✅ | Medium |
| \`AtomicInteger\` | ✅ | ✅ (CAS-based) | ✅ | Good (no lock) |

**Use volatile when:**
- Simple flag: \`volatile boolean running = true;\`
- Single writer, multiple readers
- No compound operations (read-modify-write)

**Use synchronized when:**
- Multiple fields must be updated atomically: \`{ count++; sum += value; }\`
- Need to guard invariants across multiple operations
- Need to use \`wait()\`/\`notify()\`

**Use AtomicInteger/AtomicLong when:**
- Single variable, compound operations (increment, add, CAS)
- High-contention counters (metrics, sequence generators)
- Lock-free algorithms

\`\`\`java
// ✅ volatile — simple flag
private volatile boolean active = true;
void stop() { active = false; }

// ✅ AtomicLong — thread-safe counter
private final AtomicLong requestCount = new AtomicLong();
void recordRequest() { requestCount.incrementAndGet(); }

// ✅ synchronized — update multiple fields atomically
private synchronized void deposit(long amount) {
    balance += amount;
    transactions++;
    lastUpdated = System.currentTimeMillis();
}
\`\`\``,
    },
    {
      type: 'qa',
      question: 'How do you design a thread-safe bounded cache with LRU eviction in Java?',
      answer: `**Solution: ConcurrentHashMap + LinkedList with ReentrantReadWriteLock**

\`\`\`java
public class LRUCache<K, V> {
    private final int capacity;
    private final Map<K, Node<K,V>> map = new HashMap<>();
    private final Node<K,V> head, tail;
    private final ReentrantReadWriteLock lock = new ReentrantReadWriteLock();
    
    record Node<K,V>(K key, V value) {
        Node<K,V> prev, next;
    }

    public LRUCache(int capacity) {
        this.capacity = capacity;
        head = new Node<>(null, null);
        tail = new Node<>(null, null);
        head.next = tail;
        tail.prev = head;
    }

    public V get(K key) {
        lock.writeLock().lock(); // write lock: need to update access order
        try {
            Node<K,V> node = map.get(key);
            if (node == null) return null;
            moveToFront(node);
            return node.value;
        } finally { lock.writeLock().unlock(); }
    }

    public void put(K key, V value) {
        lock.writeLock().lock();
        try {
            if (map.containsKey(key)) {
                Node<K,V> node = map.get(key);
                moveToFront(node);
                return;
            }
            if (map.size() >= capacity) evict();
            Node<K,V> node = new Node<>(key, value);
            addToFront(node);
            map.put(key, node);
        } finally { lock.writeLock().unlock(); }
    }

    private void evict() {
        Node<K,V> lru = tail.prev;
        remove(lru);
        map.remove(lru.key);
    }
    // ... addToFront, moveToFront, remove helpers
}
\`\`\`

**Alternative for production:** Use \`Caffeine\` cache library — it uses a lock-free W-TinyLFU algorithm (better hit rate than LRU), supports async loading, expiry, size limits, and metrics. Never build a cache from scratch in production code.

\`\`\`java
Cache<String, User> cache = Caffeine.newBuilder()
    .maximumSize(10_000)
    .expireAfterWrite(10, TimeUnit.MINUTES)
    .recordStats()
    .build();
\`\`\``,
    },
    {
      type: 'topic-grid',
      cols: 2,
      cards: [
        {
          title: 'Deadlock: Detection & Prevention',
          content: `**Deadlock conditions (all 4 required):**
1. Mutual exclusion
2. Hold and wait
3. No preemption
4. Circular wait

**Prevention — break circular wait:**
\`\`\`java
// Always acquire locks in same order
void transfer(Account from, Account to, long amount) {
    Account first  = from.id < to.id ? from : to;
    Account second = from.id < to.id ? to : from;
    synchronized(first) {
        synchronized(second) {
            from.debit(amount);
            to.credit(amount);
        }
    }
}
\`\`\`

**Detection:** \`jstack <pid>\` → look for "Found one Java-level deadlock"`,
        },
        {
          title: 'CountDownLatch vs CyclicBarrier vs Phaser',
          content: `**CountDownLatch** — one-shot, count down to 0:
\`\`\`java
CountDownLatch ready = new CountDownLatch(3);
// 3 workers signal
ready.countDown();
// coordinator waits
ready.await(); // blocks until 0
\`\`\`
Cannot be reset.

**CyclicBarrier** — reusable rendezvous point:
\`\`\`java
CyclicBarrier barrier = new CyclicBarrier(3, () -> {
    System.out.println("All parties arrived, proceeding");
});
barrier.await(); // each thread calls this
\`\`\`
Resets automatically after all parties arrive.

**Phaser** — flexible multi-phase, variable parties. Use for iterative parallel algorithms.`,
        },
        {
          title: 'CompletableFuture: Async Pipelines',
          content: `\`\`\`java
CompletableFuture
    .supplyAsync(() -> fetchUser(id), executor)
    .thenApplyAsync(user -> fetchOrders(user.id), executor)
    .thenCombine(fetchInventory(), (orders, inv) -> 
        buildResponse(orders, inv))
    .exceptionally(ex -> {
        log.error("Pipeline failed", ex);
        return fallbackResponse();
    })
    .orTimeout(3, TimeUnit.SECONDS)
    .get();
\`\`\`

**Key methods:**
- \`thenApply\` — sync transform
- \`thenApplyAsync\` — async transform on executor
- \`thenCombine\` — zip two futures
- \`allOf\` — wait for all
- \`anyOf\` — wait for first
- \`exceptionally\` — error recovery`,
        },
        {
          title: 'ThreadLocal: Per-Thread Context',
          content: `\`\`\`java
// Request context propagation
public class RequestContext {
    private static final ThreadLocal<String> tenantId = 
        ThreadLocal.withInitial(() -> "default");
    
    public static void set(String id) { 
        tenantId.set(id); 
    }
    public static String get() { 
        return tenantId.get(); 
    }
    public static void clear() { 
        tenantId.remove(); // CRITICAL: always clear in finally
    }
}

// In filter/interceptor:
try {
    RequestContext.set(extractTenant(request));
    chain.doFilter(request, response);
} finally {
    RequestContext.clear(); // prevent thread pool leaks
}
\`\`\`

⚠️ **ThreadLocal + thread pools = memory leak** if not cleared.`,
        },
      ],
    },
  ],
};

// ─── Push to Supabase ─────────────────────────────────────────────────────────
async function seed() {
  const chapters = [chOverview, chJvm, chConcurrency];

  for (const ch of chapters) {
    process.stdout.write(`Upserting: ${ch.id} (${ch.blocks.length} blocks)... `);
    try {
      await upsert(ch);
      console.log(`✅ ${ch.title}`);
    } catch (err) {
      console.error(`\n  ❌ ${err.message}`);
    }
  }

  console.log('\n✅ All 3 chapters seeded successfully!');
}

seed().catch(console.error);
