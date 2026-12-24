import '../assets/css/home.css';
import { FeatureCard } from '../components/card/feature-card';
import { Hero } from '../components/ui/hero';
import { QuickStat } from '../components/ui/quick-stat';

const HIGHLIGHTS = [
  {
    tag: 'Live Leaderboard',
    title: 'Real-Time Statistics',
    description:
      'Track cumulative high-point totals, stage placements, and fleet rankings as boats cross the finish line.',
    to: '/statistics',
    cta: 'View Statistics',
    boxClass: 'has-background-info-light',
  },
  {
    tag: 'Race Schedule',
    title: 'Stages & Courses',
    description:
      'Follow upcoming heats, semifinals, and finals with scheduled start windows, ports, and nautical distances.',
    to: '/stages',
    cta: 'Explore Stages',
    boxClass: 'has-background-link-light',
  },
  {
    tag: 'Fleet Registry',
    title: 'Ships, Clubs & Skippers',
    description:
      'Browse registered yachts by class category, inspect club crews, and review skipper and sponsor profiles.',
    to: '/crews',
    cta: 'Browse Fleet',
    boxClass: 'has-background-info-light',
  },
];

const QUICK_STATS = [
  { label: 'Scoring Format', value: 'High-Point' },
  { label: 'Timing Precision', value: '0.001s' },
  { label: 'Course Tracking', value: 'Nautical Miles' },
  { label: 'Stage Types', value: 'Heat • Semi • Final' },
];

export function Home() {
  return (
    <div>
      <Hero />

      {/* Quick Telemetry Strip */}
      <section className="section py-5 px-0">
        <div className="columns is-multiline is-mobile">
          {QUICK_STATS.map((stat, i) => (
            <QuickStat key={stat.label ?? i}
              label={stat.label}
              value={stat.value}
            />
          ))}
        </div>
      </section>

      {/* Feature Cards */}
      <section className="section pt-3 pb-6 px-0">
        <div className="mb-5">
          <h2 className="title is-3 has-text-link-dark mb-2">Championship Overview</h2>
          <p className="subtitle is-6 has-text-info-dark">
            Jump straight into standings, stage schedules, or registered ships and clubs.
          </p>
        </div>

        <div className="columns is-multiline">
          {HIGHLIGHTS.map((item) => (
            <FeatureCard
              key={item.title}
              tag={item.tag}
              title={item.title}
              description={item.description}
              cta={item.cta}
              to={item.to}
              boxClass={item.boxClass}
            />
          ))}
        </div>
      </section>
    </div>
  );
}

export default Home;
