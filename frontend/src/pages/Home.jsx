import { Navigate, Link } from 'react-router-dom'

// Terrain character is a real, if informal, way Nairobians talk about estates —
// hillier ground toward Karen/Runda/Kitisuru, flatter toward the CBD and South B.
// Ordering is illustrative/relative, not surveyed data.
const TERRAIN = [
  { name: 'Runda', band: 'ridge', h: 92 },
  { name: 'Karen', band: 'ridge', h: 88 },
  { name: 'Kitisuru', band: 'ridge', h: 84 },
  { name: 'Lavington', band: 'midland', h: 66 },
  { name: 'Kileleshwa', band: 'midland', h: 60 },
  { name: 'Kilimani', band: 'midland', h: 52 },
  { name: 'Westlands', band: 'basin', h: 38 },
  { name: 'South B', band: 'basin', h: 24 },
]

function ContourRings({ className = '', tint = 'var(--moss)' }) {
  const base = 'M100,14 C132,18 156,38 168,66 C180,94 174,124 154,146 C134,168 104,180 76,172 C48,164 24,142 16,112 C8,82 18,50 42,30 C60,15 82,11 100,14 Z'
  const rings = [
    { scale: 1, opacity: 0.5, rotate: 0 },
    { scale: 0.78, opacity: 0.42, rotate: 6 },
    { scale: 0.56, opacity: 0.36, rotate: -5 },
    { scale: 0.36, opacity: 0.3, rotate: 3 },
    { scale: 0.18, opacity: 0.24, rotate: -8 },
  ]
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden="true">
      {rings.map((r, i) => (
        <g key={i} transform={`translate(100,100) scale(${r.scale}) rotate(${r.rotate}) translate(-100,-100)`}>
          <path d={base} fill="none" stroke={tint} strokeWidth="1.1" opacity={r.opacity} />
        </g>
      ))}
    </svg>
  )
}

function Home() {
  const token = localStorage.getItem('token')
  const user = JSON.parse(localStorage.getItem('user') || 'null')

  if (token) {
    return <Navigate to={user?.role === 'admin' ? '/admin' : user?.role === 'owner' ? '/owner-dashboard' : '/listings'} replace />
  }

  return (
    <main
      className="hh3-scope min-h-screen bg-[var(--paper)] text-[var(--ink)] antialiased"
      style={{
        '--ink': '#082b4c',
        '--ink-soft': '#52748e',
        '--paper': '#f4fbff',
        '--paper-2': '#e4f4fc',
        '--line': 'rgba(8,43,76,0.14)',
        '--moss': '#147bb8',
        '--moss-soft': 'rgba(20,123,184,0.12)',
        '--ochre': '#63c8f1',
        '--clay': '#1d9bdd',
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500;700&display=swap');

        .hh3-scope { font-family: 'Inter', ui-sans-serif, system-ui, sans-serif; }
        .hh3-display { font-family: 'Space Grotesk', ui-sans-serif, system-ui, sans-serif; }
        .hh3-mono { font-family: 'JetBrains Mono', ui-monospace, monospace; }

        .hh3-rise { opacity: 0; transform: translateY(12px); animation: hh3-rise-in 0.7s ease-out forwards; }
        @keyframes hh3-rise-in { to { opacity: 1; transform: translateY(0); } }

        .hh3-bar { transform: scaleY(0); transform-origin: bottom; animation: hh3-grow 0.8s cubic-bezier(.2,.7,.3,1) forwards; }
        @keyframes hh3-grow { to { transform: scaleY(1); } }

        .hh3-card { position: relative; overflow: hidden; }
        .hh3-card .hh3-card-rings { opacity: 0; transition: opacity 0.3s ease; }
        .hh3-card:hover .hh3-card-rings { opacity: 1; }

        .hh3-trail-dot {
          box-shadow: 0 0 0 4px var(--paper), 0 0 0 5px var(--line);
        }

        @media (prefers-reduced-motion: reduce) {
          .hh3-rise { opacity: 1; transform: none; animation: none; }
          .hh3-bar { transform: scaleY(1); animation: none; }
        }
      `}</style>

      {/* ---------- NAV ---------- */}
      <header className="border-b border-[var(--line)] sticky top-0 z-20 bg-[var(--paper)]/90 backdrop-blur">
        <div className="mx-auto max-w-6xl px-6 md:px-8 py-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M3 17L8 8L12 13L16 6L21 17" stroke="var(--moss)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M3 20L8 12.5L12 17L16 10.5L21 20" stroke="var(--ochre)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" opacity="0.6" />
            </svg>
            <span className="hh3-display font-semibold text-lg leading-none tracking-tight">Nyumba Link</span>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-sm text-[var(--ink-soft)]">
            <a href="#terrain" className="hover:text-[var(--ink)] transition-colors">The terrain</a>
            <a href="#marks" className="hover:text-[var(--ink)] transition-colors">Verification</a>
            <Link to="/listings" className="hover:text-[var(--ink)] transition-colors">Listings</Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link to="/login" className="text-sm text-[var(--ink-soft)] hover:text-[var(--ink)] transition-colors px-2 py-2">
              Sign in
            </Link>
            <Link
              to="/signup"
              className="text-sm font-semibold bg-[var(--ink)] text-[var(--paper)] px-4 py-2.5 rounded-md hover:bg-[var(--moss)] transition-colors"
            >
              Get started
            </Link>
          </div>
        </div>
      </header>

      {/* ---------- HERO ---------- */}
      <section className="relative overflow-hidden">
        <ContourRings className="absolute -right-24 -top-20 w-[520px] h-[520px] pointer-events-none" />
        <div className="relative mx-auto max-w-6xl px-6 md:px-8 pt-16 md:pt-24 pb-20">
          <div className="max-w-2xl">
            <div className="hh3-rise inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.2em] uppercase text-[var(--moss)] border border-[var(--moss)]/30 bg-[var(--moss-soft)] rounded-full px-3 py-1.5">
              Nairobi, contour by contour
            </div>

            <h1 className="hh3-rise hh3-display font-semibold text-5xl md:text-[3.6rem] leading-[1.05] mt-6 tracking-tight" style={{ animationDelay: '0.08s' }}>
              Every estate sits
              <br />
              on its own ground.
            </h1>

            <p className="hh3-rise text-[var(--ink-soft)] text-base md:text-lg mt-6 max-w-md leading-relaxed" style={{ animationDelay: '0.16s' }}>
              Nyumba Link maps verified listings by neighbourhood and by feel — ridge-side quiet in Karen,
              mid-slope density in Kilimani, flat and central in South B — with agents who actually reply.
            </p>

            <form
              className="hh3-rise mt-9 flex flex-col sm:flex-row gap-2 max-w-lg"
              style={{ animationDelay: '0.24s' }}
              onSubmit={(e) => e.preventDefault()}
            >
              <input
                type="text"
                placeholder="Search an estate — Kilimani, Runda, Westlands…"
                className="flex-1 bg-white border border-[var(--line)] rounded-md px-4 py-3.5 text-sm placeholder:text-[var(--ink-soft)]/70 focus:outline-none focus:ring-2 focus:ring-[var(--moss)]"
              />
              <button
                type="submit"
                className="hh3-display text-sm font-semibold bg-[var(--clay)] text-white px-6 py-3.5 rounded-md hover:brightness-105 transition whitespace-nowrap"
              >
                Search listings
              </button>
            </form>

            <div className="hh3-rise flex items-center gap-3 mt-4 text-sm text-[var(--ink-soft)]" style={{ animationDelay: '0.3s' }}>
              <Link to="/login" className="text-[var(--ink)] underline decoration-[var(--line)] underline-offset-4 hover:decoration-[var(--moss)] transition">
                Start the hunt
              </Link>
              <span className="text-[var(--line)]">·</span>
              <a href="#terrain" className="hover:text-[var(--ink)] transition">See the terrain map</a>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- TERRAIN PROFILE ---------- */}
      <section id="terrain" className="border-y border-[var(--line)] bg-[var(--paper-2)]">
        <div className="mx-auto max-w-6xl px-6 md:px-8 py-16">
          <div className="flex items-end justify-between mb-10 flex-wrap gap-3">
            <div>
              <span className="hh3-mono text-[11px] tracking-[0.15em] text-[var(--moss)] uppercase">Relative terrain, not surveyed data</span>
              <h2 className="hh3-display font-semibold text-2xl md:text-3xl mt-2 tracking-tight">Where estates sit, roughly ridge to basin.</h2>
            </div>
            <div className="flex items-center gap-4 text-[11px] hh3-mono text-[var(--ink-soft)]">
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[var(--moss)] inline-block" /> ridge</span>
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[var(--ochre)] inline-block" /> midland</span>
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[var(--clay)] inline-block" /> basin</span>
            </div>
          </div>

          <div className="flex items-end gap-3 md:gap-5 h-48">
            {TERRAIN.map((t, i) => {
              const color = t.band === 'ridge' ? 'var(--moss)' : t.band === 'midland' ? 'var(--ochre)' : 'var(--clay)'
              return (
                <div key={t.name} className="flex-1 flex flex-col items-center justify-end h-full">
                  <div
                    className="hh3-bar w-full rounded-t-md"
                    style={{ height: `${t.h}%`, background: color, opacity: 0.85, animationDelay: `${i * 0.06}s` }}
                  />
                  <span className="hh3-mono text-[10px] md:text-[11px] text-[var(--ink-soft)] mt-2 text-center leading-tight">
                    {t.name}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ---------- VERIFICATION MARKS ---------- */}
      <section id="marks" className="mx-auto max-w-6xl px-6 md:px-8 py-24">
        <div className="max-w-lg mb-14">
          <span className="hh3-mono text-[11px] tracking-[0.15em] text-[var(--moss)] uppercase">Before it goes live</span>
          <h2 className="hh3-display font-semibold text-3xl md:text-4xl mt-3 tracking-tight">Three checks every listing has to pass.</h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              title: 'Title or lease confirmed',
              body: 'We match every unit against a real title deed or lease before it appears — no ghost listings, no bait-and-switch prices.',
              icon: <path d="M6 12L10 16L18 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />,
            },
            {
              title: 'Agents who reply',
              body: 'We track response time, so the agents you message on Nyumba Link actually pick up when you reach out.',
              icon: <path d="M4 6H20V16H8L4 20V6Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />,
            },
            {
              title: 'Alerts you actually asked for',
              body: 'Save a search once and get notified the moment a matching place hits the market, before it does the rounds on WhatsApp.',
              icon: <path d="M12 4V6M6 10C6 7 8.5 5 12 5C15.5 5 18 7 18 10C18 14 20 15 20 16H4C4 15 6 14 6 10Z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />,
            },
          ].map((f) => (
            <div key={f.title} className="hh3-card rounded-xl border border-[var(--line)] bg-white p-6 hover:border-[var(--moss)]/50 hover:-translate-y-0.5 transition">
              <ContourRings className="hh3-card-rings absolute -right-10 -bottom-10 w-40 h-40 pointer-events-none" />
              <div className="relative w-11 h-11 rounded-full bg-[var(--moss-soft)] flex items-center justify-center text-[var(--moss)] mb-6">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">{f.icon}</svg>
              </div>
              <h3 className="relative text-lg font-bold">{f.title}</h3>
              <p className="relative text-sm text-[var(--ink-soft)] mt-2 leading-relaxed">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- HOW IT WORKS — TRAIL ---------- */}
      <section className="border-t border-[var(--line)] bg-[var(--paper-2)]">
        <div className="mx-auto max-w-6xl px-6 md:px-8 py-24">
          <span className="hh3-mono text-[11px] tracking-[0.15em] text-[var(--moss)] uppercase">The route</span>
          <h2 className="hh3-display font-semibold text-3xl md:text-4xl mt-3 mb-16 tracking-tight">Three waypoints to a signed lease.</h2>

          <div className="relative grid md:grid-cols-3 gap-10">
            <div className="hidden md:block absolute top-[9px] left-[8%] right-[8%] h-px border-t border-dashed border-[var(--line)]" />
            {[
              { title: 'Set your criteria', body: 'Budget, estate, bedrooms. Nyumba Link narrows the map to what actually fits your life.' },
              { title: 'Book a verified viewing', body: 'Message the agent directly and lock a time — no back-and-forth over whether the place is even still available.' },
              { title: 'Sign and move in', body: 'Read the lease terms inside the app and move forward once everything checks out.' },
            ].map((step) => (
              <div key={step.title} className="relative pt-6">
                <span className="hh3-trail-dot absolute top-0 left-0 w-2.5 h-2.5 rounded-full bg-[var(--clay)]" />
                <h3 className="font-bold">{step.title}</h3>
                <p className="text-sm text-[var(--ink-soft)] mt-2 leading-relaxed max-w-xs">{step.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- CTA ---------- */}
      <section className="mx-auto max-w-6xl px-6 md:px-8 py-24">
        <div className="relative rounded-2xl bg-[var(--ink)] text-[var(--paper)] px-8 py-12 md:py-16 overflow-hidden">
          <ContourRings className="absolute -right-16 -top-16 w-72 h-72 opacity-70" tint="var(--paper)" />
          <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
            <div>
              <h2 className="hh3-display font-semibold text-3xl md:text-4xl tracking-tight">Your next address is out there.</h2>
              <p className="text-[var(--paper)]/70 mt-3 max-w-md">Create an account and start filtering listings that are actually worth a Saturday viewing.</p>
            </div>
            <Link
              to="/signup"
              className="hh3-display text-sm font-semibold bg-[var(--ochre)] text-[#1a1305] px-6 py-3.5 rounded-md hover:brightness-110 transition whitespace-nowrap"
            >
              Create free account
            </Link>
          </div>
        </div>
      </section>

      {/* ---------- FOOTER ---------- */}
      <footer className="border-t border-[var(--line)]">
        <div className="mx-auto max-w-6xl px-6 md:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="hh3-mono text-[11px] tracking-widest text-[var(--ink-soft)] uppercase">Nyumba Link — Built in Nairobi</span>
          <div className="flex items-center gap-6 text-sm text-[var(--ink-soft)]">
            <Link to="/listings" className="hover:text-[var(--ink)] transition-colors">Listings</Link>
            <Link to="/login" className="hover:text-[var(--ink)] transition-colors">Sign in</Link>
            <Link to="/signup" className="hover:text-[var(--ink)] transition-colors">Register</Link>
          </div>
        </div>
      </footer>
    </main>
  )
}

export default Home
