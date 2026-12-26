export function App() {
  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand" aria-label="PULSE, The world never stops.">
          <span className="brand-mark" aria-hidden="true">
            P
          </span>
          <div>
            <h1 className="brand-name">PULSE</h1>
            <p className="brand-tagline">The world never stops.</p>
          </div>
        </div>
        <p className="platform-label">GLOBAL AWARENESS PLATFORM</p>
      </header>

      <main className="landing" aria-labelledby="landing-title">
        <div className="landing-content">
          <p className="eyebrow">
            <span className="eyebrow-mark" aria-hidden="true" />
            A clearer view of our changing world
          </p>
          <h2 id="landing-title">See the world in context.</h2>
          <p className="introduction">
            PULSE is being built to help explore meaningful events across our
            planet, with clear links to the sources behind them.
          </p>

          <div className="development-card">
            <span className="status-indicator" aria-hidden="true" />
            <div>
              <p className="status-title" role="status">
                Under development
              </p>
              <p className="status-description">
                The application foundation is underway. No live data is
                connected.
              </p>
            </div>
          </div>
        </div>
      </main>

      <footer className="footer">
        <span>PULSE</span>
        <span>Information discovery, not emergency guidance.</span>
      </footer>
    </div>
  );
}
