import '../assets/css/home.css';
import { FeatureCard } from '../components/card/feature-card';
import { Hero } from '../components/ui/hero';
import { QuickStat } from '../components/ui/quick-stat';

const HIGHLIGHTS = [
  {
    tag: 'Standings',
    title: 'Statistics & Forecast',
    description: 'Points, podium rates, and projected rankings.',
    to: '/statistics',
    cta: 'View Statistics',
    boxClass: 'has-background-info-light',
  },
  {
    tag: 'Schedule',
    title: 'Stages & Courses',
    description: 'Heats, semifinals, finals, and port distances.',
    to: '/stages',
    cta: 'Explore Stages',
    boxClass: 'has-background-link-light',
  },
  {
    tag: 'Fleet',
    title: 'Ships, Clubs & Crews',
    description: 'Registered boats, skippers, crews, and sponsors.',
    to: '/crews',
    cta: 'Browse Fleet',
    boxClass: 'has-background-info-light',
  },
];

const QUICK_STATS = [
  { label: 'Scoring', value: 'High-Point' },
  { label: 'Timing', value: '0.001s' },
  { label: 'Distances', value: 'Nautical Miles' },
  { label: 'Stages', value: 'Heat • Semi • Final' },
];

export function Home() {
  return (
    <div>
      <Hero />

      <section className="section py-5 px-0">
        <div className="columns is-multiline is-mobile">
          {QUICK_STATS.map((stat, i) => (
            <QuickStat
              key={stat.label ?? i}
              label={stat.label}
              value={stat.value}
            />
          ))}
        </div>
      </section>

      <section className="section pt-3 pb-6 px-0">
        <div className="mb-5">
          <h2 className="title is-3 has-text-link-dark mb-2">Championship Overview</h2>
          <p className="subtitle is-6 has-text-info-dark">
            Access standings, schedules, and fleet records.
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
