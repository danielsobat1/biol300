// Diagrams for the concept flashcards about graphs (graph types, distribution
// shapes, box plots, residual plots, interactions...). These are schematic
// textbook-style figures, not R output (R cards show real R output instead). Data are simulated with a
// seeded generator so every figure is the same on each visit.

import type { IllustrationKind } from "../lib/flashcardData";

const W = 560, H = 250;
const FONT = "Helvetica, Arial, sans-serif";
const INK = "#222", BAR = "#5b7a99", ACC = "#c0392b", MUTED = "#888";

type Px = (u: number) => number;

// A panel whose content is drawn in unit coordinates: u, v in [0, 1].
function Panel({ x, y, w, h, title, xlab, ylab, axes = true, children }: {
  x: number; y: number; w: number; h: number; title?: string; xlab?: string; ylab?: string; axes?: boolean;
  children: (px: Px, py: Px) => React.ReactNode;
}) {
  const px: Px = u => x + u * w, py: Px = v => y + h - v * h;
  return (
    <g>
      {title && <text x={x + w / 2} y={y - 10} textAnchor="middle" fontSize={13} fontWeight={700} fill={INK}>{title}</text>}
      {children(px, py)}
      {axes && <path d={`M${x} ${y} V${y + h} H${x + w}`} fill="none" stroke={INK} strokeWidth={1} />}
      {xlab && <text x={x + w / 2} y={y + h + 18} textAnchor="middle" fontSize={11} fill={MUTED}>{xlab}</text>}
      {ylab && <text transform={`translate(${x - 9} ${y + h / 2}) rotate(-90)`} textAnchor="middle" fontSize={11} fill={MUTED}>{ylab}</text>}
    </g>
  );
}

// Lay out n panels side by side, each getting its own drawing function.
function Panels({ n, children }: { n: number; children: (box: { x: number; y: number; w: number; h: number }, i: number) => React.ReactNode }) {
  const left = 30, right = 12, gap = 40, top = 36, h = 168;
  const w = (W - left - right - gap * (n - 1)) / n;
  return <>{Array.from({ length: n }, (_, i) => <g key={i}>{children({ x: left + i * (w + gap), y: top, w, h }, i)}</g>)}</>;
}

// Histogram bars from a density on [0, 1].
function bars(f: (u: number) => number, bins: number, px: Px, py: Px, fill = BAR, scaleTo = 0.9) {
  const hs = Array.from({ length: bins }, (_, i) => f((i + 0.5) / bins));
  const m = Math.max(...hs);
  return hs.map((v, i) => (
    <rect key={i} x={px(i / bins)} y={py((v / m) * scaleTo)} width={px(1 / bins) - px(0)} height={py(0) - py((v / m) * scaleTo)}
      fill={fill} stroke="#fff" strokeWidth={0.8} />
  ));
}

const npdf = (u: number, m: number, s: number) => Math.exp(-0.5 * ((u - m) / s) ** 2);
const rightSkew = (u: number) => (u <= 0 ? 0 : Math.pow(u * 10, 1.4) * Math.exp(-u * 10 / 1.6));
const leftSkew = (u: number) => rightSkew(1 - u);

function line(points: [number, number][], px: Px, py: Px) {
  return points.map(([u, v], i) => `${i ? "L" : "M"}${px(u).toFixed(1)} ${py(v).toFixed(1)}`).join(" ");
}

function points(n: number, seed: number, f: (u: number, e: number) => number, sd = 0.08) {
  const r = rng(seed), e = normals(n, 0, sd, seed + 1);
  return Array.from({ length: n }, (_, i) => { const u = 0.05 + 0.9 * r(); return [u, f(u, e[i])] as [number, number]; });
}

function Dots({ pts, px, py, r = 2.6, fill = BAR }: { pts: [number, number][]; px: Px; py: Px; r?: number; fill?: string }) {
  return <>{pts.map(([u, v], i) => <circle key={i} cx={px(u)} cy={py(v)} r={r} fill={fill} fillOpacity={0.85} />)}</>;
}

function Label({ x, y, children, anchor = "middle", color = INK, size = 11 }: { x: number; y: number; children: React.ReactNode; anchor?: "start" | "middle" | "end"; color?: string; size?: number }) {
  return <text x={x} y={y} textAnchor={anchor} fontSize={size} fill={color}>{children}</text>;
}

function fitLine(pts: [number, number][]) {
  const n = pts.length, mx = pts.reduce((s, p) => s + p[0], 0) / n, my = pts.reduce((s, p) => s + p[1], 0) / n;
  const b = pts.reduce((s, p) => s + (p[0] - mx) * (p[1] - my), 0) / pts.reduce((s, p) => s + (p[0] - mx) ** 2, 0);
  return (u: number) => my + b * (u - mx);
}

// ─── RANDOM DATA ───────────────────────────────────────────────────────────────

function rng(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function normals(n: number, mean: number, sd: number, seed: number) {
  const r = rng(seed);
  return Array.from({ length: n }, () => {
    const u = Math.max(r(), 1e-9), v = r();
    return mean + sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  });
}

function quantile(sorted: number[], q: number) {
  const pos = (sorted.length - 1) * q, lo = Math.floor(pos);
  return sorted[lo] + (sorted[Math.min(lo + 1, sorted.length - 1)] - sorted[lo]) * (pos - lo);
}

function qnorm(p: number): number {
  const a = [-39.6968302866538, 220.946098424521, -275.928510446969, 138.357751867269, -30.6647980661472, 2.50662827745924];
  const b = [-54.4760987982241, 161.585836858041, -155.698979859887, 66.8013118877197, -13.2806815528857];
  const c = [-0.00778489400243029, -0.322396458041136, -2.40075827716184, -2.54973253934373, 4.37466414146497, 2.93816398269878];
  const d = [0.00778469570904146, 0.32246712907004, 2.445134137143, 3.75440866190742];
  const lo = 0.02425;
  if (p < lo) { const q = Math.sqrt(-2 * Math.log(p)); return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
  if (p > 1 - lo) return -qnorm(1 - p);
  const q = p - 0.5, r = q * q;
  return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
}

// ─── FIGURES ────────────────────────────────────────────────────────────────────

const FIGURES: Record<IllustrationKind, () => React.ReactNode> = {
  "ill-bar-vs-hist": () => (
    <Panels n={2}>{(b, i) => i === 0 ? (
      <Panel {...b} title="Bar graph (categorical)" ylab="Frequency">
        {(px, py) => ["A", "B", "C", "D"].map((c, k) => {
          const v = [0.85, 0.5, 0.65, 0.3][k], u = 0.07 + k * 0.235;
          return <g key={c}><rect x={px(u)} y={py(v)} width={px(0.16) - px(0)} height={py(0) - py(v)} fill={BAR} />
            <Label x={px(u + 0.08)} y={py(0) + 14}>{c}</Label></g>;
        })}
      </Panel>
    ) : (
      <Panel {...b} title="Histogram (numerical)" ylab="Frequency" xlab="Measurement">
        {(px, py) => bars(u => npdf(u, 0.5, 0.18), 12, px, py)}
      </Panel>
    )}</Panels>
  ),

  "ill-two-categorical": () => (
    <Panels n={2}>{(b, i) => i === 0 ? (
      <Panel {...b} title="Grouped bar graph" ylab="Frequency">
        {(px, py) => <>
          {[[0.8, 0.35], [0.3, 0.7]].map((pair, g) => pair.map((v, k) => {
            const u = 0.1 + g * 0.47 + k * 0.17;
            return <rect key={`${g}${k}`} x={px(u)} y={py(v)} width={px(0.16) - px(0)} height={py(0) - py(v)} fill={k ? ACC : BAR} />;
          }))}
          <Label x={px(0.27)} y={py(0) + 14}>Group 1</Label><Label x={px(0.74)} y={py(0) + 14}>Group 2</Label>
          <rect x={px(0.62)} y={py(0.98)} width={8} height={8} fill={BAR} /><Label x={px(0.62) + 12} y={py(0.98) + 8} anchor="start" size={10}>Yes</Label>
          <rect x={px(0.82)} y={py(0.98)} width={8} height={8} fill={ACC} /><Label x={px(0.82) + 12} y={py(0.98) + 8} anchor="start" size={10}>No</Label>
        </>}
      </Panel>
    ) : (
      <Panel {...b} title="Mosaic plot" axes={false}>
        {(px, py) => {
          const cols = [{ w: 0.42, yes: 0.7, name: "Group 1" }, { w: 0.54, yes: 0.3, name: "Group 2" }];
          let u = 0;
          return cols.map(c => {
            const x0 = u; u += c.w + 0.04;
            return <g key={c.name}>
              <rect x={px(x0)} y={py(1)} width={px(c.w) - px(0)} height={py(1 - c.yes) - py(1)} fill={BAR} stroke="#fff" />
              <rect x={px(x0)} y={py(1 - c.yes) + 3} width={px(c.w) - px(0)} height={py(0) - py(1 - c.yes) - 3} fill={ACC} stroke="#fff" />
              <Label x={px(x0 + c.w / 2)} y={py(0) + 14}>{c.name}</Label>
            </g>;
          });
        }}
      </Panel>
    )}</Panels>
  ),

  "ill-cat-num": () => {
    const groups = [0.35, 0.55, 0.45].map((m, g) => normals(18, m, 0.1, 40 + g).map(v => Math.min(0.97, Math.max(0.03, v))));
    const jit = rng(77);
    return (
      <Panels n={3}>{(b, i) => (
        <Panel {...b} title={["Strip chart", "Box plot", "Violin plot"][i]} ylab={i === 0 ? "Measurement" : undefined}>
          {(px, py) => groups.map((g, k) => {
            const cu = 0.2 + k * 0.3, s = [...g].sort((a, c) => a - c);
            const q1 = quantile(s, 0.25), q2 = quantile(s, 0.5), q3 = quantile(s, 0.75);
            if (i === 0) return <g key={k}>{g.map((v, j) => <circle key={j} cx={px(cu + (jit() - 0.5) * 0.12)} cy={py(v)} r={2.4} fill={BAR} fillOpacity={0.8} />)}</g>;
            if (i === 1) return (
              <g key={k} stroke={INK} strokeWidth={1}>
                <line x1={px(cu)} x2={px(cu)} y1={py(s[0])} y2={py(s[s.length - 1])} />
                <rect x={px(cu - 0.08)} y={py(q3)} width={px(0.16) - px(0)} height={py(q1) - py(q3)} fill="#dfe7ef" />
                <line x1={px(cu - 0.08)} x2={px(cu + 0.08)} y1={py(q2)} y2={py(q2)} strokeWidth={2} />
              </g>
            );
            const vs = Array.from({ length: 30 }, (_, j) => 0.03 + j * 0.032);
            const dens = vs.map(v => g.reduce((t, x) => t + npdf(v, x, 0.06), 0));
            const m = Math.max(...dens);
            const right = vs.map((v, j) => [cu + (dens[j] / m) * 0.11, v] as [number, number]);
            const left = vs.map((v, j) => [cu - (dens[j] / m) * 0.11, v] as [number, number]).reverse();
            return <path key={k} d={line([...right, ...left], px, py) + "Z"} fill="#dfe7ef" stroke={BAR} />;
          })}
        </Panel>
      )}</Panels>
    );
  },

  "ill-two-numerical": () => (
    <Panels n={2}>{(b, i) => i === 0 ? (
      <Panel {...b} title="Scatter plot" xlab="X" ylab="Y">
        {(px, py) => <Dots pts={points(30, 3, (u, e) => 0.1 + 0.75 * u + e)} px={px} py={py} />}
      </Panel>
    ) : (
      <Panel {...b} title="Line graph (ordered X)" xlab="Time" ylab="Y">
        {(px, py) => {
          const e = normals(12, 0, 0.07, 9);
          const pts = Array.from({ length: 12 }, (_, k) => [0.04 + k * 0.085, 0.45 + 0.25 * Math.sin(k / 1.8) + e[k]] as [number, number]);
          return <><path d={line(pts, px, py)} fill="none" stroke={BAR} strokeWidth={1.6} /><Dots pts={pts} px={px} py={py} /></>;
        }}
      </Panel>
    )}</Panels>
  ),

  "ill-shapes": () => (
    <Panels n={3}>{(b, i) => (
      <Panel {...b} title={["Symmetric", "Skewed", "Bimodal"][i]}>
        {(px, py) => bars([(u: number) => npdf(u, 0.5, 0.16), rightSkew, (u: number) => npdf(u, 0.28, 0.1) + 0.85 * npdf(u, 0.72, 0.1)][i], 14, px, py)}
      </Panel>
    )}</Panels>
  ),

  "ill-skew": () => (
    <Panels n={2}>{(b, i) => (
      <Panel {...b} title={i === 0 ? "Left-skewed" : "Right-skewed"}>
        {(px, py) => <>
          {bars(i === 0 ? leftSkew : rightSkew, 16, px, py)}
          <Label x={px(i === 0 ? 0.17 : 0.83)} y={py(0.55)} color={ACC}>{i === 0 ? "← long tail" : "long tail →"}</Label>
        </>}
      </Panel>
    )}</Panels>
  ),

  "ill-bimodal": () => (
    <Panels n={1}>{b => (
      <Panel {...b} title="A bimodal distribution can be two groups mixed together" xlab="Measurement" ylab="Frequency">
        {(px, py) => {
          const bins = 22, a = (u: number) => npdf(u, 0.3, 0.09), c = (u: number) => 0.8 * npdf(u, 0.7, 0.09);
          const m = Math.max(...Array.from({ length: bins }, (_, k) => a((k + 0.5) / bins) + c((k + 0.5) / bins)));
          return <>
            {Array.from({ length: bins }, (_, k) => {
              const u = (k + 0.5) / bins, ha = (a(u) / m) * 0.85, hc = (c(u) / m) * 0.85, x = px(k / bins), w = px(1 / bins) - px(0);
              return <g key={k}>
                <rect x={x} y={py(ha)} width={w} height={py(0) - py(ha)} fill={BAR} stroke="#fff" strokeWidth={0.8} />
                <rect x={x} y={py(ha + hc)} width={w} height={py(ha) - py(ha + hc)} fill={ACC} stroke="#fff" strokeWidth={0.8} />
              </g>;
            })}
            <Label x={px(0.3)} y={py(0.92)} color={BAR}>Group A</Label>
            <Label x={px(0.7)} y={py(0.8)} color={ACC}>Group B</Label>
          </>;
        }}
      </Panel>
    )}</Panels>
  ),

  "ill-cdf": () => (
    <Panels n={1}>{b => (
      <Panel {...b} title="Cumulative distribution: proportion of observations ≤ each value" xlab="Value">
        {(px, py) => {
          const cdf = (u: number) => 1 / (1 + Math.exp(-(u - 0.45) * 11));
          const pts = Array.from({ length: 60 }, (_, k) => [k / 59, cdf(k / 59) * 0.95] as [number, number]);
          const med = 0.45, half = 0.475;
          return <>
            {[0, 0.5, 1].map(v => <Label key={v} x={px(0) - 4} y={py(v * 0.95) + 4} anchor="end" size={10} color={MUTED}>{v}</Label>)}
            <path d={line(pts, px, py)} fill="none" stroke={BAR} strokeWidth={2} />
            <path d={`M${px(0)} ${py(half)} H${px(med)} V${py(0)}`} fill="none" stroke={ACC} strokeDasharray="4 3" />
            <Label x={px(med) + 6} y={py(0) - 6} anchor="start" color={ACC}>median</Label>
          </>;
        }}
      </Panel>
    )}</Panels>
  ),

  "ill-mean-median": () => (
    <Panels n={1}>{b => (
      <Panel {...b} title="Right-skewed: the mean is pulled toward the long tail" xlab="Value" ylab="Frequency">
        {(px, py) => {
          // The plotted density is a gamma(shape 2.4, scale 0.16) curve: median ≈ 0.333, mean = 0.384.
          const med = 0.333, mean = 0.384;
          return <>
            {bars(rightSkew, 24, px, py)}
            <line x1={px(med)} x2={px(med)} y1={py(0)} y2={py(1)} stroke={INK} strokeWidth={1.5} strokeDasharray="4 3" />
            <line x1={px(mean)} x2={px(mean)} y1={py(0)} y2={py(1)} stroke={ACC} strokeWidth={2} />
            <Label x={px(med) - 4} y={py(1) + 2} anchor="end">median</Label>
            <Label x={px(mean) + 4} y={py(1) + 2} anchor="start" color={ACC}>mean</Label>
          </>;
        }}
      </Panel>
    )}</Panels>
  ),

  "ill-boxplot": () => {
    const y = 120, q1 = 190, med = 245, q3 = 320, lo = 110, hi = 430, out = [480, 505];
    return (
      <g stroke={INK} strokeWidth={1.2}>
        <line x1={lo} x2={q1} y1={y} y2={y} /><line x1={q3} x2={hi} y1={y} y2={y} />
        <line x1={lo} x2={lo} y1={y - 12} y2={y + 12} /><line x1={hi} x2={hi} y1={y - 12} y2={y + 12} />
        <rect x={q1} y={y - 28} width={q3 - q1} height={56} fill="#dfe7ef" />
        <line x1={med} x2={med} y1={y - 28} y2={y + 28} strokeWidth={2.6} />
        {out.map(o => <circle key={o} cx={o} cy={y} r={4} fill="#fff" stroke={ACC} strokeWidth={1.6} />)}
        <g stroke="none" fontSize={11}>
          <Label x={q1} y={y - 40}>Q1</Label><Label x={med} y={y - 40}>median</Label><Label x={q3} y={y - 40}>Q3</Label>
          <path d={`M${q1} ${y + 40} v6 H${q3} v-6`} fill="none" stroke={MUTED} />
          <Label x={(q1 + q3) / 2} y={y + 62} color={MUTED}>IQR (middle 50%)</Label>
          <Label x={(lo + q1) / 2} y={y - 12} color={MUTED}>whisker</Label>
          <Label x={(q3 + hi) / 2} y={y - 12} color={MUTED}>whisker</Label>
          <Label x={hi} y={y + 30} color={MUTED}>within 1.5 × IQR</Label>
          <Label x={(out[0] + out[1]) / 2} y={y - 14} color={ACC}>outliers</Label>
        </g>
      </g>
    );
  },

  "ill-qq": () => {
    const n = 60, z = Array.from({ length: n }, (_, k) => qnorm((k + 0.5) / n));
    const normal = [...normals(n, 0, 1, 5)].sort((a, b) => a - b);
    const skew = normals(n, 0, 1, 8).map(v => Math.exp(v * 0.7)).sort((a, b) => a - b);
    const sets = [normal, skew];
    return (
      <Panels n={2}>{(b, i) => (
        <Panel {...b} title={i === 0 ? "Normal data: straight line" : "Right-skewed data: curved"} xlab="Expected normal value" ylab={i === 0 ? "Observed value" : undefined}>
          {(px, py) => {
            const s = sets[i], lo = s[0], hi = s[n - 1];
            const pts = s.map((v, k) => [(z[k] + 2.6) / 5.2, 0.05 + 0.9 * (v - lo) / (hi - lo)] as [number, number]);
            const f = fitLine(pts.slice(n / 4, (3 * n) / 4));
            return <>
              <line x1={px(0)} x2={px(1)} y1={py(f(0))} y2={py(f(1))} stroke={MUTED} strokeDasharray="4 3" />
              <Dots pts={pts} px={px} py={py} r={2.3} />
            </>;
          }}
        </Panel>
      )}</Panels>
    );
  },

  "ill-residual-good": () => (
    <Panels n={1}>{b => (
      <Panel {...b} title="Good: an even band around zero" xlab="X" ylab="Residual">
        {(px, py) => <>
          <line x1={px(0)} x2={px(1)} y1={py(0.5)} y2={py(0.5)} stroke={MUTED} strokeDasharray="4 3" />
          <Dots pts={points(45, 12, (_, e) => 0.5 + e, 0.13)} px={px} py={py} />
        </>}
      </Panel>
    )}</Panels>
  ),

  "ill-residual-bad": () => (
    <Panels n={2}>{(b, i) => (
      <Panel {...b} title={i === 0 ? "Curvature: non-linear" : "Funnel: unequal variance"} xlab="X" ylab={i === 0 ? "Residual" : undefined}>
        {(px, py) => <>
          <line x1={px(0)} x2={px(1)} y1={py(0.5)} y2={py(0.5)} stroke={MUTED} strokeDasharray="4 3" />
          <Dots pts={i === 0
            ? points(40, 14, (u, e) => 0.5 + 1.6 * (u - 0.5) ** 2 - 0.13 + e * 0.5)
            : points(40, 15, (u, e) => 0.5 + e * (0.3 + 4 * u))} px={px} py={py} />
        </>}
      </Panel>
    )}</Panels>
  ),

  "ill-interaction": () => (
    <Panels n={2}>{(b, i) => (
      <Panel {...b} title={i === 0 ? "No interaction: parallel" : "Interaction: not parallel"} ylab={i === 0 ? "Mean response" : undefined}>
        {(px, py) => {
          const lines = i === 0 ? [[0.3, 0.6], [0.5, 0.8]] : [[0.25, 0.8], [0.7, 0.35]];
          return <>
            {lines.map((l, k) => {
              const pts: [number, number][] = [[0.2, l[0]], [0.8, l[1]]];
              return <g key={k}><path d={line(pts, px, py)} stroke={k ? ACC : BAR} strokeWidth={2} fill="none" />
                {pts.map(([u, v]) => <circle key={u} cx={px(u)} cy={py(v)} r={4} fill={k ? ACC : BAR} />)}</g>;
            })}
            <Label x={px(0.2)} y={py(0) + 14}>Level 1</Label><Label x={px(0.8)} y={py(0) + 14}>Level 2</Label>
            <Label x={px(0.97)} y={py(lines[0][1]) + 4} anchor="start" color={BAR} size={10}>A</Label>
            <Label x={px(0.97)} y={py(lines[1][1]) + 4} anchor="start" color={ACC} size={10}>B</Label>
          </>;
        }}
      </Panel>
    )}</Panels>
  ),

  "ill-influential": () => (
    <Panels n={1}>{b => (
      <Panel {...b} title="One point at an extreme X can pull the slope" xlab="X" ylab="Y">
        {(px, py) => {
          const pts = points(22, 21, (u, e) => 0.25 + 0.5 * u * 0.75 + e, 0.06).map(([u, v]) => [u * 0.7, v] as [number, number]);
          const odd: [number, number] = [0.97, 0.12];
          const without = fitLine(pts), withPt = fitLine([...pts, odd]);
          return <>
            <line x1={px(0)} x2={px(1)} y1={py(without(0))} y2={py(without(1))} stroke={BAR} strokeWidth={1.6} strokeDasharray="5 3" />
            <line x1={px(0)} x2={px(1)} y1={py(withPt(0))} y2={py(withPt(1))} stroke={ACC} strokeWidth={1.8} />
            <Dots pts={pts} px={px} py={py} />
            <circle cx={px(odd[0])} cy={py(odd[1])} r={4.5} fill={ACC} />
            <Label x={px(0.02)} y={py(0.95)} anchor="start" color={ACC} size={10}>— fit with the point</Label>
            <Label x={px(0.02)} y={py(0.87)} anchor="start" color={BAR} size={10}>- - fit without it</Label>
          </>;
        }}
      </Panel>
    )}</Panels>
  ),

  "ill-ancova": () => (
    <Panels n={2}>{(b, i) => (
      <Panel {...b} title={i === 0 ? "Parallel slopes: no interaction" : "Different slopes: interaction"} xlab="Covariate" ylab={i === 0 ? "Response" : undefined}>
        {(px, py) => [0, 1].map(g => {
          const a = i === 0 ? 0.12 + g * 0.25 : 0.3 + g * 0.05, s = i === 0 ? 0.5 : g ? 0.05 : 0.65;
          const pts = points(12, 30 + g + i * 5, (u, e) => a + s * u + e, 0.04);
          return <g key={g}>
            <line x1={px(0.03)} x2={px(0.97)} y1={py(a + s * 0.03)} y2={py(a + s * 0.97)} stroke={g ? ACC : BAR} strokeWidth={1.8} />
            <Dots pts={pts} px={px} py={py} fill={g ? ACC : BAR} r={2.4} />
          </g>;
        })}
      </Panel>
    )}</Panels>
  ),

  "ill-correlation": () => (
    <Panels n={3}>{(b, i) => (
      <Panel {...b} title={["r ≈ 0.9", "r ≈ 0", "r ≈ −0.7"][i]} xlab="X" ylab={i === 0 ? "Y" : undefined}>
        {(px, py) => <Dots r={2.3} px={px} py={py} pts={[
          points(35, 50, (u, e) => 0.1 + 0.8 * u + e, 0.06),
          points(35, 51, (_, e) => 0.5 + e, 0.2),
          points(35, 52, (u, e) => 0.85 - 0.7 * u + e, 0.13),
        ][i].map(([u, v]) => [u, Math.min(0.98, Math.max(0.02, v))] as [number, number])} />}
      </Panel>
    )}</Panels>
  ),
};

export default function Illustration({ kind }: { kind: IllustrationKind }) {
  return (
    <figure style={{ margin: "18px 0 0" }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Diagram for this card"
        style={{ display: "block", width: "100%", maxWidth: 560, background: "#fff", border: "1px solid rgba(var(--text-rgb),0.12)", fontFamily: FONT }}>
        {FIGURES[kind]()}
      </svg>
    </figure>
  );
}
