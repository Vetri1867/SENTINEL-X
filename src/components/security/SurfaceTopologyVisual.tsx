import { motion } from 'motion/react';

const NODES = [
  { id: 'edge', x: 76, y: 74, label: 'TARGET HOST', sub: 'localhost:8081' },
  { id: 'auth', x: 256, y: 58, label: '/login', sub: 'SESSION CHECK' },
  { id: 'search', x: 164, y: 164, label: '/search', sub: 'XSS VECTOR' },
  { id: 'export', x: 312, y: 158, label: '/files', sub: 'PATH TRAVERSAL' },
  { id: 'api', x: 102, y: 266, label: '/api/*', sub: 'PARAM AUDIT' },
  { id: 'report', x: 278, y: 264, label: 'EVIDENCE', sub: 'PLAIN TEXT' },
];

const EDGES: Array<[number, number]> = [
  [0, 1],
  [0, 2],
  [1, 3],
  [2, 3],
  [2, 4],
  [3, 5],
  [4, 5],
];

export function SurfaceTopologyVisual() {
  return (
    <div className="relative overflow-hidden rounded-xl border border-[#292929] bg-[#0B0B0B] p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#292929] pb-3">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[#FFFFFF]" />
          <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#FFFFFF]">
            SURFACE ARCHITECTURE
          </span>
        </div>
        <span className="rounded border border-[#292929] bg-[#191919] px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#B5B5B5]">
          DAST WORKFLOW
        </span>
      </div>

      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg border border-[#292929] bg-[#050505]">
        <div className="bg-editorial-grid absolute inset-0" aria-hidden="true" />

        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 w-24 bg-gradient-to-r from-transparent via-[#FFFFFF]/[0.05] to-transparent"
          animate={{ x: ['-20%', '460%'] }}
          transition={{ duration: 6.5, repeat: Infinity, ease: 'linear' }}
        />

        <svg
          viewBox="0 0 380 320"
          className="relative z-10 h-full w-full"
          role="img"
          aria-label="Illustration of target application discovery, parameter profiling, and vulnerability inspection flow"
        >
          {EDGES.map(([a, b], idx) => {
            const na = NODES[a];
            const nb = NODES[b];
            return (
              <motion.line
                key={`${a}-${b}`}
                x1={na.x}
                y1={na.y}
                x2={nb.x}
                y2={nb.y}
                stroke="#292929"
                strokeWidth="1.25"
                strokeDasharray="4 4"
                initial={{ opacity: 0.4 }}
                animate={{ opacity: [0.35, 0.9, 0.35] }}
                transition={{
                  duration: 3.6,
                  delay: idx * 0.35,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              />
            );
          })}

          {NODES.map((node, idx) => {
            const isFocus = node.sub.includes('XSS') || node.sub.includes('TRAVERSAL');
            return (
              <g key={node.id} transform={`translate(${node.x}, ${node.y})`}>
                <motion.circle
                  r={isFocus ? 14 : 11}
                  fill="#111111"
                  stroke={isFocus ? '#EF4444' : '#FFFFFF'}
                  strokeOpacity={isFocus ? 0.75 : 0.35}
                  strokeWidth="1"
                  animate={{ scale: [1, 1.07, 1] }}
                  transition={{
                    duration: 3.2,
                    delay: idx * 0.4,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                />
                <circle r="3.2" fill={isFocus ? '#EF4444' : '#FFFFFF'} />
                <rect
                  x="-54"
                  y="18"
                  width="108"
                  height="30"
                  rx="4"
                  fill="#111111"
                  stroke="#292929"
                  strokeWidth="1"
                />
                <text
                  x="0"
                  y="31"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="8.5"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {node.label}
                </text>
                <text
                  x="0"
                  y="42"
                  textAnchor="middle"
                  fill={isFocus ? '#EF4444' : '#B5B5B5'}
                  fontSize="7"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {node.sub}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 border-t border-[#292929] pt-3 font-mono text-[11px] sm:grid-cols-3">
        <div>
          <span className="block text-[#777777]">TARGET ENV</span>
          <span className="text-[#FFFFFF]">DVWS (8081)</span>
        </div>
        <div>
          <span className="block text-[#777777]">INITIAL CHECKS</span>
          <span className="text-[#FFFFFF]">XSS · TRAVERSAL</span>
        </div>
        <div>
          <span className="block text-[#777777]">EXECUTION</span>
          <span className="text-[#B5B5B5]">BACKEND DRIVEN</span>
        </div>
      </div>
    </div>
  );
}
