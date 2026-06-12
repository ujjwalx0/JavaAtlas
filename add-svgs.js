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

async function run() {
  const chapter = {
    id: 'ch-architecture-patterns',
    title: 'Distributed System Architecture Patterns',
    category: 'System Design',
    tier: 'free',
    is_published: true,
    order_index: 20,
    blocks: [
      {
        type: 'chapter-header',
        title: 'Distributed System Architecture Patterns',
        description: 'Explore the core patterns of distributed systems through high-quality, premium SVG diagrams.',
        badges: ['System Design', 'Architecture', 'Patterns']
      },
      {
        type: 'diagram',
        title: 'Event-Driven Microservices Architecture',
        svg: `<svg viewBox="0 0 900 500" xmlns="http://www.w3.org/2000/svg" style="width:100%;max-width:900px;display:block;margin:auto;font-family:sans-serif;">
          <defs>
            <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#0a0f1d"/>
              <stop offset="100%" stop-color="#12182b"/>
            </linearGradient>
            <marker id="arrow" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
              <polygon points="0 0, 10 3.5, 0 7" fill="#60a5fa"/>
            </marker>
          </defs>
          <rect width="900" height="500" fill="url(#bg)" rx="16"/>
          
          <!-- API Gateway -->
          <rect x="50" y="200" width="120" height="100" rx="12" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/>
          <text x="110" y="255" fill="#e0f2fe" font-size="14" font-weight="bold" text-anchor="middle">API Gateway</text>
          
          <!-- Message Broker -->
          <rect x="350" y="180" width="200" height="140" rx="16" fill="#1e1b4b" stroke="#818cf8" stroke-width="2"/>
          <text x="450" y="210" fill="#c7d2fe" font-size="16" font-weight="bold" text-anchor="middle">Event Broker</text>
          <text x="450" y="235" fill="#a5b4fc" font-size="12" text-anchor="middle">(Apache Kafka)</text>
          <rect x="380" y="260" width="140" height="30" rx="6" fill="#312e81"/>
          <text x="450" y="280" fill="#818cf8" font-size="12" text-anchor="middle">Topic: UserEvents</text>
          
          <!-- Microservices -->
          <rect x="700" y="80" width="140" height="80" rx="12" fill="#064e3b" stroke="#34d399" stroke-width="2"/>
          <text x="770" y="125" fill="#a7f3d0" font-size="14" font-weight="bold" text-anchor="middle">Auth Service</text>

          <rect x="700" y="210" width="140" height="80" rx="12" fill="#4c1d95" stroke="#a78bfa" stroke-width="2"/>
          <text x="770" y="255" fill="#ddd6fe" font-size="14" font-weight="bold" text-anchor="middle">Order Service</text>

          <rect x="700" y="340" width="140" height="80" rx="12" fill="#7f1d1d" stroke="#f87171" stroke-width="2"/>
          <text x="770" y="385" fill="#fecaca" font-size="14" font-weight="bold" text-anchor="middle">Notification Service</text>

          <!-- Arrows -->
          <path d="M170 250 L350 250" stroke="#60a5fa" stroke-width="3" stroke-dasharray="6,4" marker-end="url(#arrow)"/>
          <text x="260" y="240" fill="#93c5fd" font-size="12" text-anchor="middle">Publish Event</text>
          
          <path d="M550 210 C 600 210, 650 120, 700 120" stroke="#60a5fa" stroke-width="2" marker-end="url(#arrow)"/>
          <path d="M550 250 L700 250" stroke="#60a5fa" stroke-width="2" marker-end="url(#arrow)"/>
          <path d="M550 290 C 600 290, 650 380, 700 380" stroke="#60a5fa" stroke-width="2" marker-end="url(#arrow)"/>
          <text x="625" y="160" fill="#93c5fd" font-size="12" text-anchor="middle">Subscribe</text>
        </svg>`
      },
      {
        type: 'diagram',
        title: 'CQRS (Command Query Responsibility Segregation)',
        svg: `<svg viewBox="0 0 900 450" xmlns="http://www.w3.org/2000/svg" style="width:100%;max-width:900px;display:block;margin:auto;font-family:sans-serif;">
          <defs>
            <linearGradient id="bg2" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#0f172a"/>
              <stop offset="100%" stop-color="#020617"/>
            </linearGradient>
            <marker id="arr2" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
              <polygon points="0 0, 10 3.5, 0 7" fill="#f472b6"/>
            </marker>
          </defs>
          <rect width="900" height="450" fill="url(#bg2)" rx="16"/>
          
          <rect x="50" y="180" width="120" height="90" rx="12" fill="#334155" stroke="#cbd5e1" stroke-width="2"/>
          <text x="110" y="230" fill="#f8fafc" font-size="16" font-weight="bold" text-anchor="middle">Client App</text>
          
          <!-- Command Side -->
          <rect x="300" y="60" width="160" height="80" rx="12" fill="#831843" stroke="#f472b6" stroke-width="2"/>
          <text x="380" y="100" fill="#fbcfe8" font-size="14" font-weight="bold" text-anchor="middle">Command Model</text>
          <text x="380" y="120" fill="#fbcfe8" font-size="11" text-anchor="middle">(Write / Update)</text>
          
          <rect x="650" y="60" width="120" height="80" rx="12" fill="#4c0519" stroke="#fb7185" stroke-width="2"/>
          <text x="710" y="105" fill="#ffe4e6" font-size="14" font-weight="bold" text-anchor="middle">Write DB</text>

          <!-- Query Side -->
          <rect x="300" y="300" width="160" height="80" rx="12" fill="#064e3b" stroke="#34d399" stroke-width="2"/>
          <text x="380" y="340" fill="#a7f3d0" font-size="14" font-weight="bold" text-anchor="middle">Query Model</text>
          <text x="380" y="360" fill="#a7f3d0" font-size="11" text-anchor="middle">(Read / Search)</text>
          
          <rect x="650" y="300" width="120" height="80" rx="12" fill="#022c22" stroke="#10b981" stroke-width="2"/>
          <text x="710" y="345" fill="#d1fae5" font-size="14" font-weight="bold" text-anchor="middle">Read DB</text>
          
          <!-- Flow Arrows -->
          <path d="M170 210 L300 100" stroke="#f472b6" stroke-width="2" marker-end="url(#arr2)"/>
          <text x="210" y="140" fill="#f472b6" font-size="12" transform="rotate(-35, 210, 140)">Execute Command</text>
          
          <path d="M170 240 L300 340" stroke="#34d399" stroke-width="2" marker-end="url(#arr2)"/>
          <text x="210" y="310" fill="#34d399" font-size="12" transform="rotate(35, 210, 310)">Query Data</text>

          <path d="M460 100 L650 100" stroke="#f472b6" stroke-width="2" marker-end="url(#arr2)"/>
          <path d="M460 340 L650 340" stroke="#34d399" stroke-width="2" marker-end="url(#arr2)"/>
          
          <!-- Sync Arrow -->
          <path d="M710 140 L710 300" stroke="#eab308" stroke-width="3" stroke-dasharray="6,4" marker-end="url(#arr2)"/>
          <text x="720" y="225" fill="#fde047" font-size="12">Async Sync (Events)</text>
        </svg>`
      }
    ]
  };

  const res = await fetch(`${URL_}/rest/v1/chapters`, {
    method: 'POST', headers: HDRS, body: JSON.stringify(chapter),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${await res.text()}`);
  console.log('Successfully added chapter with SVGs!');
}

run().catch(console.error);
