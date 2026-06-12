import fs from 'fs';
import path from 'path';

const content = {
  blocks: [
    {
      type: 'chapter-header',
      title: 'Chapter 7: Data Structures (Part 1) — Memory, Arrays & Hashing',
      description: 'Understanding Data Structures at a FAANG level requires going beyond Big-O notation. You must understand CPU cache locality, memory alignment, hash collision resolution strategies (Linear Probing vs Separate Chaining vs Cuckoo), and probabilistic data structures like Bloom Filters. This chapter explores the foundational memory-backed structures that power high-performance systems.',
      badges: ['Data Structures', 'Performance', 'Low-Level']
    },
    {
      type: 'markdown',
      content: '### 1. Memory Layout & CPU Cache Locality\n\nBefore discussing any data structure, you must understand how modern CPUs fetch data. A CPU does not read a single byte from RAM. It reads a **Cache Line** (typically 64 bytes). If your data is laid out sequentially in memory, fetching one element brings the next several elements into the ultra-fast L1 cache for "free" (spatial locality).\n\nThis is why Arrays almost always outperform Linked Lists in practice, even for operations where Linked Lists theoretically have a better Big-O.'
    },
    {
      type: 'generic-grid',
      cols: 2,
      columns: [
        '#### Arrays (Sequential Memory)\n\n- Elements are contiguous. Reading index `0` fetches indices `1-15` (for 32-bit ints) into the L1 cache.\n- CPU hardware prefetchers can easily detect linear scans and pre-fetch the next cache lines before you even ask for them.\n- **Result:** Iteration is lightning fast.',
        '#### Linked Lists (Scattered Memory)\n\n- Nodes are allocated randomly on the heap (heap fragmentation).\n- Traversing `node = node.next` almost guarantees a **cache miss**, forcing the CPU to wait ~100ns for main memory (RAM).\n- **Result:** Iteration is heavily bottlenecked by RAM latency (the "Memory Wall").'
      ]
    },
    {
      type: 'markdown',
      content: '### 2. Dynamic Arrays (ArrayList / std::vector)\n\nA dynamic array resizes itself automatically when it runs out of capacity. The resize operation involves allocating a new, larger array (usually 1.5x or 2x the size) and copying all elements over.\n\n#### Amortized O(1) Insertion\nWhile resizing is O(N), it happens infrequently. If we double the capacity each time, the total cost of resizing over N insertions is N + N/2 + N/4... ≈ 2N. Averaged out, each insertion takes O(2N / N) = **O(1) amortized** time.'
    },
    {
      type: 'markdown',
      content: '```java\n// Simplified ArrayList internals\npublic class FastArrayList<E> {\n    private Object[] elements;\n    private int size = 0;\n\n    public void add(E element) {\n        if (size == elements.length) {\n            // Resize strategy: 1.5x (used by Java ArrayList)\n            int newCapacity = elements.length + (elements.length >> 1);\n            elements = Arrays.copyOf(elements, newCapacity);\n        }\n        elements[size++] = element;\n    }\n}\n```'
    },
    {
      type: 'markdown',
      content: '### 3. Hash Tables & Collision Resolution\n\nA Hash Table provides O(1) average-case lookups. However, when two keys hash to the same index (`hash(key) % capacity`), a collision occurs. How a hash table resolves collisions determines its performance under high load factors.'
    },
    {
      type: 'topic-grid',
      cols: 2,
      cards: [
        {
          title: 'Separate Chaining (Java HashMap)',
          content: 'Each array bucket holds a Linked List (or Tree). On collision, append to the list. \n\n**Pros:** Simple, degrades gracefully even with load factor > 1.\n**Cons:** Cache misses due to chasing pointers.'
        },
        {
          title: 'Linear Probing (Open Addressing)',
          content: 'If a bucket is full, check the next bucket (`i + 1`), wrapping around if necessary.\n\n**Pros:** Incredible cache locality. Everything is in one array.\n**Cons:** Primary clustering. Clusters of filled buckets merge, causing cascading slowdowns.'
        },
        {
          title: 'Robin Hood Hashing',
          content: 'A variant of Linear Probing. When inserting, if the existing item is "closer" to its ideal bucket than the new item, we "steal" its spot and push the existing item forward. Reduces the variance of probe lengths.'
        },
        {
          title: 'Cuckoo Hashing',
          content: 'Uses two different hash functions and two tables. If bucket A is full, kick out the existing item and force it to its alternate location in table B. Guarantees O(1) worst-case lookups.'
        }
      ]
    },
    {
      type: 'markdown',
      content: '#### Java 8+ HashMap Internals\n\nJava\'s `HashMap` uses **Separate Chaining**. However, to protect against Denial of Service (DoS) attacks where a malicious user feeds keys that all collide into the same bucket (reducing performance to O(N)), Java 8 introduced **Treeification**.\n\nWhen a single bucket\'s linked list exceeds 8 elements (and the table capacity is ≥ 64), the list is converted into a **Red-Black Tree**. This guarantees O(log N) worst-case lookups even under severe collision attacks.'
    },
    {
      type: 'markdown',
      content: '### 4. Bloom Filters (Probabilistic Data Structures)\n\nWhat if you have 10 billion malicious URLs and you need to check if an incoming URL is in the list, but you only have 100MB of RAM? A Hash Table would require hundreds of gigabytes. Enter the **Bloom Filter**.\n\nA Bloom Filter is a highly space-efficient probabilistic data structure used to test whether an element is a member of a set.\n\n- **False Positives are possible:** It might say "Yes, the URL is malicious" when it actually isn\'t.\n- **False Negatives are impossible:** If it says "No, the URL is not malicious," it is 100% correct.\n\n#### How it works\n1. It consists of a massive bit array initialized to 0.\n2. When adding an item, pass it through `k` different hash functions to get `k` indices. Set the bits at those indices to 1.\n3. To check if an item exists, hash it `k` times. If ALL `k` bits are 1, it *probably* exists. If ANY bit is 0, it *definitely* does not exist.'
    },
    {
      type: 'markdown',
      content: '```java\n// Pseudo-code for a Bloom Filter\nclass BloomFilter {\n    private BitSet bits = new BitSet(1000000);\n    private HashFunction[] hashes = { hash1, hash2, hash3 };\n\n    public void add(String key) {\n        for (HashFunction h : hashes) {\n            bits.set(h.hash(key) % bits.size());\n        }\n    }\n\n    public boolean mightContain(String key) {\n        for (HashFunction h : hashes) {\n            if (!bits.get(h.hash(key) % bits.size())) {\n                return false; // DEFINITELY not present\n            }\n        }\n        return true; // PROBABLY present\n    }\n}\n```'
    }
  ]
};

const filePath = path.join(process.cwd(), 'public', 'chapters', 'ch-dsa-part1.json');
fs.writeFileSync(filePath, JSON.stringify(content, null, 2));
console.log('Successfully seeded ch-dsa-part1.json with deep FAANG-level content!');
