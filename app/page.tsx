'use client'

import { Pipeline, VentureList } from '@/app/components/Pipeline'
import { PlaybookDiagram, PhaseGlyph } from '@/app/components/PlaybookDiagram'
import { Reveal } from '@/app/components/Reveal'
import {
  activeVentures,
  archivedVentures,
  getVenturesByTrack,
  stageConfig,
  trackConfig,
} from '@/app/data/ventures'
import { buttonVariants } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { outbound, trackOutbound, trackRoute } from '@/lib/links'
import { cn } from '@/lib/utils'
import { ArrowRight, ArrowUpRight, Github, Mail, Play } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'

const stages = [
  {
    key: 'amble',
    title: 'Amble',
    subtitle: 'Question and validate',
    description:
      'A problem, audience, or distribution hypothesis under investigation. An entry here may never become software.',
  },
  {
    key: 'sprint',
    title: 'Sprint',
    subtitle: 'Build the smallest test',
    description:
      'A bounded implementation intended to answer a specific question. The test asks whether someone would use the result again.',
  },
  {
    key: 'sail',
    title: 'Sail',
    subtitle: 'Earn continued investment',
    description:
      'A live property with enough usage, revenue, strategic value, or reusable learning to justify continued work.',
  },
] as const

const operatingRules = [
  {
    title: 'Put a person in charge.',
    body: 'AI can draft the first pass. A named person checks the work, handles sensitive decisions and owns the relationship with the customer.',
  },
  {
    title: 'Count what changed for a user.',
    body: 'A working prototype tells us we can build it. Watch the next job. Did the estimator find the collision, correct the order and come back with another drawing?',
  },
] as const

const lessons = [
  {
    title: 'Find the next buyer early.',
    body: 'Who already feels the cost of a missed exception? Who can introduce us? Ask for a second conversation before investing in a larger build.',
  },
  {
    title: 'Start with the awkward cases.',
    body: 'An experienced partner can name the missing field, unusual order or disputed figure that makes a polished demo fall apart.',
  },
  {
    title: 'Keep the parts that travel.',
    body: 'A permissions check or a test for missing information can serve another project. The person doing the job still decides what the result should look like.',
  },
  {
    title: 'Write down why we stopped.',
    body: 'Record the assumption, the evidence against it and what would have to change to justify another try.',
  },
] as const

type RouteLink = { label: string; href: string; primary?: boolean }

const routes: ReadonlyArray<{
  eyebrow: string
  title: string
  body: string
  links: ReadonlyArray<RouteLink>
}> = [
  {
    eyebrow: 'Advise · for leaders · sprinterconsulting.com',
    title: 'Turn one executive\u2019s recurring work into reliable AI workflows.',
    body: 'Use an approved AI tool to prepare one piece of recurring work. The Executive AI Accelerator includes two private 60-minute sessions in one week. A team can also rehearse a handoff together.',
    links: [
      { label: 'Executive AI Accelerator — $2,500', href: outbound.executiveAccelerator, primary: true },
      { label: 'Five-leader portfolio pack — $10,000', href: outbound.portfolioAccelerator },
      { label: 'Run the family office exercises', href: outbound.familyOffices },
      { label: 'Explore Walk the Work in Orange County', href: outbound.workshop },
      { label: 'Implementation-ready workflow? Sprinter Consulting', href: outbound.consulting },
    ],
  },
  {
    eyebrow: 'Build · for industry experts · sprinter.ai',
    title: 'Vertical AI products, built with the people who know the work.',
    body: 'Bring the domain and fund the build yourself. Sprinter AI starts with a Product Wedge Review, scoped after fit.',
    links: [
      { label: 'Funding a product of your own? Product Wedge Review', href: outbound.productWedgeReview, primary: true },
    ],
  },
  {
    eyebrow: 'Data · for business owners · sprinterdataworks.com',
    title: 'Could your company license its work history?',
    body: 'Picture a repair, from the original request to the final test. Sprinter DataWorks can assess a description of those records. Keep your files private. You approve any buyer introduction separately. Sprinter may earn a referral fee.',
    links: [
      { label: 'Request a free data licensing review', href: outbound.fitReview, primary: true },
      { label: 'Keeping it in-house? Document an owner handoff', href: outbound.ownerHandoff },
    ],
  },
]

const faqItems = [
  {
    question: 'What is Sprinter Studio?',
    answer:
      'Sprinter Studio is the venture studio of Sprinter, the applied AI firm Tyler Dreher founded in 2018. It publishes partner incubations and internal experiments with their stage, status, and what is still unproven, including the decisions to stop. The commercial options have their own links below.',
  },
  {
    question: 'How do I work with Sprinter?',
    answer:
      'Start on the Sprinter site built for your need. Leaders start with the $2,500 Executive AI Accelerator, or the $10,000 five-leader portfolio pack, at Sprinter Consulting. Industry experts with a vertical product idea start with the Product Wedge Review at Sprinter AI. Owners who want to understand, prepare and license business data start at Sprinter Dataworks. Partner incubation proposals go to hi@sprinter.ai.',
  },
  {
    question: 'What is the difference between the two tracks?',
    answer:
      'A partner incubation is a new product Sprinter incubates with a named partner who brings the domain and the demand. An internal experiment is a product Sprinter starts on its own bench, published while it is still unproven. Every entry on this site sits in exactly one track and is labeled with it.',
  },
  {
    question: 'Is every ledger entry a company?',
    answer:
      'No. The ledger includes ideas, prototypes, tools, service concepts, content properties, infrastructure, and live products. The displayed track, stage, status, and evidence are the claim; the entry count is not company scale.',
  },
  {
    question: 'Do autonomous agents run these products without people?',
    answer:
      'No. AI agents can perform substantial bounded work, but people choose the problems, approve consequential decisions, review quality, own customer relationships, and decide what receives further investment.',
  },
  {
    question: 'Why publish experiments that may fail?',
    answer:
      'Because the learning can be useful and public status creates discipline. The Studio is more credible when it records weak signals, paused work, blocked monetization, and stop decisions rather than presenting every deployment as a success.',
  },
  {
    question: 'Can Sprinter build a venture with me?',
    answer:
      'Only selectively. The default business is paid executive AI enablement and earned workflow implementation. A venture partnership requires unusual domain access, a clear owner, credible distribution, aligned economics, and a reason the opportunity should outrank existing commitments.',
  },
]

/** `§ 01 — LABEL` mono eyebrow: the board's section-index annotation. */
function Eyebrow({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <p
      className={cn(
        'font-mono text-[11px] uppercase tracking-[0.14em] text-chalk-green',
        className,
      )}
    >
      {children}
    </p>
  )
}

function Hero() {
  return (
    <section className="studio-intro relative overflow-hidden px-6">
      <div className="absolute inset-0 bg-chalk-grid" aria-hidden="true" />
      <div className="studio-spread relative max-w-6xl mx-auto">
        <Reveal immediate duration={0.55} y={18} className="min-w-0">
          <Eyebrow className="mb-6">Sprinter Studio · Venture ledger</Eyebrow>
          <h1>Which ideas <em>earn another week?</em></h1>
          <p className="studio-promise">
            AI product experiments, published while unproven. See what we tried with partners and on our own, what we still need to learn and why some projects stopped.
          </p>
          <div className="studio-actions">
            <Link href="#pipeline" className={cn(buttonVariants({ size: 'lg' }), 'font-semibold')}>
              Read the experiment ledger <ArrowRight aria-hidden="true" />
            </Link>
            <Link href="/playbook" className={cn(buttonVariants({ variant: 'link', size: 'lg' }), 'px-0')}>
              How we decide what continues
            </Link>
          </div>
          <p className="mt-5 text-base text-text-muted">
            <Link href="#working-with-sprinter" {...trackRoute('hero')}
              className="text-chalk-green underline decoration-hairline-strong underline-offset-4 hover:decoration-chalk-green">
              Looking to work with Sprinter? Find the right route
            </Link>
          </p>
        </Reveal>
        <Reveal immediate duration={0.62} delay={0.1} y={12} className="min-w-0">
          <a className="studio-film" href={outbound.drawingFilm}
            {...trackOutbound('studio-hero-film')} data-asset="film-04">
            <div className="studio-poster">
              <Image src="/brand/last-inch.jpg" alt="The door of a miniature kitchen cabinet opens toward a wall." width={1280} height={720} priority unoptimized />
              <span className="studio-film-link">
                <span className="studio-play"><Play size={22} fill="currentColor" aria-hidden="true" /></span>
                Watch The last inch
                <ArrowUpRight size={19} aria-hidden="true" />
              </span>
            </div>
            <div className="studio-caption"><span>Fictional product test</span><span>00:46</span></div>
            <p>Would an estimator pay to catch this before the cabinet leaves the shop?</p>
          </a>
        </Reveal>
      </div>
    </section>
  )
}

function TwoTracks() {
  return (
    <section className="py-24 px-6 bg-surface/45">
      <div className="max-w-6xl mx-auto">
        <Reveal className="max-w-3xl">
          <Eyebrow>§ 01 — The two tracks</Eyebrow>
          <h2 className="mt-4 font-display text-3xl md:text-5xl font-medium tracking-tight text-balance">
            One studio. Two clearly labeled tracks.
          </h2>
        </Reveal>

        <Reveal y={0} className="mt-10 border-t border-border-subtle">
          <div className="grid gap-3 border-b border-border-subtle py-8 md:grid-cols-[16rem_1fr] md:gap-8">
            <h3 className="font-display text-2xl font-medium">
              Partner incubations
            </h3>
            <div>
              <p className="text-text-muted leading-relaxed">
                {trackConfig.partner.definition}
              </p>
              <p className="mt-3 text-sm text-chalk-3">
                No partner incubation is published yet. When one is, it appears
                in the ledger with the partner named.
              </p>
            </div>
          </div>
          <div className="grid gap-3 border-b border-border-subtle py-8 md:grid-cols-[16rem_1fr] md:gap-8">
            <h3 className="font-display text-2xl font-medium">
              Internal experiments
            </h3>
            <div>
              <p className="text-text-muted leading-relaxed">
                {trackConfig.internal.definition}
              </p>
              <p className="mt-3 text-sm text-chalk-3">
                Everything currently in the ledger is an internal experiment.
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

function OperatingRules() {
  return (
    <section className="py-24 px-6">
      <div className="max-w-6xl mx-auto">
        <Reveal className="max-w-3xl">
          <Eyebrow>§ 04 — How the studio decides</Eyebrow>
          <h2 className="mt-4 font-display text-3xl md:text-5xl font-medium tracking-tight text-balance">
            Two rules hold for every entry.
          </h2>
        </Reveal>

        <div className="mt-12 grid gap-x-8 gap-y-10 md:grid-cols-2">
          {operatingRules.map((rule, index) => (
            <Reveal key={rule.title} delay={index * 0.08}>
              <div className="h-full border-t border-hairline-strong pt-6">
                <p className="font-mono text-xs text-chalk-green">
                  0{index + 1}
                </p>
                <h3 className="mt-3 text-xl font-semibold leading-snug">
                  {rule.title}
                </h3>
                <p className="mt-4 text-sm text-text-muted leading-relaxed">
                  {rule.body}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

function TrackHeading({
  track,
  count,
}: {
  track: 'partner' | 'internal'
  count: number
}) {
  const config = trackConfig[track]
  return (
    <div className="max-w-3xl">
      <div className="flex flex-wrap items-baseline gap-3">
        <h3 className="font-display text-2xl md:text-3xl font-medium tracking-tight">
          {config.plural}
        </h3>
        <span className="font-mono text-xs uppercase tracking-[0.14em] text-text-muted">
          {count} {count === 1 ? 'entry' : 'entries'}
        </span>
      </div>
      <p className="mt-3 text-text-muted leading-relaxed">{config.definition}</p>
    </div>
  )
}

function Method() {
  return (
    <section className="py-24 px-6 bg-surface/35">
      <div className="max-w-6xl mx-auto">
        <Reveal className="text-center max-w-3xl mx-auto">
          <Eyebrow>§ 03 — Amble → Sprint → Sail</Eyebrow>
          <h2 className="mt-4 font-display text-3xl md:text-5xl font-medium tracking-tight text-balance">
            A stage is a confidence label, not a trophy.
          </h2>
          <p className="mt-5 text-text-muted leading-relaxed">
            Amble → Sprint → Sail is a decision framework. Work can move
            forward, move backward, pause, or stop as new evidence appears.
          </p>
        </Reveal>

        <Reveal y={0} className="mt-12">
          <PlaybookDiagram variant="compact" />
        </Reveal>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-10">
          {stages.map((stage, index) => {
            const config = stageConfig[stage.key]
            return (
              <Reveal key={stage.key} delay={index * 0.1}>
                <div
                  className="h-full border-t pt-6"
                  style={{ borderColor: `${config.hex}55` }}
                >
                  <div className="flex items-center gap-3">
                    <PhaseGlyph phase={stage.key} className="w-8 h-8 shrink-0" />
                    <div>
                      <h3
                        className="font-mono text-sm font-semibold uppercase tracking-[0.14em]"
                        style={{ color: config.hex }}
                      >
                        {stage.title}
                      </h3>
                      <p className="text-sm text-text-muted">
                        {stage.subtitle}
                      </p>
                    </div>
                  </div>
                  <p className="mt-4 text-sm text-text-muted leading-relaxed">
                    {stage.description}
                  </p>
                </div>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function PipelineSection() {
  const partnerVentures = getVenturesByTrack('partner').filter(
    (venture) => venture.stage !== 'archived',
  )
  const internalVentures = activeVentures.filter(
    (venture) => venture.track === 'internal',
  )

  return (
    <section id="pipeline" className="py-24 px-6">
      <div className="max-w-6xl mx-auto">
        <Reveal className="max-w-3xl mb-14">
          <Eyebrow>§ 02 — The ledger</Eyebrow>
          <h2 className="mt-4 font-display text-3xl md:text-5xl font-medium tracking-tight text-balance">
            Current entries, with their track, stage, and status.
          </h2>
          <p className="mt-5 text-text-muted leading-relaxed">
            Open an entry to see the audience, monetization hypothesis, current
            signal, and what remains unproven.
          </p>
        </Reveal>

        <Reveal id="partner-incubations" className="scroll-mt-24">
          <TrackHeading track="partner" count={partnerVentures.length} />
          {partnerVentures.length === 0 ? (
            <div className="mt-6 border-y border-border-subtle px-1 py-5">
              <p className="text-sm leading-relaxed text-text-muted">
                Nothing below is a partner product. Worth proposing if you bring
                domain access, a clear owner, credible distribution, and aligned
                economics.
              </p>
              <a
                href={outbound.partnerInquiry}
                {...trackOutbound('partner-incubation-inquiry')}
                className="group mt-4 inline-block text-sm"
              >
                <span className="inline-flex items-center gap-1.5 text-chalk-green">
                  <span className="underline decoration-hairline-strong underline-offset-4 group-hover:decoration-chalk-green">
                    Propose a partner incubation
                  </span>
                  <Mail className="w-4 h-4" />
                </span>
                <span className="mt-0.5 block font-mono text-xs text-chalk-3 group-hover:text-chalk-green">
                  hi@sprinter.ai
                </span>
              </a>
              <a
                href={outbound.partnerForm}
                {...trackOutbound('partner-incubation-form')}
                className="mt-4 flex w-fit items-center gap-1.5 text-sm text-chalk-green underline underline-offset-4"
              >Use the partner inquiry form <ArrowUpRight className="size-4" aria-hidden /></a>
              <a
                href={outbound.productWedgeReview}
                target="_blank"
                {...trackOutbound('partner-incubation-build')}
                rel="noopener noreferrer"
                className="mt-4 flex w-fit items-center gap-1.5 text-sm text-text-muted hover:text-foreground"
              >
                Want to fund and own the build instead? sprinter.ai&apos;s
                Product Wedge Review
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          ) : (
            <div className="mt-6">
              <VentureList ventures={partnerVentures} />
            </div>
          )}
        </Reveal>

        <Reveal
          id="internal-experiments"
          className="mt-16 scroll-mt-24"
          y={0}
        >
          <TrackHeading track="internal" count={internalVentures.length} />
        </Reveal>

        <div className="mt-8">
          <Pipeline />
        </div>

        {archivedVentures.length > 0 && (
          <Reveal className="mt-16" y={0}>
            <div className="max-w-3xl">
              <h3 className="font-display text-2xl md:text-3xl font-medium tracking-tight">
                Retired projects
              </h3>
              <p className="mt-3 text-text-muted leading-relaxed">
                Recorded decisions that are no longer an active commercial path.
                The learning stays public.
              </p>
            </div>
            <div className="mt-6 grid gap-2 md:grid-cols-3">
              <VentureList ventures={archivedVentures} />
            </div>
          </Reveal>
        )}
      </div>
    </section>
  )
}

function Lessons() {
  return (
    <section className="py-24 px-6 bg-surface/40">
      <div className="max-w-6xl mx-auto">
        <Reveal className="max-w-3xl">
          <Eyebrow>§ 05 — What the work teaches</Eyebrow>
          <h2 className="mt-4 font-display text-3xl md:text-5xl font-medium tracking-tight text-balance">
            The useful output is the pattern, not the property count.
          </h2>
        </Reveal>

        <div className="mt-12 grid gap-px border border-border-subtle bg-border-subtle md:grid-cols-2">
          {lessons.map((lesson, index) => (
            <Reveal key={lesson.title} delay={index * 0.06}>
              <article className="h-full bg-background p-7 md:p-9">
                <p className="font-mono text-xs text-chalk-green">
                  0{index + 1}
                </p>
                <h3 className="mt-4 font-display text-2xl font-medium">
                  {lesson.title}
                </h3>
                <p className="mt-4 text-text-muted leading-relaxed">
                  {lesson.body}
                </p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

function CommercialRoutes() {
  return (
    <section id="working-with-sprinter" className="scroll-mt-20 py-24 px-6">
      <div className="max-w-6xl mx-auto">
        <Reveal className="text-center max-w-3xl mx-auto">
          <Eyebrow>§ 06 — Work with Sprinter</Eyebrow>
          <h2 className="mt-4 font-display text-3xl md:text-5xl font-medium tracking-tight text-balance">
            How do I work with Sprinter?
          </h2>
          <p className="mt-5 text-text-muted leading-relaxed">
            Choose the problem you want to solve. Each practice explains its own
            scope and terms. For executive training, start with the Executive AI Accelerator.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {routes.map((route, index) => (
            <Reveal key={route.eyebrow} delay={index * 0.08}>
              <div className="flex h-full flex-col border border-border-subtle bg-surface p-7 md:p-8">
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-chalk-amber">
                  {route.eyebrow}
                </p>
                <h3 className="mt-4 font-display text-2xl font-medium leading-snug">
                  {route.title}
                </h3>
                <p className="mt-4 text-sm text-text-muted leading-relaxed">
                  {route.body}
                </p>
                <ul className="mt-auto space-y-3 pt-7 text-sm">
                  {route.links.map((link) => (
                    <li key={link.href}>
                      <a
                        href={link.href}
                        target="_blank"
                        {...trackOutbound('commercial-routes')}
                        rel="noopener noreferrer"
                        className={cn(
                          'inline-flex items-center gap-1.5 underline-offset-4',
                          link.primary
                            ? 'text-chalk-green underline decoration-hairline-strong hover:decoration-chalk-green'
                            : 'text-text-muted hover:text-foreground',
                        )}
                      >
                        {link.label}
                        <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal
          y={0}
          className="mt-8 flex flex-col gap-3 border-y border-border-subtle px-1 py-5 text-sm md:flex-row md:items-center md:justify-between"
        >
          <p className="text-text-muted leading-relaxed">
            <span className="text-foreground">Studio&apos;s only door of its own:</span>{' '}
            incubate a new product with us as a named partner. You bring domain
            access, a clear owner, credible distribution, and aligned economics.
          </p>
          <div className="shrink-0 flex flex-col items-start gap-3">
          <a href={outbound.partnerForm} {...trackOutbound('commercial-routes-partner-form')}
             className="inline-flex items-center gap-1.5 text-chalk-green underline underline-offset-4">
            Use the partner inquiry form <ArrowUpRight className="size-4" aria-hidden />
          </a>
          <a
            href={outbound.partnerInquiry}
            {...trackOutbound('commercial-routes-partner')}
            className="inline-flex shrink-0 items-center gap-1.5 text-chalk-green underline decoration-hairline-strong underline-offset-4 hover:decoration-chalk-green"
          >
            Email Sprinter directly
            <Mail className="w-4 h-4" aria-hidden="true" />
          </a>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

function BuiltBySection() {
  return (
    <section className="py-24 px-6 bg-surface/40">
      <div className="max-w-3xl mx-auto">
        <Reveal className="border-y border-border-subtle py-10 space-y-5">
          <Eyebrow>§ 07 — The builder</Eyebrow>
          <h2 className="font-display text-3xl font-medium tracking-tight">
            Built under Tyler Dreher&apos;s direction.
          </h2>
          <p className="text-text-muted leading-relaxed">
            Tyler is a mechanical engineer turned software founder. Studio makes
            the evolving build system visible: the hypotheses, automation,
            product judgment, and decisions to continue or stop.
          </p>
          <div className="flex flex-wrap items-center gap-5 pt-2">
            <a
              href={outbound.tyler}
              target="_blank"
              {...trackOutbound('builder')}
              rel="noopener noreferrer"
              className="text-sm text-chalk-green underline decoration-hairline-strong underline-offset-4 hover:decoration-chalk-green inline-flex items-center gap-1.5"
            >
              About Tyler <ArrowUpRight className="w-4 h-4" />
            </a>
            <a
              href={outbound.github}
              target="_blank"
              {...trackOutbound('builder')}
              rel="noopener noreferrer"
              className="text-sm text-text-muted hover:text-foreground inline-flex items-center gap-1.5"
            >
              <Github className="w-4 h-4" /> View source
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

function FAQSection() {
  return (
    <section className="py-24 px-6">
      <div className="max-w-3xl mx-auto">
        <Reveal className="text-center">
          <Eyebrow>§ 08 — Questions</Eyebrow>
          <h2 className="mt-4 font-display text-3xl md:text-5xl font-medium tracking-tight">
            Frequently asked questions
          </h2>
        </Reveal>

        <div className="mt-10 border-t border-border-subtle">
          {faqItems.map((item) => (
            <details key={item.question} className="group border-b border-border-subtle py-5">
              <summary className="cursor-pointer list-none flex items-start justify-between gap-5 text-lg font-semibold">
                {item.question}
                <span className="text-chalk-green group-open:rotate-45 transition-transform">+</span>
              </summary>
              <p className="pt-4 pb-2 text-text-muted leading-relaxed">
                {item.answer}
              </p>
            </details>
          ))}
        </div>

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'FAQPage',
              mainEntity: faqItems.map((item) => ({
                '@type': 'Question',
                name: item.question,
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: item.answer,
                },
              })),
            }).replace(/</g, '\\u003c'),
          }}
        />
      </div>
    </section>
  )
}

function FinalCta() {
  return (
    <section className="relative overflow-hidden py-24 px-6 border-t border-border-subtle">
      <div className="absolute inset-0 bg-chalk-grid" aria-hidden="true" />
      <div className="relative max-w-4xl mx-auto text-center">
        <Reveal>
          <Eyebrow>§ 09 — Next</Eyebrow>
          <h2 className="mt-5 font-display text-3xl md:text-5xl font-medium tracking-tight text-balance">
            Follow the experiments. Start real work where it fits.
          </h2>
          <p className="mt-5 max-w-2xl mx-auto text-text-muted leading-relaxed">
            The ledger shows how Sprinter tests, ships, and stops. For most
            leaders the first step is the $2,500 Executive AI Accelerator: one
            executive&apos;s recurring work turned into three repeatable
            workflows. Builders and data owners have their own routes.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <a
              href={outbound.executiveAccelerator}
              target="_blank"
              {...trackOutbound('final-cta')}
              rel="noopener noreferrer"
              className={cn(
                buttonVariants({ size: 'lg' }),
                'font-semibold inline-flex items-center gap-2',
              )}
            >
              Executive AI Accelerator — $2,500
              <ArrowRight className="w-4 h-4" />
            </a>
            <Link
              href="#working-with-sprinter"
              {...trackRoute('final-cta')}
              className={cn(
                buttonVariants({ variant: 'outline', size: 'lg' }),
                'border-hairline-strong hover:border-chalk-green inline-flex items-center gap-2',
              )}
            >
              See every Sprinter route
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

export default function Home() {
  return (
    <main id="main" className="min-h-screen pb-24 lg:pb-0">
      <Hero />
      <TwoTracks />
      <Separator className="bg-border-subtle" />
      <PipelineSection />
      <Separator className="bg-border-subtle" />
      <Method />
      <Separator className="bg-border-subtle" />
      <OperatingRules />
      <Separator className="bg-border-subtle" />
      <Lessons />
      <Separator className="bg-border-subtle" />
      <CommercialRoutes />
      <Separator className="bg-border-subtle" />
      <BuiltBySection />
      <Separator className="bg-border-subtle" />
      <FAQSection />
      <FinalCta />
    </main>
  )
}
