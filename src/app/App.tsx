import { GlobeView } from "./globe/GlobeView";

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

      <main className="globe-main" aria-labelledby="globe-title">
        <div className="globe-intro">
          <p className="eyebrow">
            <span className="eyebrow-mark" aria-hidden="true" />
            A clearer view of our changing world
          </p>
          <h2 id="globe-title">See the world in context.</h2>
          <p className="introduction">
            Explore a neutral view of Earth. Event data is not connected yet.
          </p>
        </div>
        <GlobeView />
      </main>

      <footer className="footer">
        <span>PULSE</span>
        <span>Information discovery, not emergency guidance.</span>
      </footer>
    </div>
  );
}
