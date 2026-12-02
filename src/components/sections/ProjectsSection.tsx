'use client';

import React, { forwardRef, useId, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { useClickSound } from '@/hooks/use-click-sound';
import { SectionHeading } from './SectionHeading';
import { PROJECT_CARDS } from '@/constants/projects';
import { SectionProps, ProjectCard } from '@/types';

import { Modal } from '@/components/ui/animated-modal';

function ProjectArt({ category }: { category: string }) {
  return (
    <div className="project-art" aria-hidden="true">
      <svg viewBox="0 0 210 130" fill="none" stroke="currentColor" strokeWidth="1.15" strokeLinejoin="round">
        {category === 'Food Delivery Platform' ? (
          <>
            <rect x="66" y="5" width="78" height="120" rx="12" />
            <path d="M89 16h32M76 36h58m-58 14h58m-58 42h58m-41 20h24M53 51 20 79m142-27 30-18m-30 56 30 14" />
            <path d="M76 54h22v25H76zm28 0h30v25h-30zM76 88h58v14H76z" />
            <circle cx="20" cy="79" r="5" /><circle cx="192" cy="34" r="5" /><circle cx="192" cy="104" r="5" />
          </>
        ) : (
          <>
            <rect x="14" y="14" width="182" height="102" rx="4" />
            <path d="M14 31h182M24 22h4m4 0h4m4 0h4" />
            {category === 'Financial Platform' ? (
              <>
                <path d="M28 45h55m-55 8h38m-38 42 25-17 19 8 24-25 23 11 25-26 37 10M28 102h152" />
                <circle cx="162" cy="80" r="14" />
                <path d="M162 70v20m5-15h-7q-6 0-4 4l9 3q4 3-2 4h-7" />
              </>
            ) : (
              <>
                <path d="M27 47h71m-71 11h52m-52 11h42m-42 17h32m-32 8h32" />
                <circle cx="143" cy="71" r="31" />
                <ellipse cx="143" cy="71" rx="13" ry="31" />
                <ellipse cx="143" cy="71" rx="31" ry="10" />
                <path d="M143 40v62m-31-31h62" />
              </>
            )}
          </>
        )}
      </svg>
    </div>
  );
}
const ProjectBox: React.FC<{ card: ProjectCard }> = ({ card }) => {
  const [open, setOpen] = useState(false);
  const titleId = useId();
  const playClick = useClickSound(0.2);
  return (
    <article className="portfolio-panel flex h-full flex-col motion-safe:transition-colors hover:border-accent/40">
      <ProjectArt category={card.category} />
      <div className="flex flex-1 flex-col p-5 sm:p-[1.375rem]">
        <p className="text-[10px] tracking-widest uppercase text-accent">{card.category}</p>
        <h3 className="mt-1.5 text-2xl font-bold tracking-tight text-white">{card.title}</h3>
        <p className="mt-2 flex-1 text-[.9375rem] leading-relaxed text-portfolio-muted">{card.shortDescription}</p>
        <div className="mt-5">
          <button type="button" aria-haspopup="dialog" aria-label={`View project details for ${card.title}`}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 border-b border-accent/30 text-[11px] tracking-wide text-accent-soft hover:border-accent hover:text-white focus-visible:outline-2 focus-visible:outline-accent"
            onClick={() => { playClick(); setOpen(true); }}>
            EXPLORE_CORE_SYSTEM <ArrowUpRight size={12} aria-hidden="true" />
          </button>
          {open && (
            <Modal placement="project" className="max-w-5xl" labelledBy={titleId} closeLabel="Close project details" onClose={() => setOpen(false)}>
                <div className="py-10">
                  <div className="flex flex-col items-center mb-10 px-6 text-center">
                    <div className="w-16 h-1 bg-accent mb-6 shadow-[0_0_15px_rgba(177,124,255,0.8)]" />
                    <h4 id={titleId} className="text-[2.625rem] md:text-[3.375rem] font-bold text-white mb-4 uppercase tracking-tighter">
                      {card.title}
                    </h4>
                    <div className="flex flex-wrap justify-center items-center gap-4">
                      <span className="text-accent text-xs tracking-[0.3em] uppercase border border-accent/30 px-3 py-1.5 bg-accent/10">
                        {card.category}
                      </span>
                      {card.titleAction && (
                        <div className="flex items-center">
                          {card.titleAction}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="prose prose-invert max-w-none px-6 md:px-16 lg:px-24">
                    <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-accent/20 to-transparent mb-12" />
                    {card.content}
                    <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-accent/20 to-transparent mt-12" />
                  </div>
                </div>
            </Modal>
          )}
        </div>
      </div>
    </article>
  );
};

export const ProjectsSection = forwardRef<HTMLElement, SectionProps>(
  ({ className = '', id = 'projects-section' }, ref) => {
    const reduceMotion = useReducedMotion();
    return (
      <section
        id={id}
        ref={ref}
        className={`portfolio-section portfolio-screen ${className}`}
        aria-labelledby="projects-heading"
      >
        <div className="portfolio-container">
          <SectionHeading id="projects-heading" title="SELECTED_PROJECTS" detail={PROJECT_CARDS.length + ' featured projects'} />
          <div className="grid grid-cols-1 gap-[1.125rem] md:grid-cols-2 lg:grid-cols-3">
            {PROJECT_CARDS.map((card, index) => (
              <motion.div
                key={card.title}
                initial={reduceMotion ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={reduceMotion ? { duration: 0 } : { duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <ProjectBox card={card} />
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    );
  }
);

ProjectsSection.displayName = 'ProjectsSection';
