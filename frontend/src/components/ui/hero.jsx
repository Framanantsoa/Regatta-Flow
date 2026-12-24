import { Button } from "./button";

export function Hero() {
  return (
    <section className="hero rf-hero-sea py-6 px-4 py-7-desktop px-6-desktop">
      <div className="rf-hero-backdrop" aria-hidden="true"></div>

      <div className="container is-max-desktop rf-hero-content has-text-centered">
        <div className="rf-badge mb-5">
          <span className="rf-pulse-dot" aria-hidden="true"></span>
          <span>Regatta Management</span>
        </div>

        <h1 className="title rf-hero-title has-text-white mb-4">
          Every Stage. Every Crossing.
          <span className="rf-gradient-text is-block mt-1">
            Live Regatta Standings.
          </span>
        </h1>

        <p className="subtitle rf-hero-subtitle mx-auto mb-6">
          Track leaderboards, stages, race times, and fleets in one place.
        </p>

        <div className="buttons rf-hero-buttons is-centered">
          <Button to="/statistics" variant="infoLink">
            View Statistics
          </Button>

          <Button to="/stages" variant="lightOutlined">
            Upcoming Stages
          </Button>
        </div>
      </div>
    </section>
  );
}
