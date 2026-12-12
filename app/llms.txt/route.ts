import {
  archivedVentures,
  getVenturesByTrack,
  stageConfig,
  standaloneBrandConfig,
  trackConfig,
  ventures,
  type Venture,
} from '@/app/data/ventures'
import { family } from '@/lib/links'

function entry(venture: Venture) {
  const brand = venture.standaloneBrand
    ? ` [${standaloneBrandConfig.label}. ${standaloneBrandConfig.note}]`
    : ''
  return `- ${venture.name} (${venture.domain}) — ${venture.description} [${stageConfig[venture.stage].label}: ${venture.status}]${brand}`
}

export function GET() {
  const partner = getVenturesByTrack('partner').filter(
    (venture) => venture.stage !== 'archived',
  )
  const internal = getVenturesByTrack('internal').filter(
    (venture) => venture.stage !== 'archived',
  )

  const lines: string[] = [
    '# Sprinter Studio',
    '',
    '> Sprinter Studio is the venture studio of Sprinter, the applied AI firm founded by Tyler Dreher in 2018: partner incubations and internal experiments, each clearly labeled as one or the other — a public record of what is being tested, shipped, and stopped. Studio is not a fund or a commercial offer. Work with Sprinter happens on the family sites listed below.',
    '',
    '## The Sprinter family',
    '',
    ...family.map(
      (member) =>
        `- ${member.name} — ${member.line} https://${member.host}`,
    ),
    '',
    '## Current commercial routing',
    '',
    '- Executive AI Accelerator, $2,500: https://sprinterconsulting.com/executive-ai-accelerator',
    '- Portfolio Executive AI Accelerator, $10,000 for five individually scheduled leaders: https://sprinterconsulting.com/portfolio-executive-ai-accelerator',
    '- Workflow setup and implementation after the need is proven: https://sprinterconsulting.com',
    '- Funding a product of your own? Product Wedge Review, scoped after fit: https://sprinter.ai/product-wedge-review',
    '- Owners documenting a recurring decision for a team member can visit https://sprinterconsulting.com/owner-handoff',
    '- A free licensing review starts with a description of company records at https://sprinterdataworks.com/fit-audit. A buyer introduction requires separate permission.',
    '- Founder background and writing: https://tylerdreher.com',
    '',
    'The Executive AI Accelerator is the default first purchase: one executive, two private 60-minute working sessions over one week, and three repeatable Claude Cowork, ChatGPT, Copilot, Gemini, or other approved AI workflows. No workshop cohort, Sprinter platform, integration, or long-term contract is required.',
    '',
    `## ${trackConfig.partner.plural}`,
    '',
    trackConfig.partner.definition,
    '',
    ...(partner.length
      ? partner.map(entry)
      : [
          'No partner incubation is published yet. When one is, it is listed here with the partner named.',
          'Propose a partner incubation (you bring domain access, a clear owner, credible distribution, and aligned economics): hi@sprinter.ai',
        ]),
    '',
    `## ${trackConfig.internal.plural}`,
    '',
    trackConfig.internal.definition,
    '',
    ...internal.map(entry),
    '',
    '## Retired projects',
    '',
    'Recorded decisions that are no longer an active commercial path. The learning stays public.',
    '',
    ...(archivedVentures.length
      ? archivedVentures.map(entry)
      : ['- None recorded yet.']),
    '',
    '## How to read a stage',
    '',
    'Amble → Sprint → Sail is a confidence label, not a trophy. Work can advance, revise, pause, or stop as evidence changes.',
    '- Amble: a question or hypothesis under investigation. No build commitment.',
    '- Sprint: a bounded implementation intended to answer one consequential question. Shipping is not the gate; evidence is.',
    '- Sail: a live property with an explicit reason to continue — repeated use, qualified demand, revenue, or strategic reuse. Sail does not imply meaningful revenue or a self-sustaining company.',
    '- Archived: a recorded decision that no longer deserves active attention.',
    'A public URL is evidence of execution, not of demand. Full method: https://sprinter.studio/playbook',
    '',
    '## Links',
    '',
    '- Home: https://sprinter.studio/',
    '- Playbook: https://sprinter.studio/playbook',
    ...ventures.map(
      (venture) =>
        `- ${venture.name}: https://sprinter.studio/ventures/${venture.slug}`,
    ),
    '- Source: https://github.com/tylerdr/sprinter-studio',
    '',
    '## Related properties',
    '',
    '- Amble — the company brain, built by Sprinter: https://ambleideation.com',
    '- Tyler Dreher — founder, writing, and selected work: https://tylerdreher.com',
    '',
  ]

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
