/**
 * seed-jvm-full.js — Full depth JVM chapter with all SVGs and complete content.
 * Reads SVGs from the original local file, then upserts to Supabase.
 * Run: node seed-jvm-full.js
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
dotenv.config();

const __dir = path.dirname(fileURLToPath(import.meta.url));

const URL_ = process.env.VITE_SUPABASE_URL;
const KEY  = process.env.VITE_SUPABASE_ANON_KEY;
const HDRS = {
  'Content-Type': 'application/json',
  'apikey': KEY,
  'Authorization': `Bearer ${KEY}`,
  'Prefer': 'resolution=merge-duplicates',
};

async function upsert(chapter) {
  const res = await fetch(`${URL_}/rest/v1/chapters`, {
    method: 'POST', headers: HDRS, body: JSON.stringify(chapter),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${await res.text()}`);
}

// ── Extract SVGs from the existing local JSON ────────────────────────────────
const rawFile = JSON.parse(fs.readFileSync(path.join(__dir, 'public/chapters/ch-jvm.json'), 'utf-8'));
const svgs = rawFile.blocks.filter(b => b.type === 'diagram').map(b => b.svg);
// svgs[0] = JVM Architecture full, svgs[1] = Memory Layout, svgs[2] = GC collection flow, svgs[3] = G1GC regions

const chapter = {
  id: 'ch-jvm',
  title: 'JVM Architecture & Java Internals',
  category: 'Core Java',
  tier: 'free',
  is_published: true,
  order_index: 1,
  blocks: [

    // ── HEADER ────────────────────────────────────────────────────────────────
    {
      type: 'chapter-header',
      title: 'JVM Architecture & Java Internals',
      description: 'The Java Virtual Machine is the runtime that every Java service runs on. This chapter covers every JVM subsystem — ClassLoaders, memory regions, GC algorithms, JIT compilation, bytecode, safepoints, and diagnostics — with the depth required to debug production incidents and ace FAANG system design interviews.',
      badges: ['ClassLoader', 'Heap & GC', 'JIT & Bytecode', 'Safepoints', 'Production Tuning', 'ZGC & G1'],
    },

    // ── SECTION 1: ARCHITECTURE OVERVIEW ─────────────────────────────────────
    {
      type: 'markdown',
      content: `## 1. JVM Architecture: Complete Overview

The **Java Virtual Machine** (JVM) is defined by the [JVM Specification](https://docs.oracle.com/javase/specs/jvms/se21/html/index.html) — a language and OS-independent contract. The spec says *what* the JVM must do; vendors choose *how* to implement it.

| Implementation | Vendor | Key Differentiator |
|---|---|---|
| **HotSpot** | Oracle / OpenJDK | Default; best JIT (C2), most tested |
| **GraalVM** | Oracle | Polyglot, Ahead-of-Time compilation, native images |
| **Eclipse OpenJ9** | IBM/Eclipse | Best startup time, lower footprint, JITServer |
| **Azul Zing / Zulu** | Azul | Pauseless GC (C4), commercial SLA |

### From Source Code to Execution

\`\`\`
.java source file
    │
    ▼  javac compiler
.class file (platform-neutral bytecode)
    │
    ▼  JVM ClassLoader
Loaded into Method Area / Metaspace (verified, prepared, resolved)
    │
    ▼  Execution Engine
Interpreter → C1 JIT → C2 JIT (hot path machine code)
    │
    ▼  GC manages heap throughout
\`\`\`

The five core JVM subsystems — each explained in detail below:`,
    },

    // SVG 1: JVM Architecture
    { type: 'diagram', title: 'JVM Architecture — HotSpot Implementation', svg: svgs[0] },

    // 4 cards: subsystems summary
    {
      type: 'topic-grid',
      cols: 2,
      cards: [
        {
          title: '① ClassLoader Subsystem',
          content: `Loads \`.class\` files into memory in three phases:

1. **Loading** — reads binary bytecode from disk/network/jar
2. **Linking** — Verify (bytecode valid?) → Prepare (allocate static fields) → Resolve (symbolic refs → direct refs)
3. **Initialization** — execute \`<clinit>\` static initializer blocks

**Delegation Model:** Child always asks parent first. Prevents user code from shadowing core JDK classes. Violation → ClassCastException even with same class name.`,
        },
        {
          title: '② Runtime Data Areas',
          content: `Six distinct memory regions:

- **Heap** — all objects, GC managed
- **Metaspace** — class metadata, native memory (Java 8+)
- **JVM Stack** — per thread, stack frames
- **PC Register** — current instruction pointer per thread
- **Native Method Stack** — for JNI native calls
- **Code Cache** — JIT-compiled native machine code

Only **Heap** and **Metaspace** are shared across threads. All others are per-thread.`,
        },
        {
          title: '③ Execution Engine',
          content: `Three-tier execution:

1. **Interpreter** — byte-by-byte execution, zero startup latency but 10–100x slower than native code
2. **C1 JIT Compiler** — fast compile with basic optimizations + instrumentation for profiling
3. **C2 JIT Compiler** — heavy optimizing compiler: inlining, escape analysis, loop unrolling, SIMD vectorization

**GC Safepoints** are woven into JIT-compiled code to allow stop-the-world operations.`,
        },
        {
          title: '④ Native Interface (JNI / FFM)',
          content: `**JNI (Java Native Interface)** — the original bridge for calling C/C++ code from Java.

**Risks:**
- Crashes in native code kill the entire JVM process
- Memory allocated in native code is GC-invisible
- JNI calls prevent JIT inlining across the boundary

**Java 22+ — Foreign Function & Memory (FFM) API:**
- Safe, efficient native interop without JNI boilerplate
- Direct off-heap memory access with lifecycle control
- Replaces JNI for most new use cases`,
        },
      ],
    },

    // ── SECTION 2: CLASSLOADER DEEP DIVE ─────────────────────────────────────
    {
      type: 'markdown',
      content: `## 2. ClassLoader Subsystem — Deep Dive

### ClassLoader Hierarchy

\`\`\`
Bootstrap ClassLoader           (native C++, loads java.*, javax.*, sun.*)
    └── Platform ClassLoader    (Java 9+: java.se.* modules; pre-9: Extension CL)
            └── Application ClassLoader   (your -classpath / -cp entries)
                    └── Custom ClassLoaders
                            ├── Tomcat WebappClassLoader  (per web app isolation)
                            ├── OSGi bundle ClassLoader   (plugin systems)
                            └── Spring Boot LaunchedClassLoader
\`\`\`

### Three Phases of Class Loading

**Phase 1 — Loading:**
- ClassLoader reads the \`.class\` binary
- JVM creates a \`java.lang.Class\` object in the **heap** representing the class
- The bytecode (methods, constant pool) goes into **Metaspace**

**Phase 2 — Linking:**
\`\`\`
Verification:  Bytecode is syntactically correct. JVM spec compliant.
               Checked: magic number (0xCAFEBABE), valid opcodes, type safety.
               Can be skipped with -Xverify:none (dangerous, don't use in prod).

Preparation:   Static fields allocated in Metaspace and set to default values
               (0, false, null). NOT your declared initial values yet.

Resolution:    Symbolic references (class names, method signatures as strings)
               replaced with direct memory pointers (method table entries).
               This may trigger loading other classes.
\`\`\`

**Phase 3 — Initialization:**
- JVM executes the \`<clinit>\` method (static initializer)
- This is where \`static int x = 42;\` actually gets set to 42
- Guaranteed thread-safe by JVM spec (single thread runs \`<clinit>\`)
- **Class initialization is lazy** — only happens at first active use

### Class Uniqueness = (ClassLoader, Binary Name)

Two classes loaded by different ClassLoaders are **completely different types** even if the binary name and bytecode are identical. This is the source of:

\`\`\`java
// Servlet loaded by WebappCL, cast target loaded by AppCL
// → ClassCastException at runtime, same class name!
MyInterface obj = (MyInterface) servletContext.getAttribute("myObj"); // BOOM
\`\`\`

**Fix:** Ensure shared interfaces are loaded by a common parent ClassLoader.

### Class Unloading

A class can only be garbage collected when:
1. No instances of the class exist in heap
2. The \`Class\` object is unreachable
3. **The ClassLoader itself is unreachable**

This is why Metaspace leaks are almost always ClassLoader leaks — one retained reference to a ClassLoader keeps all its classes alive forever.

\`\`\`bash
# Diagnose ClassLoader leaks
jcmd <pid> VM.classloaders
jmap -clstats <pid>

# Watch Metaspace growth
jstat -gcmetacapacity <pid> 5s
\`\`\``,
    },

    // ── SECTION 3: MEMORY ─────────────────────────────────────────────────────
    {
      type: 'markdown',
      content: `## 3. Runtime Data Areas — Every Memory Region

The JVM's memory is *not* a single contiguous block. It is composed of distinct regions with different allocation strategies, GC behaviors, and sizing parameters.`,
    },

    // SVG 2: Memory Layout
    { type: 'diagram', title: 'JVM Memory Layout — Runtime View', svg: svgs[1] },

    {
      type: 'markdown',
      content: `### 3.1 Heap — Young Generation

The heap is divided by the **generational hypothesis**: *most objects die young*.

\`\`\`
Heap (-Xms / -Xmx)
├── Young Generation (-Xmn or -XX:NewRatio)
│   ├── Eden Space    ~80%   ← all new allocations land here
│   ├── Survivor S0   ~10%   ← "From" space
│   └── Survivor S1   ~10%   ← "To" space (always empty after GC)
└── Old Generation (Tenured)
    └── Objects promoted after MaxTenuringThreshold minor GCs
\`\`\`

**Thread Local Allocation Buffers (TLABs):**
Each thread owns a private slice of Eden. Object allocation is a **lock-free pointer bump** — O(1) with no synchronization overhead. This makes Java allocation faster than C++ \`new\` in many multithreaded scenarios.

\`\`\`
TLAB layout for Thread T:
[start...........................current...........end]
  ↑                                  ↑                ↑
  alloc base                    next alloc         TLAB limit
  
new Object() → current += sizeof(Object)  // no lock!
\`\`\`

TLAB overflow triggers either a fresh TLAB from Eden or a Minor GC.

**Minor GC — Copy Collection:**
1. Pause all application threads (STW)
2. Trace live roots (thread stacks, static refs, JNI refs)
3. Copy live Eden + S0 objects to S1
4. Dead Eden + S0 objects are simply abandoned (no sweep needed!)
5. Increment survivor age counters
6. Objects with age ≥ \`MaxTenuringThreshold\` (default 15) → promoted to Old Gen
7. Flip S0/S1 roles
8. Resume threads

Typical pause: **1–20ms**. Fast because only live objects are touched.

### 3.2 Heap — Old Generation (Tenured)

Long-lived objects accumulate here. Old Gen collection is **much more expensive** because:
- Must trace the entire live object graph (no generational shortcut)
- Involves compaction (moving objects) to avoid fragmentation
- Concurrent collectors (G1, ZGC) do most work concurrently to reduce pause

**Promotion Failure** (critical failure mode):
Old Gen cannot accommodate objects being promoted from Young Gen → triggers Full GC.
This is almost always caused by:
- Old Gen too small relative to live data set
- Survivor spaces too small → premature promotion
- Memory leak causing Old Gen to fill progressively

### 3.3 Metaspace (Java 8+ — replaces PermGen)

| Aspect | PermGen (≤ Java 7) | Metaspace (Java 8+) |
|---|---|---|
| Location | Fixed heap region | Native memory (off-heap) |
| Default limit | Fixed (often 64–256MB) | Unlimited (up to OS limit) |
| OOM message | \`PermGen space\` | \`Metaspace\` |
| GC behavior | Collected with Full GC | Collected when ClassLoader GC'd |

**Contents of Metaspace:**
- Class metadata (field names, types, access flags)
- Method bytecode
- Constant pool
- Annotation data
- Type generics information
- Interned String table (Java 7+: moved to heap)

**Production rule:** Always set \`-XX:MaxMetaspaceSize=256m\`. Without a limit, Metaspace will grow until the OS kills the process — and there will be no heap dump, making diagnosis very difficult.

### 3.4 Code Cache

Stores JIT-compiled native machine code. Segmented into **three regions** since Java 9:

| Segment | Contents | Size |
|---|---|---|
| Non-method | JVM stubs, adapters, interpreter | Fixed ~4MB |
| Profiled | C1-compiled instrumented code | ~33% of cache |
| Non-profiled | C2-compiled optimized code | ~66% of cache |

**Code Cache Overflow — Silent Performance Killer:**
When the Code Cache fills, JIT is disabled. JVM logs:
\`\`\`
Java HotSpot(TM) 64-Bit Server VM warning: CodeCache is full. Compiler has been disabled.
\`\`\`
The JVM falls back to interpreted execution — **10–100x slower**, with no obvious error to the application. This is one of the hardest production issues to diagnose without GC/JVM monitoring.

\`\`\`bash
# Prevention
-XX:ReservedCodeCacheSize=512m   # Increase from default 240m
-XX:+UseCodeCacheFlushing        # Evict cold compiled code when full

# Monitor via JMX
java.lang:type=MemoryPool,name=CodeHeap 'non-profiled nmethods'
\`\`\`

### 3.5 JVM Stack & Stack Frames

Each Java thread has one **JVM Stack**, holding a stack of **frames**:

\`\`\`
Thread Stack  (-Xss, default 512k–1MB):
│
├─ Frame for main()
│   ├─ Local Variable Array: [this, args, i, ...]
│   ├─ Operand Stack: computation scratchpad
│   └─ Reference to Constant Pool of current class
│
├─ Frame for parseRequest()
│   ├─ Local Variable Array: [request, headers, body]
│   └─ Operand Stack: ...
│
└─ Frame for readLine()      ← current frame (top)
\`\`\`

**StackOverflowError** — frame depth exceeds \`-Xss\`. Common causes:
- Unbounded recursion (missing base case)
- Deeply nested XML/JSON parsing (use SAX/streaming parsers)
- Mutual recursion between beans (Spring circular proxy chains)

Virtual Threads (Java 21) use a **resizable virtual stack** — they can handle much deeper recursion without hitting -Xss.

### 3.6 Memory Sizing Reference

\`\`\`bash
# ── HEAP ──────────────────────────────────────────────────
-Xms4g -Xmx4g          # ALWAYS set equal in production (no resize pauses)
-XX:NewRatio=2          # Old:Young = 2:1 → Young gets 1/3 of heap
-XX:NewSize=1g          # Explicit Young Gen size
-XX:SurvivorRatio=8     # Eden:Survivor = 8:1 each (Eden=80%, S0=10%, S1=10%)
-XX:MaxTenuringThreshold=15  # Survivor age before promotion (default 15)

# ── METASPACE ─────────────────────────────────────────────
-XX:MetaspaceSize=128m       # Trigger first GC at 128MB (not a hard limit)
-XX:MaxMetaspaceSize=256m    # Hard cap — fail fast instead of OOM process

# ── CODE CACHE ────────────────────────────────────────────
-XX:ReservedCodeCacheSize=512m
-XX:InitialCodeCacheSize=64m

# ── OFF-HEAP ──────────────────────────────────────────────
-XX:MaxDirectMemorySize=512m  # Limit ByteBuffer.allocateDirect / Netty
-Xss256k                      # Thread stack (reduce if many threads)

# ── CONTAINER AWARENESS (Java 11+) ────────────────────────
-XX:+UseContainerSupport         # Respect cgroup memory/cpu limits
-XX:MaxRAMPercentage=75.0        # Use 75% of container RAM for heap
-XX:ActiveProcessorCount=4       # Override detected CPU count
\`\`\``,
    },

    // ── SECTION 4: GC ALGORITHMS ──────────────────────────────────────────────
    {
      type: 'markdown',
      content: `## 4. Garbage Collection — All Five Algorithms

The GC algorithm determines **how** dead heap objects are reclaimed. Wrong choice = latency spikes or throughput collapse.

### GC Algorithm Comparison Table

| Collector | STW Pause | Throughput | Heap Range | CPU Overhead | Introduced | Best For |
|---|---|---|---|---|---|---|
| **Serial GC** | Full STW, long | Max | < 100MB | Minimal | Java 1.0 | CLI tools, tiny services |
| **Parallel GC** | Full STW, multi-threaded | Very high | < 4GB | Low | Java 1.4 | Batch jobs, throughput-first |
| **CMS** | Short (mark+remark only) | High | 4–32GB | 25% | Java 1.4 | Legacy (removed Java 15) |
| **G1 GC** | Short, predictable | High | 4GB–64GB | 15% | Java 7, default 9 | General production |
| **ZGC** | < 1ms at any heap size | Medium-high | 8MB–16TB | 15% | Java 11, GA Java 15 | Ultra-low latency |
| **Shenandoah** | < 10ms | Medium | 100MB–1TB | 15% | Java 12 | Red Hat / latency-sensitive |`,
    },

    // SVG 3: GC Collection Flow
    { type: 'diagram', title: 'Generational GC Collection Flow', svg: svgs[2] },

    {
      type: 'markdown',
      content: `### 4.1 Serial & Parallel GC

**Serial GC** (\`-XX:+UseSerialGC\`)
- Single-threaded collector for both Young and Old Gen
- Young: copy collection (Eden → Survivor)
- Old: mark-compact (traces live objects, then slides them together)
- Pause: hundreds of ms to seconds on modern heap sizes
- Use only for embedded / micro-service with tiny heap (< 256MB)

**Parallel GC** (\`-XX:+UseParallelGC\`, also called Throughput Collector)
- Multi-threaded version of Serial — uses N GC threads (default: CPU count)
- Same algorithm (copy + mark-compact), just parallelized
- Young Gen: parallel copy. Old Gen: parallel mark-compact
- Pause: 50–500ms, but maximizes throughput between pauses
- Ideal for: nightly batch jobs, stream processing, any service without latency SLA

\`\`\`bash
-XX:+UseParallelGC
-XX:ParallelGCThreads=8     # Tune GC threads (default=CPU count)
-XX:GCTimeRatio=99          # Target: 1% GC time, 99% app time
-XX:MaxGCPauseMillis=500    # Soft pause target (advisory, not hard)
\`\`\`

### 4.2 G1 GC (Default since Java 9)

**Core Innovation:** Replaces fixed Young/Old regions with a **uniform grid of equal-sized regions** (1–32MB each, ~2048 regions total). Regions are dynamically assigned roles.

**"Garbage First" Naming:** At each collection, G1 selects the **Collection Set (CSet)** — the regions with the highest ratio of garbage-to-cost. It maximizes bytes reclaimed per millisecond of pause.

\`\`\`
G1 Heap Layout:
┌─────┬─────┬─────┬─────┬─────┬─────┬─────┬─────┐
│  E  │  E  │  O  │  S  │  F  │  O  │  F  │ H   │  Row 1
├─────┼─────┼─────┼─────┼─────┼─────┼─────┼─────┤
│  F  │  O  │  E  │  F  │  O  │  E  │  O  │ H'  │  Row 2
└─────┴─────┴─────┴─────┴─────┴─────┴─────┴─────┘
  E=Eden  O=Old  S=Survivor  F=Free  H=Humongous (>50% region size)
\`\`\`

**G1 Collection Phases:**

| Phase | STW? | What Happens |
|---|---|---|
| **Young-Only GC** | Yes (short) | Eden+Survivor evacuated. Live objects copied to new Survivor/Old regions. |
| **Concurrent Root Scan** | No | GC threads scan roots concurrently with app threads |
| **Concurrent Mark** | No | Tri-color marking: marks live objects across Old regions |
| **Remark** | Yes (short) | Final snapshot — processes remaining SATB buffers |
| **Cleanup** | Yes (very short) | Accounting: identifies empty regions, sorts by garbage density |
| **Mixed GC** | Yes (short) | Young GC + selected Old regions with most garbage |
| **Full GC** (emergency) | Yes (long) | Single-threaded serial fallback. Avoid at all costs. |

**Remembered Sets (RSet):** Every region has an RSet tracking incoming references from other regions. This allows G1 to collect a region without scanning the entire heap.

**Humongous Objects:** Objects > 50% of region size are allocated directly in Old Gen (contiguous regions). They skip Young Gen entirely. Excessive humongous allocations (large byte arrays, large collections) stress G1 because they trigger concurrent marking cycles.

**Key G1 Flags:**
\`\`\`bash
-XX:+UseG1GC
-XX:MaxGCPauseMillis=200         # Pause target (soft advisory, not hard limit)
-XX:G1HeapRegionSize=16m         # Force region size (auto-calculated by default)
-XX:G1ReservePercent=10          # Reserve % as free space for evacuation failures
-XX:InitiatingHeapOccupancyPercent=45  # Start concurrent marking when heap 45% full
-XX:G1NewSizePercent=5           # Min Young Gen size (% of heap)
-XX:G1MaxNewSizePercent=60       # Max Young Gen size (% of heap)
-XX:G1MixedGCCountTarget=8       # Number of mixed GCs to spread Old Gen cleanup
-XX:G1HeapWastePercent=5         # Stop mixed GC when < 5% waste in CSet candidates
\`\`\``,
    },

    // SVG 4: G1 Region Layout
    { type: 'diagram', title: 'G1GC Heap Region Layout', svg: svgs[3] },

    {
      type: 'markdown',
      content: `### 4.3 ZGC — Sub-Millisecond Pauses (Java 15+ GA)

ZGC achieves < 1ms STW pauses **regardless of heap size** (tested up to 16TB). Key techniques:

**Colored Pointers (64-bit only):**
ZGC encodes GC metadata directly into object reference pointers using unused bits:
\`\`\`
64-bit pointer layout:
Bits 63–42: Always 0
Bit  41:    Finalizable bit
Bit  40:    Remapped bit
Bit  39:    Marked1 bit
Bit  38:    Marked0 bit
Bits 0–37:  Actual object address (38 bits = up to 256TB address space)
\`\`\`

**Load Barriers:**
Every object reference read from heap passes through a **load barrier** — JIT-inlined code that checks colored pointer bits and performs any needed fixup (remapping, barrier logic) transparently to application code.

**Concurrent Relocation:**
ZGC can relocate (move) objects **while application threads are running**, using the load barrier to forward old references to new locations. This eliminates the STW compaction phase that other collectors require.

\`\`\`bash
-XX:+UseZGC
-XX:ZCollectionInterval=0    # GC continuously (low pause, more frequent)
-XX:ZAllocationSpikeTolerance=2.0  # Extra capacity for allocation spikes
-Xlog:gc:file=/var/log/gc.log

# Java 21+: ZGC is generational (much better throughput)
-XX:+UseZGC -XX:+ZGenerational
\`\`\`

### 4.4 Shenandoah GC (Java 12+)

Red Hat's concurrent GC. Key differences from ZGC:

**Brooks Pointers (Forwarding Pointers):**
Every object has an extra header word — a forwarding pointer. When an object is relocated, the old copy's forwarding pointer is updated to the new address. Reads go through the forwarding pointer (one extra indirection).

**Concurrent Evacuation:**
Like ZGC, Shenandoah can evacuate regions while the application runs. Pauses are typically 1–10ms.

\`\`\`bash
-XX:+UseShenandoahGC
-XX:ShenandoahGCMode=iu        # Incremental Update (default)
-XX:ShenandoahGCHeuristics=adaptive  # Adaptive triggering
\`\`\`

### 4.5 GC Selection Decision Tree

\`\`\`
Are you in a container? 
  → Set -XX:+UseContainerSupport -XX:MaxRAMPercentage=75

Heap < 256MB?
  → Serial GC (-XX:+UseSerialGC)

Batch job / no latency SLA?
  → Parallel GC (-XX:+UseParallelGC)

General web service / microservice (Java 9+)?
  → G1 GC (-XX:+UseG1GC, default since Java 9)

Latency SLA < 10ms, Java 15+?
  → ZGC (-XX:+UseZGC -XX:+ZGenerational for Java 21)

Latency SLA < 10ms, Red Hat / OpenJDK platform?
  → Shenandoah (-XX:+UseShenandoahGC)
\`\`\``,
    },

    // ── SECTION 5: JIT COMPILATION ────────────────────────────────────────────
    {
      type: 'markdown',
      content: `## 5. JIT Compilation — How HotSpot Makes Java Fast

### 5.1 Tiered Compilation

HotSpot uses **five compilation tiers** (enabled by \`-XX:+TieredCompilation\`, on by default):

| Tier | Mode | Profiling | When Used |
|---|---|---|---|
| **0** | Interpreter | Full profiling (slow) | All code starts here |
| **1** | C1 (trivial) | None | Simple methods, called once |
| **2** | C1 (limited) | Invocation/backedge counts | Medium invocation frequency |
| **3** | C1 (full) | Full: type profiles, branch frequencies | Hot methods being profiled |
| **4** | C2 | None (profiling complete) | Hot methods: full optimization |

**Typical lifecycle:**
\`\`\`
Method invoked → Tier 0 (interpret)
  → ~100 invocations → Tier 3 (C1 with profiling)
  → ~10,000 invocations → Tier 4 (C2: deoptimize C1, recompile fully optimized)
\`\`\`

**OSR (On-Stack Replacement):** Hotspot can even replace an interpreting method with compiled code *while it is running* (e.g., inside a hot loop). No function call boundary needed.

### 5.2 Critical JIT Optimizations

**Method Inlining — The King of Optimizations:**
\`\`\`java
// Before inlining
int result = square(x);

// After inlining (compiler eliminates the call)
int result = x * x;
\`\`\`
Inlining enables all other optimizations by giving C2 more context. Controlled by:
\`\`\`bash
-XX:MaxInlineSize=35         # Max bytecode size to inline unconditionally
-XX:FreqInlineSize=325       # Max bytecode size to inline if frequently called
-XX:MaxInlineLevel=9         # Max depth of inline chain
\`\`\`

**Escape Analysis:**
If C2 proves an object cannot "escape" the current method (no reference stored to heap/fields), it can:
1. **Stack allocate** the object → zero GC pressure
2. **Scalar replace** the object → decompose into primitive fields
3. **Lock elision** → remove synchronization on thread-local objects

\`\`\`java
// This Point object may be stack-allocated — no GC pressure:
public double distance(int x1, int y1, int x2, int y2) {
    Point p = new Point(x2-x1, y2-y1);  // ← C2 may eliminate this allocation
    return Math.sqrt(p.x*p.x + p.y*p.y);
}
\`\`\`

**Loop Optimizations:**
- **Loop unrolling:** Execute N iterations per loop control check
- **Loop vectorization (SIMD):** Combine 4 int ops into one 128-bit SIMD op
- **Loop invariant hoisting:** Move constant computations out of the loop

**Intrinsics:**
JVM replaces certain Java method calls with optimized CPU-native instructions:
- \`String.equals()\` → optimized byte comparison
- \`System.arraycopy()\` → REP MOVS CPU instruction
- \`Math.sqrt()\` → single FSQRT CPU instruction
- \`Arrays.fill()\` → SIMD fill
- \`CRC32.update()\` → CRC32 CPU instruction (Intel SSE4.2)

**Speculative Optimizations & Deoptimization:**
C2 makes **speculative assumptions** (e.g., "this interface has only one implementation"). When assumptions are violated (second implementation loaded), the JVM **deoptimizes** the compiled frame back to interpreter and recompiles.

\`\`\`bash
# Watch deoptimizations (expensive — each deopt = re-interpret + recompile)
-XX:+PrintDeoptimizationMessages   # Java 11+ 
-Xlog:jit+deopt=debug
\`\`\`

### 5.3 Bytecode Basics

\`\`\`java
public int add(int a, int b) {
    return a + b;
}
\`\`\`

Compiles to:
\`\`\`
0: iload_1    // load int from local var slot 1 (a) onto operand stack
1: iload_2    // load int from local var slot 2 (b) onto operand stack
2: iadd       // pop two ints, push sum
3: ireturn    // return int on top of stack
\`\`\`

**Bytecode instruction prefixes:**
- \`i\` = int, \`l\` = long, \`f\` = float, \`d\` = double, \`a\` = reference
- \`iload\`, \`istore\`, \`iadd\`, \`imul\`, \`ireturn\`
- \`invokevirtual\` (instance methods, polymorphic), \`invokestatic\`, \`invokeinterface\`, \`invokespecial\` (constructors, super calls), \`invokedynamic\` (lambdas, method handles)

**Why invokedynamic matters:**
Java lambdas and \`Stream\` are implemented via \`invokedynamic\`. The first invocation calls a **Bootstrap Method** that generates the implementation class at runtime (using LambdaMetafactory). Subsequent calls go through an inline cache — as fast as a direct call.`,
    },

    // ── SECTION 6: SAFEPOINTS ─────────────────────────────────────────────────
    {
      type: 'markdown',
      content: `## 6. Safepoints — The Unsung Cause of Latency Spikes

A **safepoint** is a program state where the JVM can safely inspect or modify the execution state of all threads. GC stop-the-world is one use case, but not the only one.

### What Requires a Safepoint

| Operation | Why STW Needed |
|---|---|
| GC stop-the-world phase | Safe to move objects without breaking references |
| Deoptimization | Replace compiled frame with interpreted frame |
| Code cache flush | Remove compiled code |
| Biased lock revocation | Transfer lock ownership |
| Thread dump (\`jstack\`) | Consistent snapshot of all stacks |
| JIT compile finalization | Install new compiled code |
| \`System.gc()\` | Trigger explicit GC |

### How Safepoints Work

JIT-compiled code has **safepoint polling polls** inserted at:
- Method returns
- Backward branches (loop iteration boundaries)

At each poll, the thread checks a page flag in memory. When the JVM wants a safepoint, it marks that memory page non-readable. All threads will trip the safepoint check and suspend.

**TTSP — Time To Safepoint:** The time between "safepoint requested" and "all threads paused". This is part of your GC pause but often invisible in GC logs!

\`\`\`bash
# Enable safepoint logging
-Xlog:safepoint=info:file=/logs/safepoint.log

# Sample output:
# Safepoint "G1CollectForAllocation": time 12ms, sync 3ms, cleanup 0ms
# "sync" = TTSP = time spent waiting for threads to reach safepoint
\`\`\`

**Safepoint bias in JIT:** Loops with very long iterations have safepoint polls only at the back-edge. A tight loop running for 10 seconds will delay GC for 10 seconds!

\`\`\`java
// This loop delays safepoint for its entire duration
for (int i = 0; i < Integer.MAX_VALUE; i++) {
    // No method calls, no backward branch safepoint poll? 
    // C2 may optimize out safepoint polls in counted loops!
}
\`\`\`
Fix with \`-XX:+UseCountedLoopSafepoints\` (Java 12+).`,
    },

    // ── SECTION 7: DIAGNOSTICS ────────────────────────────────────────────────
    {
      type: 'markdown',
      content: `## 7. Diagnostics & Monitoring — Production Toolkit

### JVM Diagnostic Commands

\`\`\`bash
# ── HEAP ANALYSIS ──────────────────────────────────────────────────────────
# Heap histogram (live objects by class, no heap dump needed)
jcmd <pid> GC.heap_info
jmap -histo:live <pid>

# Full heap dump (analyze with Eclipse MAT or VisualVM)
jcmd <pid> GC.heap_dump /tmp/heap.hprof
jmap -dump:format=b,file=/tmp/heap.hprof <pid>

# Enable auto-dump on OOM (always set in production)
-XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/tmp/

# ── GC DIAGNOSTICS ─────────────────────────────────────────────────────────
# Unified GC logging (Java 9+)
-Xlog:gc*:file=/logs/gc.log:time,uptime,level,tags:filecount=10,filesize=50m

# Live GC stats (every 1 second)
jstat -gcutil <pid> 1s

# Output: S0   S1   E    O    M   CCS  YGC  YGCT  FGC  FGCT  GCT
#        0.00 75.2 40.1 28.3 89.4 82.1  47   2.3    0    0.0  2.3

# ── THREAD ANALYSIS ────────────────────────────────────────────────────────
# Thread dump (detect deadlocks, stuck threads)
jcmd <pid> Thread.print
jstack <pid>

# ── NATIVE MEMORY ──────────────────────────────────────────────────────────
jcmd <pid> VM.native_memory summary
jcmd <pid> VM.metaspace

# ── JIT COMPILATION ────────────────────────────────────────────────────────
jcmd <pid> Compiler.queue   # compilation queue
jcmd <pid> CodeCache.heap_info

# ── FLAGS ──────────────────────────────────────────────────────────────────
jcmd <pid> VM.flags          # all non-default flags
jcmd <pid> VM.system_properties
\`\`\`

### Reading GC Logs: Key Patterns

\`\`\`
[2.134s][info][gc] GC(12) Pause Young (Normal) (G1 Evacuation Pause) 512M->245M(1024M) 8.234ms
         ▲            ▲       ▲                  ▲                      ▲              ▲
      timestamp     GC#    pause type          reason              before→after      duration

[5.891s][info][gc] GC(23) Pause Full (Ergonomics) 950M->920M(1024M) 1234.567ms
                                 ^^^^ FULL GC = alert! Investigate immediately.
\`\`\`

**Red flags in GC logs:**
| Pattern | Meaning | Action |
|---|---|---|
| Full GC | Emergency collection | Find and fix root cause |
| Pause > 500ms | Pause target exceeded | Tune -XX:MaxGCPauseMillis, increase heap |
| \`(Humongous Allocation)\` | Large object bypassing Young Gen | Increase G1HeapRegionSize |
| GCT > 5% of uptime | GC consuming too much CPU | Increase heap or tune allocation rate |
| Frequent OldGen growth | Memory leak | Heap dump + Eclipse MAT |

### Essential Production JVM Flags

\`\`\`bash
# Complete production startup template (Java 17+, containerized service)

java \\
  # Heap
  -Xms2g -Xmx2g \\
  
  # Container awareness  
  -XX:+UseContainerSupport \\
  -XX:MaxRAMPercentage=75.0 \\
  
  # GC
  -XX:+UseG1GC \\
  -XX:MaxGCPauseMillis=200 \\
  -XX:G1HeapRegionSize=16m \\
  -XX:InitiatingHeapOccupancyPercent=45 \\
  
  # GC Logging
  -Xlog:gc*:file=/logs/gc.log:time,uptime:filecount=10,filesize=50m \\
  
  # Metaspace
  -XX:MetaspaceSize=128m \\
  -XX:MaxMetaspaceSize=256m \\
  
  # Code Cache
  -XX:ReservedCodeCacheSize=512m \\
  -XX:+UseCodeCacheFlushing \\
  
  # Crash diagnostics
  -XX:+HeapDumpOnOutOfMemoryError \\
  -XX:HeapDumpPath=/tmp/heapdump.hprof \\
  -XX:+ExitOnOutOfMemoryError \\
  
  # Safepoints
  -XX:+UseCountedLoopSafepoints \\
  
  # Startup flags
  -XX:+PrintCommandLineFlags \\
  
  -jar app.jar
\`\`\``,
    },

    // ── Q&As ──────────────────────────────────────────────────────────────────
    {
      type: 'qa',
      question: 'Your Java service ran fine for 2 days, then suddenly became 50x slower. No OOM. No GC pause increase in logs. What do you investigate?',
      answer: `**Most likely cause: Code Cache overflow.**

**Why no OOM?** Code Cache is not heap — it's native memory. When it fills, JIT is disabled silently. The JVM continues running in interpreted mode — 10–100x slower.

**Step-by-step diagnosis:**

\`\`\`bash
# 1. Check JVM log for the smoking gun:
grep "CodeCache is full" /var/log/app.log

# 2. Check Code Cache utilization (via jcmd)
jcmd <pid> CodeCache.heap_info

# 3. Via JMX:
java.lang:type=MemoryPool,name=CodeHeap 'non-profiled nmethods'
# If used ~= max → Code Cache is full

# 4. Check compilation queue (if empty while service is slow → JIT disabled)
jcmd <pid> Compiler.queue
\`\`\`

**Why did it take 2 days?** JIT compiles code paths as they're first executed. Over 48 hours, many lazy-loaded Spring beans, cron jobs, and rare code paths get JIT compiled. Code Cache fills gradually.

**Fix (requires restart):**
\`\`\`bash
-XX:ReservedCodeCacheSize=512m    # Increase from default 240m
-XX:+UseCodeCacheFlushing         # Evict cold code when approaching full
\`\`\`

**Rule:** Always monitor Code Cache utilization as a production metric alongside heap and GC.`,
    },
    {
      type: 'qa',
      question: 'Explain the difference between Minor GC, Major GC, and Full GC. What triggers each, and what are the STW implications?',
      answer: `| GC Type | Scope | STW Duration | Trigger |
|---|---|---|---|
| **Minor GC** | Young Gen (Eden + one Survivor) | Short (1–50ms) | Eden space fills |
| **Major GC** | Old Generation only | Medium (50ms–2s) | Old Gen near capacity |
| **Full GC** | Entire heap + Metaspace | Long (0.5s–minutes) | Explicit call, Metaspace OOM, promotion failure, concurrent mode failure |

**Minor GC in detail:**
- All application threads paused (STW)
- Live objects in Eden + From-Survivor copied to To-Survivor (or promoted)
- Dead objects abandoned — no sweep needed (generational advantage)
- Typical: 1–20ms with G1/ZGC, 5–100ms with Parallel GC
- Runs frequently (seconds to minutes depending on allocation rate)

**Full GC — always a red flag:**
Causes:
\`\`\`
1. System.gc() call → disable with -XX:+DisableExplicitGC or -XX:+ExplicitGCInvokesConcurrent
2. Metaspace exhaustion → ClassLoader leak, increase -XX:MaxMetaspaceSize
3. Promotion failure → Old Gen can't absorb promoted objects → increase heap or tune survivor sizes
4. G1 concurrent mode failure → GC can't keep up with allocation → tune IHOP, increase heap
5. Direct memory OOM → ByteBuffer.allocateDirect() leak
\`\`\`

**Monitoring query (Prometheus):**
\`\`\`promql
# Alert if Full GC occurs
increase(jvm_gc_collection_seconds_count{gc="G1 Old Generation"}[5m]) > 0

# Alert if GC overhead > 5%  
rate(jvm_gc_collection_seconds_sum[5m]) / rate(jvm_gc_collection_seconds_count[5m]) > 0.05
\`\`\``,
    },
    {
      type: 'qa',
      question: 'How does G1 GC avoid long STW pauses compared to Parallel GC? What is the Collection Set and how does G1 decide what to collect?',
      answer: `**Parallel GC's problem:** Must collect the entire Old Gen at once → multi-second STW pause.

**G1's solution:** Break the heap into ~2048 equal regions. Collect only a *subset* of high-garbage regions per pause, keeping each pause short.

**The Collection Set (CSet) Algorithm:**

1. **Concurrent Marking:** While the app runs, G1 marks live objects across all Old Gen regions. This produces a **liveness map** for every region.

2. **Region Ranking:** G1 computes for each region:
   \`\`\`
   collection_efficiency = reclaimable_bytes / collection_time_cost
   \`\`\`

3. **CSet Selection:** G1 selects the highest-efficiency regions until it predicts the total evacuation time will exceed \`-XX:MaxGCPauseMillis\`. This is the "Garbage First" in the name — literally collecting the most garbage first.

4. **Evacuation:** Live objects in CSet regions are copied to free regions (new Old/Survivor regions). CSet regions become empty → reusable.

**Why G1 STW pauses are short:**
- Each pause only processes a subset of regions (the CSet)
- Most GC work (marking, rset maintenance) runs concurrently
- Only the final evacuation phase is STW

**Mixed GC:** After concurrent marking finds garbage in Old regions, G1 runs a series of **Mixed GCs** — each Young GC + a subset of Old Gen CSet regions. This drains Old Gen garbage over multiple short pauses rather than one long one.

**G1 Failure Modes:**
- **Evacuation Failure:** Old Gen has no free regions to copy live objects into → degrades to Full GC. Fix: increase \`-XX:G1ReservePercent\`, increase heap.
- **Humongous Allocation Stall:** Large objects skip Young Gen → trigger immediate concurrent mark cycles. Fix: increase \`-XX:G1HeapRegionSize\`.`,
    },
    {
      type: 'qa',
      question: 'What is escape analysis in JIT compilation and how does it improve performance? Give concrete examples.',
      answer: `**Escape analysis** is a JIT compiler analysis that determines whether an object's reference can "escape" the current method or thread.

**Three escape levels:**
- **No escape:** Object only accessed within the current method
- **Method escape:** Object passed to other methods but doesn't leave the thread
- **Global escape:** Object stored in heap fields, returned, or shared across threads

**Optimization 1: Stack Allocation (No Escape)**
\`\`\`java
public double distanceTo(int x2, int y2) {
    // Point doesn't escape — C2 may allocate it on the stack or eliminate it
    Point delta = new Point(x2 - this.x, y2 - this.y);
    return Math.sqrt(delta.x * delta.x + delta.y * delta.y);
}
// After optimization: delta.x and delta.y become local variables
// No heap allocation, no GC pressure!
\`\`\`

**Optimization 2: Scalar Replacement (No Escape)**
\`\`\`java
// JIT replaces Point object with its scalar fields:
// BEFORE: Point p = new Point(x, y);  p.x  p.y
// AFTER:  int p_x = x;  int p_y = y;   ← just two int variables
\`\`\`

**Optimization 3: Lock Elision (Thread Escape)**
\`\`\`java
public String buildId(int id) {
    StringBuilder sb = new StringBuilder();  // Never escapes thread
    sb.append("user-");   // StringBuilder is synchronized
    sb.append(id);        // But C2 proves no other thread can access sb
    return sb.toString(); // → All synchronization removed!
}
\`\`\`

**Why you care in production:** Escape analysis reduces allocation rate → fewer minor GCs → lower latency. Warm JVM (post-JIT) may have dramatically different GC behavior than cold JVM.

**Limitation:** Escape analysis is conservative. If a class is subclassed or passed to a virtual dispatch that C2 can't inline, it gives up and heap-allocates. This is why \`final\` classes and small methods help JIT performance.`,
    },
    {
      type: 'qa',
      question: 'A production service has OutOfMemoryError: Java heap space. Walk through your complete diagnosis and remediation process.',
      answer: `**Phase 1 — Immediate Response**

\`\`\`bash
# 1. Get heap dump BEFORE restart (if service is still running)
jcmd <pid> GC.heap_dump /tmp/heap-$(date +%s).hprof

# 2. If auto-dump configured (should always be):
#    -XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/tmp/
#    The hprof file is already there

# 3. Get thread dump (concurrent thread/connection leak?)
jcmd <pid> Thread.print > /tmp/threads.txt

# 4. GC log snapshot (what was happening before OOM?)
tail -100 /var/log/gc.log
\`\`\`

**Phase 2 — Heap Dump Analysis (Eclipse MAT)**

\`\`\`
1. Open MAT: File → Open Heap Dump → heap.hprof

2. Run "Leak Suspects Report" — MAT identifies the largest retention trees

3. Key queries:
   a. Dominator Tree: Which objects are retaining the most memory?
   b. Histogram: Which class has the most instances?
      (e.g., "byte[]" = 500MB → large Strings or byte array cache)
   c. GC Roots → "Path to GC Root" for largest object → find the holder

4. Common findings:
   - Static Map growing unbounded (session cache, metrics registry)
   - EventListeners not deregistered (observer leak)
   - ThreadLocal values not cleared (thread pool leak)
   - Hibernate L2 cache configured too large
   - Spring @Cacheable cache with no eviction policy
\`\`\`

**Phase 3 — Remediation by Root Cause**

| Root Cause | Fix |
|---|---|
| Unbounded cache | Add eviction policy (Caffeine: \`maximumSize\`, \`expireAfterWrite\`) |
| Listener/Observer leak | Implement Closeable, use WeakReference listeners |
| ThreadLocal leak | \`ThreadLocal.remove()\` in finally block |
| Session bloat | Reduce session timeout, move state to Redis |
| Memory leak in framework | Upgrade framework version, check known issues |
| Heap just too small | Profile actual live set, increase -Xmx, scale horizontally |

**Prevention checklist:**
\`\`\`bash
# Always enabled in production:
-XX:+HeapDumpOnOutOfMemoryError
-XX:HeapDumpPath=/tmp/
-XX:+ExitOnOutOfMemoryError    # Restart immediately (k8s will reschedule)

# Alert when Old Gen > 80%:
jvm_memory_used_bytes{area="heap"} / jvm_memory_max_bytes{area="heap"} > 0.8
\`\`\``,
    },

    // ── OOM TYPES GRID ────────────────────────────────────────────────────────
    {
      type: 'topic-grid',
      cols: 2,
      cards: [
        {
          title: 'OOM: Java heap space',
          content: `**Cause:** Heap exhausted — live objects fill all of Old Gen.

**Distinguish:** Leak vs. insufficient heap?
- Leak: heap grows monotonically over hours/days even at steady request rate
- Too small: heap immediately maxes out at startup under load

**Key signals in GC logs:**
- Old Gen usage trending toward 100%
- Increasing Full GC frequency
- GC recovery less each cycle (live set growing)

**Tools:** Eclipse MAT, VisualVM heap walker, JProfiler

**Flag:** \`-XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/tmp/\``,
        },
        {
          title: 'OOM: GC overhead limit exceeded',
          content: `**Cause:** JVM spending > 98% of time in GC, recovering < 2% of heap per collection. Default threshold: 5 consecutive GC cycles.

**Meaning:** The heap is so full, nearly every allocation triggers GC, which recovers almost nothing → death spiral.

**Disable (not recommended):** \`-XX:-UseGCOverheadLimit\` — application will keep struggling until true heap OOM.

**Real fix:** Heap dump → find leak. This error is usually a warning 5–30 minutes before full OOM.

**Flag:** \`-XX:GCTimeLimit=98\` \`-XX:GCHeapFreeLimit=2\` (tune thresholds)`,
        },
        {
          title: 'OOM: Metaspace',
          content: `**Cause:** ClassLoader leak — classes loaded but their ClassLoaders can't be GC'd.

**Common culprits:**
- Groovy/CGLib dynamic class generation in a loop
- Spring DevTools (dev only — never run in prod)
- OSGi bundles failing to unload
- JDBC driver registration leaks (multiple drivers registered)
- JRebel / hot-reload tools

**Diagnosis:**
\`\`\`bash
jcmd <pid> VM.classloaders
jmap -clstats <pid>
# Count classloaders growing over time
\`\`\`

**Fix:** Set \`-XX:MaxMetaspaceSize=256m\` to fail fast. Find and fix the ClassLoader retention.`,
        },
        {
          title: 'OOM: Direct buffer memory',
          content: `**Cause:** \`ByteBuffer.allocateDirect()\` or Netty \`PooledByteBuf\` exhausted the direct memory limit.

**Why it's sneaky:** Direct memory is GC-invisible. The GC cleans it up via \`Cleaner\` (phantom reference), but only when the Java \`DirectByteBuffer\` wrapper object is collected. Under allocation pressure, the wrapper may not be collected fast enough.

**Diagnosis:**
\`\`\`bash
jcmd <pid> VM.native_memory summary
# Look at "Other" or "Internal" native memory
\`\`\`

**Fix:**
\`\`\`bash
-XX:MaxDirectMemorySize=512m  # Tune based on Netty pool size
\`\`\`

Also ensure Netty buffers are released (\`ReferenceCountUtil.release(msg)\`).`,
        },
      ],
    },
  ],
};

// ── Push to DB ────────────────────────────────────────────────────────────────
console.log(`Upserting ch-jvm (${chapter.blocks.length} blocks, ${JSON.stringify(chapter).length.toLocaleString()} bytes)...`);
upsert(chapter)
  .then(() => console.log('✅ ch-jvm seeded successfully!'))
  .catch(err => { console.error('❌', err.message); process.exit(1); });
