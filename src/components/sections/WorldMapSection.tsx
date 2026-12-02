'use client';

import { useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import { SectionHeading } from './SectionHeading';
import { Modal } from '@/components/ui/animated-modal';
import { drawLandRing, loadLandRings } from '@/lib/world-map';

const CITY_SPECS = {
  TORONTO: [
    {
      nodeId: 'NODE_01',
      role: 'Derivatives Specialist',
      company: 'CIBC Mellon',
      duration: '2025.07',
      directive: 'Responsible for automated data processing, transaction capture, system reconciliation, and anomaly monitoring of daily derivative transactions, ensuring that millions of transactions are processed within T+0 time, meeting the timeliness and compliance requirements of exchanges and regulators.'
    },
    {
      nodeId: 'NODE_03',
      role: 'Co-Founder',
      company: 'Campus Eats',
      duration: '2023.09',
      directive: "Co-founded and led a team of 15+ tech and business professionals to create Campus Eats, providing students with over 5 new dining options and reducing costs by 30%. Successfully accepted into the University of Toronto's incubator program, and conducted market research on over 50 restaurants and 500+ students, developing a business plan and a 5-year cash flow analysis."
    },
    {
      nodeId: 'NODE_02',
      role: 'Performance Test Analyst',
      company: 'CIBC',
      duration: '2022.09',
      directive: 'Built and maintained an automated testing framework, integrating it into the CI/CD pipeline to significantly reduce manual testing workload. Participated in API performance analysis and microservice architecture optimization for enterprise-level banking systems, conduct stress testing and throughput analysis, identify performance bottlenecks, and collaborate with the development team to perform system tuning.'
    }
  ],
  NEWCASTLE: [
    {
      nodeId: 'NODE_04',
      role: 'Student Intern',
      company: 'Greaves West & Ayre',
      duration: '2015.07',
      directive: 'Experienced in most financial, business departments and spending time as a proactive IT supporter. Responsible for import and sort data using Xero, Sage, while giving quality advice to our clients.'
    }
  ],
  BEIJING: [
    {
      nodeId: 'NODE_05',
      role: 'Business Analyst',
      company: 'Digital China',
      duration: '2026.01',
      directive: 'Conducted requirements analysis and research, design business processes, prepare requirement documentation, oversee development quality and issue tracking, and produce system documentation such as user manuals.'
    }
  ]
};

type CityName = keyof typeof CITY_SPECS;

const CITIES = [
  { name: 'TORONTO', lat: 43.6532, lng: -79.3832 },
  { name: 'NEWCASTLE', lat: 54.9783, lng: -1.6178 },
  { name: 'BEIJING', lat: 39.9042, lng: 116.4074 },
] as const;

const TIMELINE = CITIES
  .flatMap(({ name: city }) => CITY_SPECS[city].map(experience => ({ ...experience, city })))
  .sort((a, b) => b.duration.localeCompare(a.duration));

function CityButton({ city, lat, lng, onClick }: { city: CityName; lat: number; lng: number; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={city[0] + city.slice(1).toLowerCase()}
      aria-haspopup="dialog"
      onClick={onClick}
      className="group/pin absolute top-[var(--city-y)] left-[var(--city-x)] grid size-11 -translate-x-1/2 -translate-y-1/2 cursor-pointer place-items-center rounded-sm text-accent hover:z-10 hover:text-accent-soft focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-accent"
      style={{
        '--city-x': ((lng + 180) / 360) * 100 + '%',
        '--city-y': ((90 - lat) / 180) * 100 + '%',
      } as CSSProperties}
    >
      <span aria-hidden="true" className="drop-shadow-[0_0_5px_currentColor] motion-safe:animate-[map-pin-pulse_1.6s_ease-in-out_infinite]">
        <span className="block h-2 w-2.5 bg-current [clip-path:polygon(0_0,100%_0,50%_100%)]" />
      </span>
      <span
        aria-hidden="true"
        className="pointer-events-none invisible absolute bottom-[calc(50%+0.5rem)] left-1/2 -translate-x-1/2 whitespace-nowrap border border-accent/30 bg-portfolio-panel px-2 py-1 font-sans text-[10px] tracking-widest text-accent opacity-0 group-hover/pin:visible group-hover/pin:opacity-100 group-focus-visible/pin:visible group-focus-visible/pin:opacity-100 motion-safe:translate-y-1 motion-safe:transition-[opacity,translate,visibility] motion-safe:group-hover/pin:-translate-y-1 motion-safe:group-focus-visible/pin:-translate-y-1"
      >
        {city}
      </span>
    </button>
  );
}

export function WorldMapSection() {
  const [selectedCity, setSelectedCity] = useState<CityName | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const panelTitleId = useId();
  const panelCityId = useId();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const compact = window.matchMedia('(width < 48rem)');
    let cancelled = false;
    let painted = false;
    const paintMap = () => {
      if (compact.matches || painted) return;
      void loadLandRings().then((rings) => {
        if (cancelled || compact.matches || painted) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        painted = true;
        ctx.fillStyle = 'rgba(158, 104, 232, 0.15)';
        ctx.strokeStyle = 'rgba(180, 131, 246, 0.44)';

        for (const ring of rings) {
          if (ring.every(([, lat]) => lat < -60)) continue;
          drawLandRing(ctx, ring, true);
        }
      }).catch(() => {
        // City controls are rendered independently of the map.
      });
    };

    const onLayoutChange = () => {
      if (compact.matches) setSelectedCity(null);
      else paintMap();
    };
    paintMap();
    compact.addEventListener('change', onLayoutChange);
    return () => {
      cancelled = true;
      compact.removeEventListener('change', onLayoutChange);
    };
  }, []);

  return (
    <section id="world-map" aria-labelledby="experience-heading" className="portfolio-section portfolio-screen">
      <div className="portfolio-container">
        <SectionHeading id="experience-heading" title="WORK_EXPERIENCE" detail="Professional timeline" />

        <div className="experience-map portfolio-panel">
          <div className="relative mx-auto aspect-[2/1] w-full max-w-4xl" aria-label="Experience by city" role="group">
            <canvas ref={canvasRef} width={2048} height={1024} className="size-full" aria-hidden="true" />
            {CITIES.map(({ name, lat, lng }) => (
              <CityButton key={name} city={name} lat={lat} lng={lng} onClick={() => setSelectedCity(name)} />
            ))}
          </div>
        </div>

        <ol className="experience-timeline space-y-6 border-l border-accent/35 pl-4" aria-label="Experience by date">
          {TIMELINE.map(({ nodeId, role, company, city, duration, directive }) => (
            <li key={nodeId} className="relative">
              <span aria-hidden="true" className="absolute top-1.5 -left-5 size-2 rounded-full bg-accent" />
              <p className="flex flex-wrap items-center gap-x-2 text-xs tracking-wide text-accent-soft">
                <time dateTime={duration.replace('.', '-')}>{duration}</time>
                <span aria-hidden="true">·</span>
                <span>{city}</span>
              </p>
              <h3 className="mt-1 text-xl leading-tight font-bold">{role}</h3>
              <p className="mt-1 text-sm font-semibold text-accent-soft">{company}</p>
              <p className="mt-2 text-sm leading-relaxed text-portfolio-muted">{directive}</p>
            </li>
          ))}
        </ol>
      </div>

      {selectedCity && (
        <Modal
          placement="right"
          labelledBy={panelTitleId + ' ' + panelCityId}
          closeLabel="Close city experience"
          className="h-full sm:max-w-[450px]"
          onClose={() => setSelectedCity(null)}
        >
          <div className="px-6 py-8 text-left sm:px-8">
            <header className="mb-12 pr-12">
              <h3 id={panelTitleId} className="text-[2.125rem] font-bold tracking-[0.1em] text-accent">
                MISSION_SPECS
              </h3>
              <p id={panelCityId} className="mt-1 text-[10px] tracking-widest text-accent/60">LOCATION: {selectedCity}</p>
            </header>
            <div className="space-y-16">
              {CITY_SPECS[selectedCity].map(({ nodeId, role, company, duration, directive }, index) => (
                <article key={nodeId} className="space-y-8">
                  {index > 0 && <div className="h-px bg-accent/10" />}
                  <div>
                    <p className="text-[10px] tracking-[0.2em] text-accent/60">NODE_ID: {nodeId}</p>
                    <h4 className="mt-2 text-[1.625rem] font-bold tracking-wide text-white uppercase">{role}</h4>
                    <p className="mt-1 text-sm font-medium text-accent/80">{company}</p>
                  </div>
                  <div>
                    <p className="text-[10px] tracking-[0.2em] text-accent/60">STARTED AT</p>
                    <p className="mt-2 text-lg text-accent">{duration}</p>
                  </div>
                  <div className="border-l-2 border-accent bg-accent/5 p-6">
                    <h5 className="text-xs tracking-[0.2em] text-accent">CORE_DIRECTIVE</h5>
                    <p className="mt-3 text-sm leading-relaxed text-neutral-300">{directive}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </Modal>
      )}
    </section>
  );
}
