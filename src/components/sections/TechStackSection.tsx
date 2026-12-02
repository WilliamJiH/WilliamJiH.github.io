import { SectionHeading } from './SectionHeading';

const GROUPS = [
  { title: 'Frontend', items: [['RE', 'React JS'], ['TS', 'TypeScript'], ['NX', 'Next JS'], ['TW', 'Tailwind CSS'], ['FG', 'Figma']] },
  { title: 'Engineering', items: [['PY', 'Python v3'], ['JV', 'Java'], ['C++', 'C++'], ['GT', 'Git'], ['PM', 'Postman']] },
  { title: 'Infrastructure', items: [['FB', 'Firebase'], ['MY', 'MySQL'], ['AWS', 'AWS Cloud'], ['DK', 'Docker'], ['LX', 'Linux']] },
  { title: 'AI tooling', items: [['CX', 'Codex'], ['CL', 'Claude'], ['GM', 'Gemini'], ['CU', 'Cursor'], ['OC', 'Open Claw']] },
] as const;

export function TechStackSection() {
  const total = GROUPS.reduce((count, group) => count + group.items.length, 0);
  return (
    <section id="tech-stack" className="portfolio-section portfolio-screen" aria-labelledby="tech-heading">
      <div className="portfolio-container">
        <SectionHeading id="tech-heading" title="TECH_STACKS" detail={total + ' technologies / ' + GROUPS.length + ' domains'} />
        <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 lg:grid-cols-4">
          {GROUPS.map(({title, items}) => (
            <div key={title} className="portfolio-panel tech-panel">
              <h3>{title}</h3>
              <ul>
                {items.map(([symbol, tech]) => (
                  <li key={tech}><span aria-hidden="true">{symbol}</span>{tech}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
