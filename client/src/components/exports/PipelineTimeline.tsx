import { useEffect, useRef } from 'react';
import { PIPELINE_STEPS } from '../../lib/exportContent';
import { usePrefersReducedMotion } from '../../lib/hooks';
import { gsap } from '../../lib/gsap';

/**
 * Three-step export & quality-assurance pipeline. A scrubbed gold rail fills as
 * the section passes through the viewport while each step whips in from below
 * with its own fast progress bar.
 */
export function PipelineTimeline() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduceMotion = usePrefersReducedMotion();

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reduceMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-pipeline-rail]',
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: { trigger: section, start: 'top 78%', end: 'bottom 64%', scrub: 0.4 },
        },
      );

      gsap.from('[data-pipeline-step]', {
        opacity: 0,
        y: 34,
        duration: 0.45,
        ease: 'power4.out',
        stagger: 0.08,
        immediateRender: false,
        scrollTrigger: { trigger: section, start: 'top 76%', once: true },
      });

      gsap.from('[data-pipeline-bar]', {
        scaleX: 0,
        duration: 0.45,
        ease: 'power4.out',
        stagger: 0.1,
        immediateRender: false,
        scrollTrigger: { trigger: section, start: 'top 70%', once: true },
      });
    }, section);

    return () => ctx.revert();
  }, [reduceMotion]);

  return (
    <section
      ref={sectionRef}
      id="pipeline"
      className="relative scroll-mt-24 bg-obsidian-900 px-5 py-24 lg:px-14 lg:py-32"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-metal-500/30 to-transparent" />

      <div className="relative mx-auto max-w-content">
        <div className="max-w-3xl">
          <p className="kicker text-metal-400">Quality assurance</p>
          <h2 className="mt-4 font-serif text-[clamp(1.9rem,4.4vw,3.1rem)] leading-[1.04] text-porcelain-100">
            Three controlled stages between the farm and the vessel.
          </h2>
        </div>

        {/* Scrubbed rail */}
        <div className="mt-12 hidden h-px w-full bg-porcelain-100/[0.12] lg:block">
          <span
            data-pipeline-rail
            className="block h-full origin-left bg-[linear-gradient(90deg,#8E6C33,#D4AF37)]"
          />
        </div>

        <ol className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-3 lg:gap-6">
          {PIPELINE_STEPS.map((step) => (
            <li
              key={step.index}
              data-pipeline-step
              className="flex flex-col rounded-[4px] border border-porcelain-100/10 bg-[linear-gradient(170deg,rgba(13,40,30,0.45),rgba(7,9,8,0.75))] p-6"
            >
              <div className="flex items-baseline justify-between">
                <span className="font-serif text-[40px] leading-none text-metal-500/70">{step.index}</span>
                <span className="font-sans text-[9.5px] uppercase tracking-[0.2em] text-porcelain-400/[0.45]">
                  Stage {step.index} of 03
                </span>
              </div>

              <h3 className="mt-5 font-serif text-[21px] leading-snug text-porcelain-100">{step.title}</h3>
              <p className="mt-3 font-sans text-[12.5px] leading-[1.8] text-porcelain-300/60">{step.summary}</p>

              <ul className="mt-5 flex flex-col gap-2">
                {step.checks.map((check) => (
                  <li key={check} className="flex items-center gap-2.5">
                    <span className="h-1 w-1 shrink-0 rounded-full bg-metal-500" />
                    <span className="font-sans text-[11.5px] text-porcelain-200/70">{check}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-auto pt-6">
                <span className="block h-px w-full bg-porcelain-100/[0.12]">
                  <span data-pipeline-bar className="block h-full origin-left bg-metal-500" />
                </span>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
