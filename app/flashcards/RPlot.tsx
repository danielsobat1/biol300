// Sketches of the graphs that the R flashcards draw, styled after R's own output
// (ggplot2's default grey theme, theme_minimal(), and base R graphics).
// The data are simulated to look like the course data sets (Titanic, guppies);
// a seeded generator keeps every sketch identical on each visit.

import type { RPlotKind } from "../lib/flashcardData";

// ─── DATA ───────────────────────────────────────────────────────────────────────

export function rng(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function normals(n: number, mean: number, sd: number, seed: number) {
  const r = rng(seed);
  return Array.from({ length: n }, () => {
    const u = Math.max(r(), 1e-9), v = r();
    return mean + sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  });
}

// Passenger ages: mostly adults, plus a group of children; right-skewed like the real data.
function titanicAges(n: number, mean: number, seed: number) {
  const r = rng(seed + 7);
  const adults = normals(n, mean, 12.5, seed).map(a => (r() < 0.12 ? 1 + r() * 13 : a));
  return adults.map(a => Math.round(Math.min(71, Math.max(0.5, a)) * 2) / 2);
}
const AGES_F = titanicAges(270, 29, 11);
const AGES_M = titanicAges(360, 31.5, 23);
const AGES = [...AGES_F, ...AGES_M];

// Guppies: son's attractiveness rises with father's ornamentation.
const GUPPY = (() => {
  const r = rng(5), noise = normals(36, 0, 0.32, 9);
  return Array.from({ length: 36 }, (_, i) => {
    const x = 0.05 + r() * 1.15;
    return { x, y: -0.05 + 0.98 * x + noise[i] };
  });
})();
const GUPPY_FIT = (() => {
  const n = GUPPY.length, mx = GUPPY.reduce((s, p) => s + p.x, 0) / n, my = GUPPY.reduce((s, p) => s + p.y, 0) / n;
  const b = GUPPY.reduce((s, p) => s + (p.x - mx) * (p.y - my), 0) / GUPPY.reduce((s, p) => s + (p.x - mx) ** 2, 0);
  return { a: my - b * mx, b };
})();

export function quantile(sorted: number[], q: number) {
  const pos = (sorted.length - 1) * q, lo = Math.floor(pos);
  return sorted[lo] + (sorted[Math.min(lo + 1, sorted.length - 1)] - sorted[lo]) * (pos - lo);
}

// Inverse standard normal CDF (Acklam's approximation).
export function qnorm(p: number): number {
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

function ticks(min: number, max: number, count = 5) {
  const raw = (max - min) / count, mag = 10 ** Math.floor(Math.log10(raw)), f = raw / mag;
  const step = (f >= 7.07 ? 10 : f >= 3.16 ? 5 : f >= 1.41 ? 2 : 1) * mag;
  const out: number[] = [];
  for (let v = Math.ceil(min / step - 1e-9) * step; v <= max + 1e-9; v += step) out.push(Math.round(v / step) * step);
  return out;
}
const fmt = (v: number) => String(Number(v.toFixed(6)));

// ─── FRAMES ─────────────────────────────────────────────────────────────────────

const W = 440, H = 300;
const MONO = "Helvetica, Arial, sans-serif";

interface Scale { x: (v: number) => number; y: (v: number) => number; x0: number; x1: number; y0: number; y1: number }

function scale(xd: [number, number], yd: [number, number], m: { l: number; r: number; t: number; b: number }): Scale {
  const x0 = m.l, x1 = W - m.r, y0 = H - m.b, y1 = m.t;
  return {
    x: v => x0 + ((v - xd[0]) / (xd[1] - xd[0])) * (x1 - x0),
    y: v => y0 - ((v - yd[0]) / (yd[1] - yd[0])) * (y0 - y1),
    x0, x1, y0, y1,
  };
}

// ggplot2 panel: grey (theme_grey) or white with light grid (theme_minimal).
function GGFrame({ s, xt, yt, xlab, ylab, minimal, xCats, children }: {
  s: Scale; xt: number[]; yt: number[]; xlab: string; ylab: string; minimal?: boolean;
  xCats?: { at: number; label: string }[]; children: React.ReactNode;
}) {
  const grid = minimal ? "#ebebeb" : "#ffffff";
  const mids = (t: number[]) => t.slice(1).map((v, i) => (v + t[i]) / 2);
  return (
    <g fontFamily={MONO}>
      {!minimal && <rect x={s.x0} y={s.y1} width={s.x1 - s.x0} height={s.y0 - s.y1} fill="#ebebeb" />}
      {!xCats && mids(xt).map(v => <line key={"mx" + v} x1={s.x(v)} x2={s.x(v)} y1={s.y1} y2={s.y0} stroke={grid} strokeWidth={0.5} />)}
      {mids(yt).map(v => <line key={"my" + v} x1={s.x0} x2={s.x1} y1={s.y(v)} y2={s.y(v)} stroke={grid} strokeWidth={0.5} />)}
      {(xCats ? xCats.map(c => c.at) : xt).map(v => <line key={"x" + v} x1={s.x(v)} x2={s.x(v)} y1={s.y1} y2={s.y0} stroke={grid} strokeWidth={1.1} />)}
      {yt.map(v => <line key={"y" + v} x1={s.x0} x2={s.x1} y1={s.y(v)} y2={s.y(v)} stroke={grid} strokeWidth={1.1} />)}
      {children}
      {(xCats ?? xt.map(v => ({ at: v, label: fmt(v) }))).map(c => (
        <g key={"xl" + c.at}>
          {!minimal && <line x1={s.x(c.at)} x2={s.x(c.at)} y1={s.y0} y2={s.y0 + 3} stroke="#333" />}
          <text x={s.x(c.at)} y={s.y0 + 14} textAnchor="middle" fontSize={10} fill="#4d4d4d">{c.label}</text>
        </g>
      ))}
      {yt.map(v => (
        <g key={"yl" + v}>
          {!minimal && <line x1={s.x0 - 3} x2={s.x0} y1={s.y(v)} y2={s.y(v)} stroke="#333" />}
          <text x={s.x0 - 6} y={s.y(v) + 3.5} textAnchor="end" fontSize={10} fill="#4d4d4d">{fmt(v)}</text>
        </g>
      ))}
      <text x={(s.x0 + s.x1) / 2} y={H - 8} textAnchor="middle" fontSize={12} fill="#000">{xlab}</text>
      <text transform={`translate(13 ${(s.y0 + s.y1) / 2}) rotate(-90)`} textAnchor="middle" fontSize={12} fill="#000">{ylab}</text>
    </g>
  );
}

// Base R plot: axes with outward ticks, optional box, title and labels.
function BaseFrame({ s, xt, yt, xlab, ylab, title, box = true, children }: {
  s: Scale; xt: number[]; yt: number[]; xlab: string; ylab: string; title: string; box?: boolean; children: React.ReactNode;
}) {
  const ax = box ? s.y0 : s.y0 + 6, ay = box ? s.x0 : s.x0 - 6;
  return (
    <g fontFamily={MONO} fill="none" stroke="#000">
      {children}
      {box && <rect x={s.x0} y={s.y1} width={s.x1 - s.x0} height={s.y0 - s.y1} strokeWidth={0.8} />}
      <line x1={s.x(xt[0])} x2={s.x(xt[xt.length - 1])} y1={ax} y2={ax} strokeWidth={0.8} />
      <line x1={ay} x2={ay} y1={s.y(yt[0])} y2={s.y(yt[yt.length - 1])} strokeWidth={0.8} />
      {xt.map(v => (
        <g key={"x" + v}>
          <line x1={s.x(v)} x2={s.x(v)} y1={ax} y2={ax + 5} strokeWidth={0.8} />
          <text x={s.x(v)} y={ax + 17} textAnchor="middle" fontSize={11} fill="#000" stroke="none">{fmt(v)}</text>
        </g>
      ))}
      {yt.map(v => (
        <g key={"y" + v}>
          <line x1={ay - 5} x2={ay} y1={s.y(v)} y2={s.y(v)} strokeWidth={0.8} />
          <text transform={`translate(${ay - 9} ${s.y(v)}) rotate(-90)`} textAnchor="middle" fontSize={11} fill="#000" stroke="none">{fmt(v)}</text>
        </g>
      ))}
      <text x={(s.x0 + s.x1) / 2} y={18} textAnchor="middle" fontSize={13} fontWeight={700} fill="#000" stroke="none">{title}</text>
      <text x={(s.x0 + s.x1) / 2} y={H - 6} textAnchor="middle" fontSize={12} fill="#000" stroke="none">{xlab}</text>
      <text transform={`translate(12 ${(s.y0 + s.y1) / 2}) rotate(-90)`} textAnchor="middle" fontSize={12} fill="#000" stroke="none">{ylab}</text>
    </g>
  );
}

// ─── PLOTS ──────────────────────────────────────────────────────────────────────

const GG_M = { l: 44, r: 10, t: 10, b: 36 };

function ggHistogram() {
  // geom_histogram() default: 30 bins across the data range.
  const lo = Math.min(...AGES), hi = Math.max(...AGES), w = (hi - lo) / 29;
  const counts = Array(30).fill(0);
  AGES.forEach(a => counts[Math.min(29, Math.round((a - lo) / w))]++);
  const ymax = Math.max(...counts) * 1.05;
  const s = scale([lo - w * 1.6, hi + w * 1.6], [0, ymax], GG_M);
  return (
    <GGFrame s={s} xt={ticks(0, 70, 4)} yt={ticks(0, ymax, 4)} xlab="age" ylab="count">
      {counts.map((c, i) => { const x = lo + (i - 0.5) * w; return <rect key={i} x={s.x(x)} y={s.y(c)} width={s.x(x + w) - s.x(x)} height={s.y(0) - s.y(c)} fill="#595959" />; })}
    </GGFrame>
  );
}

function ggBar() {
  const data = [{ label: "female", n: 462 }, { label: "male", n: 851 }];
  const s = scale([0.4, 2.6], [0, 851 * 1.05], GG_M);
  return (
    <GGFrame s={s} xt={[]} yt={ticks(0, 851 * 1.05, 4)} xlab="sex" ylab="count" xCats={data.map((d, i) => ({ at: i + 1, label: d.label }))}>
      {data.map((d, i) => <rect key={d.label} x={s.x(i + 0.55)} y={s.y(d.n)} width={s.x(1.45) - s.x(0.55)} height={s.y(0) - s.y(d.n)} fill="#595959" />)}
    </GGFrame>
  );
}

function ggBoxplot() {
  const groups = [{ label: "female", v: AGES_F }, { label: "male", v: AGES_M }];
  const s = scale([0.4, 2.6], [-3, 74], GG_M);
  return (
    <GGFrame s={s} xt={[]} yt={ticks(0, 74, 4)} xlab="sex" ylab="age" xCats={groups.map((g, i) => ({ at: i + 1, label: g.label }))}>
      {groups.map((g, i) => {
        const v = [...g.v].sort((a, b) => a - b);
        const q1 = quantile(v, 0.25), med = quantile(v, 0.5), q3 = quantile(v, 0.75), iqr = q3 - q1;
        const inside = v.filter(a => a >= q1 - 1.5 * iqr && a <= q3 + 1.5 * iqr);
        const lo = inside[0], hi = inside[inside.length - 1];
        const cx = s.x(i + 1), half = (s.x(1.375) - s.x(1));
        return (
          <g key={g.label} stroke="#333" strokeWidth={0.9}>
            <line x1={cx} x2={cx} y1={s.y(hi)} y2={s.y(q3)} />
            <line x1={cx} x2={cx} y1={s.y(q1)} y2={s.y(lo)} />
            <rect x={cx - half} y={s.y(q3)} width={half * 2} height={s.y(q1) - s.y(q3)} fill="#fff" />
            <line x1={cx - half} x2={cx + half} y1={s.y(med)} y2={s.y(med)} strokeWidth={1.8} />
            {v.filter(a => a < lo || a > hi).map((a, j) => <circle key={j} cx={cx} cy={s.y(a)} r={1.8} fill="#000" stroke="none" />)}
          </g>
        );
      })}
    </GGFrame>
  );
}

function ggScatter(minimal: boolean) {
  const s = scale([0, 1.25], [-0.6, 1.9], GG_M);
  return (
    <GGFrame s={s} xt={ticks(0, 1.25, 5)} yt={ticks(-0.6, 1.9, 5)} minimal={minimal}
      xlab={minimal ? "Father's ornamentation" : "fatherOrnamentation"} ylab={minimal ? "Son's attractiveness" : "sonAttractiveness"}>
      {GUPPY.map((p, i) => <circle key={i} cx={s.x(p.x)} cy={s.y(p.y)} r={2.2} fill="#000" />)}
    </GGFrame>
  );
}

function baseHist() {
  // hist() default breaks: Sturges' rule with "pretty" boundaries (here 0, 10, ..., 80).
  const breaks = ticks(0, Math.max(...AGES), 7);
  const counts = breaks.slice(1).map((b, i) => AGES.filter(a => (i === 0 ? a >= breaks[i] : a > breaks[i]) && a <= b).length);
  const ymax = Math.max(...counts);
  const yt = ticks(0, ymax, 4);
  const s = scale([breaks[0] - 3, breaks[breaks.length - 1] + 3], [0, yt[yt.length - 1] * 1.04], { l: 50, r: 14, t: 30, b: 44 });
  return (
    <BaseFrame s={s} xt={breaks.filter((_, i) => i % 2 === 0)} yt={yt} box={false} title="Histogram of titanicData$age" xlab="titanicData$age" ylab="Frequency">
      {counts.map((c, i) => <rect key={i} x={s.x(breaks[i])} y={s.y(c)} width={s.x(breaks[i + 1]) - s.x(breaks[i])} height={s.y(0) - s.y(c)} fill="#fff" stroke="#000" strokeWidth={0.8} />)}
    </BaseFrame>
  );
}

function qqPlot() {
  const v = [...AGES].sort((a, b) => a - b), n = v.length;
  const pts = v.map((y, i) => ({ x: qnorm((i + 1 - 0.5) / n), y }));
  const s = scale([-3.3, 3.3], [-4, 75], { l: 50, r: 14, t: 30, b: 44 });
  return (
    <BaseFrame s={s} xt={[-3, -2, -1, 0, 1, 2, 3]} yt={[0, 20, 40, 60]} title="Normal Q-Q Plot" xlab="Theoretical Quantiles" ylab="Sample Quantiles">
      {pts.filter((_, i) => i % 2 === 0).map((p, i) => <circle key={i} cx={s.x(p.x)} cy={s.y(p.y)} r={2.4} strokeWidth={0.7} />)}
    </BaseFrame>
  );
}

function residualPlot() {
  const res = GUPPY.map(p => ({ x: p.x, y: p.y - (GUPPY_FIT.a + GUPPY_FIT.b * p.x) }));
  const ext = Math.max(...res.map(r => Math.abs(r.y))) * 1.08;
  const s = scale([0, 1.25], [-ext, ext], { l: 50, r: 14, t: 30, b: 44 });
  return (
    <BaseFrame s={s} xt={ticks(0, 1.2, 6)} yt={ticks(-ext, ext, 4)} title="" xlab="fatherOrnamentation" ylab="residuals(guppyRegression)">
      {res.map((p, i) => <circle key={i} cx={s.x(p.x)} cy={s.y(p.y)} r={2.6} strokeWidth={0.8} />)}
    </BaseFrame>
  );
}

function mosaic() {
  // Rows of the table (sex) split left-right; columns (survive) split top-bottom.
  const rows = [{ label: "female", died: 154, survived: 308 }, { label: "male", died: 709, survived: 142 }];
  const total = rows.reduce((t, r) => t + r.died + r.survived, 0);
  const x0 = 50, x1 = W - 20, y0 = 40, y1 = H - 30, gap = 6;
  const width = x1 - x0 - gap;
  let x = x0;
  return (
    <g fontFamily={MONO} fontSize={12}>
      <text x={W / 2} y={18} textAnchor="middle" fontSize={13} fontWeight={700}>sex_survive_table</text>
      {rows.map(r => {
        const n = r.died + r.survived, w = (n / total) * width;
        const h = y1 - y0 - gap, hd = (r.died / n) * h;
        const g = (
          <g key={r.label}>
            <text x={x + w / 2} y={y0 - 6} textAnchor="middle">{r.label}</text>
            <rect x={x} y={y0} width={w} height={hd} fill="#fff" stroke="#000" strokeWidth={0.8} />
            <rect x={x} y={y0 + hd + gap} width={w} height={h - hd} fill="#fff" stroke="#000" strokeWidth={0.8} />
          </g>
        );
        x += w + gap;
        return g;
      })}
      {(() => {
        const r = rows[0], h = y1 - y0 - gap, hd = (r.died / (r.died + r.survived)) * h;
        return (
          <>
            <text transform={`translate(${x0 - 8} ${y0 + hd / 2}) rotate(-90)`} textAnchor="middle">died</text>
            <text transform={`translate(${x0 - 8} ${y0 + hd + gap + (h - hd) / 2}) rotate(-90)`} textAnchor="middle">survived</text>
          </>
        );
      })()}
    </g>
  );
}

const DRAW: Record<RPlotKind, () => React.ReactNode> = {
  "gg-histogram": ggHistogram,
  "gg-bar": ggBar,
  "gg-boxplot": ggBoxplot,
  "gg-scatter": () => ggScatter(false),
  "gg-scatter-minimal": () => ggScatter(true),
  "base-hist": baseHist,
  "qqnorm": qqPlot,
  "mosaic": mosaic,
  "residual": residualPlot,
};

export default function RPlot({ kind }: { kind: RPlotKind }) {
  return (
    <figure style={{ margin: "16px 0 0" }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Sketch of the ${kind} output`}
        style={{ display: "block", width: "100%", maxWidth: 460, background: "#fff", border: "1px solid rgba(var(--text-rgb),0.12)" }}>
        {DRAW[kind]()}
      </svg>
      <figcaption style={{ marginTop: 6, fontSize: 12, color: "rgba(var(--text-rgb),0.45)" }}>
        What this code draws (sketch with simulated data)
      </figcaption>
    </figure>
  );
}
