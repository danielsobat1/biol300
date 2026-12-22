import Link from "next/link";

const PRACTICE = [
  {
    href: "/practice",
    symbol: "∑",
    title: "Question Generator",
    description: "Worked exam-style problems for every test in the course.",
  },
  {
    href: "/r-coding",
    symbol: "R",
    title: "R Coding Questions",
    description: "Identify any mistakes in the code or analysis.",
  },
  {
    href: "/flashcards",
    symbol: "¶",
    title: "Flashcards",
    description: "Review key terms and R commands with spaced repetition.",
  },
  {
    href: "/r-fix",
    symbol: "✎",
    title: "Fix the Code",
    description: "Edit broken R code until it works.",
  },
];

const REFERENCE = [
  {
    href: "/formula-sheet",
    symbol: "μ",
    title: "Formula Sheet",
    description: "All the key formulas organized by topic.",
  },
  {
    href: "/flowchart",
    symbol: "→",
    title: "What Test? Flowchart",
    description: "Work out which test fits your data.",
  },
  {
    href: "/pitfalls",
    symbol: "!",
    title: "Statistical Pitfalls",
    description: "Test yourself on common statistical misconceptions.",
  },
];


export default function Home() {
  return (
    <>
      <style>{`
        .card-tool {
          display: flex;
          flex-direction: column;
          text-decoration: none;
          border-radius: 2px;
          padding: 22px 24px 20px;
          background: var(--surface);
          border: 1px solid rgba(var(--text-rgb), 0.12);
          border-top: 2px solid var(--text);
          transition: border-color 0.15s, background 0.15s;
        }
        .card-tool:hover {
          border-color: rgba(var(--gold-rgb), 0.6);
          border-top-color: var(--gold);
        }
        .card-sym {
          font-family: var(--font-playfair), "Iowan Old Style", Georgia, serif;
          font-size: 22px;
          line-height: 1;
          color: var(--gold);
          margin-bottom: 14px;
        }
        .btn-primary {
          display: inline-block;
          padding: 10px 22px;
          border-radius: 2px;
          background: var(--gold);
          color: #ffffff;
          font-family: var(--font-playfair), "Iowan Old Style", Georgia, serif;
          font-size: 15px;
          font-weight: 600;
          text-decoration: none;
          transition: opacity 0.15s;
        }
        .btn-primary:hover { opacity: 0.88; }
        .btn-secondary {
          display: inline-block;
          padding: 10px 4px;
          color: rgba(var(--text-rgb), 0.7);
          font-family: var(--font-playfair), "Iowan Old Style", Georgia, serif;
          font-size: 15px;
          text-decoration: underline;
          text-decoration-color: rgba(var(--text-rgb), 0.3);
          text-underline-offset: 4px;
          transition: color 0.15s, text-decoration-color 0.15s;
        }
        .btn-secondary:hover {
          color: var(--text);
          text-decoration-color: var(--gold);
        }
        .nav-link {
          font-family: var(--font-playfair), "Iowan Old Style", Georgia, serif;
          font-size: 15px;
          color: rgba(255,255,255,0.7);
          text-decoration: none;
          padding-bottom: 2px;
          border-bottom: 1px solid transparent;
          transition: color 0.15s, border-color 0.15s;
        }
        .nav-link:hover { color: #fff; border-bottom-color: rgba(255,255,255,0.5); }
        .nav-link.primary { color: #fff; border-bottom-color: var(--gold); }
      `}</style>

      <div style={{ minHeight: "100vh", background: "var(--bg)" }}>

        {/* Nav */}
        <header>
          <div style={{ maxWidth: 1080, margin: "0 auto", padding: "0 28px", height: 60, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 3, height: 20, borderRadius: 2, background: "var(--gold)", flexShrink: 0 }} />
              <span style={{ fontSize: 17, fontWeight: 700, color: "#fff", letterSpacing: "-0.01em", fontFamily: "var(--font-playfair), \"Iowan Old Style\", Georgia, serif" }}>
                BIOL 300 <span style={{ color: "var(--gold)", fontWeight: 400 }}>Practice Hub</span>
              </span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
              <Link href="/about" className="nav-link">About</Link>
              <Link href="/start" className="nav-link primary">Practice</Link>
            </div>
          </div>
        </header>

        {/* Page header — compact, light background */}
        <section style={{ background: "var(--surface)", borderBottom: "1px solid rgba(var(--text-rgb),0.08)", padding: "32px 28px 28px" }}>
          <div style={{ maxWidth: 1080, margin: "0 auto" }}>
            <p style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.14em", color: "var(--gold)", margin: "0 0 8px" }}>
              University of British Columbia
            </p>
            <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 24, flexWrap: "wrap" }}>
              <div>
                <h1 style={{ fontSize: 28, fontWeight: 800, color: "var(--text)", letterSpacing: "-0.025em", lineHeight: 1.15, margin: 0 }}>
                  BIOL 300 Practice Hub
                </h1>
              </div>
              <div style={{ display: "flex", gap: 18, alignItems: "center", flexShrink: 0, flexWrap: "wrap" }}>
                <Link href="/start" className="btn-primary">Start practicing</Link>
                <a
                  href={`${process.env.NEXT_PUBLIC_BASE_PATH || ""}/Syllabus_BIOL300.pdf`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary"
                >
                  Course syllabus ↗
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Practice */}
        <section style={{ maxWidth: 1080, margin: "0 auto", padding: "36px 28px 0" }}>
          <p style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.14em", color: "rgba(var(--text-rgb),0.35)", margin: "0 0 8px" }}>Practice</p>
          <h2 style={{ fontSize: 20, fontWeight: 700, color: "var(--text)", letterSpacing: "-0.02em", margin: "0 0 20px" }}>Practice questions</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 16 }}>
            {PRACTICE.map((f) => (
              <Link key={f.title} href={f.href} className="card-tool">
                <div className="card-sym">
                  {f.symbol}
                </div>
                <h3 style={{ fontSize: 17, fontWeight: 600, color: "var(--text)", margin: "0 0 6px", letterSpacing: "-0.01em" }}>{f.title}</h3>
                <p style={{ fontSize: 13.5, color: "rgba(var(--text-rgb),0.55)", lineHeight: 1.55, margin: 0 }}>{f.description}</p>
              </Link>
            ))}
          </div>
        </section>

        {/* Reference */}
        <section style={{ maxWidth: 1080, margin: "0 auto", padding: "36px 28px 72px" }}>
          <p style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.14em", color: "rgba(var(--text-rgb),0.35)", margin: "0 0 8px" }}>Reference</p>
          <h2 style={{ fontSize: 20, fontWeight: 700, color: "var(--text)", letterSpacing: "-0.02em", margin: "0 0 20px" }}>Reference material</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 16 }}>
            {REFERENCE.map((f) => (
              <Link key={f.title} href={f.href} className="card-tool">
                <div className="card-sym">
                  {f.symbol}
                </div>
                <h3 style={{ fontSize: 17, fontWeight: 600, color: "var(--text)", margin: "0 0 6px", letterSpacing: "-0.01em" }}>{f.title}</h3>
                <p style={{ fontSize: 13.5, color: "rgba(var(--text-rgb),0.55)", lineHeight: 1.55, margin: 0 }}>{f.description}</p>
              </Link>
            ))}
          </div>
        </section>

        {/* Footer */}
        <footer style={{ borderTop: "1px solid rgba(var(--text-rgb),0.08)", padding: "28px", textAlign: "center" }}>
          <div style={{ display: "flex", justifyContent: "center", gap: 20, marginBottom: 12 }}>
            {[
              { href: "/practice",      label: "Practice" },
              { href: "/formula-sheet", label: "Formulas" },
              { href: "/flowchart",     label: "Flowchart" },
              { href: "/pitfalls",      label: "Pitfalls" },
              { href: "/r-coding",      label: "R Coding" },
              { href: "/flashcards",    label: "Flashcards" },
              { href: "/about",         label: "About" },
            ].map(l => (
              <Link key={l.href} href={l.href} style={{ fontSize: 12, color: "rgba(var(--text-rgb),0.4)", textDecoration: "none" }}>{l.label}</Link>
            ))}
          </div>
          <p style={{ fontSize: 11, color: "rgba(var(--text-rgb),0.25)", margin: 0 }}>
            BIOL 300 Practice Hub · University of British Columbia
          </p>
        </footer>
      </div>
    </>
  );
}
