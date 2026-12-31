"use client"

import { pipelineVentures, stageConfig, trackConfig } from "@/app/data/ventures"
import type { Venture } from "@/app/data/ventures"
import { PhaseGlyph } from "@/app/components/PlaybookDiagram"
import { Reveal } from "@/app/components/Reveal"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"

const stages = ["amble", "sprint", "sail"] as const

function VentureCard({ venture, index }: { venture: Venture; index: number }) {
  const config = stageConfig[venture.stage]

  return (
    <Reveal delay={index * 0.05} duration={0.3}>
      <Link href={`/ventures/${venture.slug}`}>
        <div
          className="group relative min-w-0 max-w-full [overflow-wrap:anywhere] rounded-lg border p-3 transition-[translate,border-color] duration-200 hover:-translate-y-px hover:border-chalk-green! motion-reduce:hover:translate-y-0 cursor-pointer bg-card"
          style={{ borderColor: `${config.hex}30` }}
        >
          <div className="flex min-w-0 items-start justify-between gap-2 max-[380px]:flex-col md:max-lg:flex-col">
            <div className="min-w-0 max-w-full">
              <p className="font-medium text-sm text-foreground truncate group-hover:text-primary transition-colors">
                {venture.name}
              </p>
              <p className="text-xs text-muted-foreground truncate">
                {venture.domain} · {trackConfig[venture.track].label.toLowerCase()}
              </p>
            </div>
            {/* Neutral, matching the venture detail page: painting the
                archetype in the stage colour made one channel encode two
                things, and the column already encodes stage. */}
            <Badge
              variant="outline"
              className="max-w-full h-auto whitespace-normal text-[11px] shrink-0 border-border-subtle text-text-muted"
            >
              {venture.archetype}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground mt-2 line-clamp-2">{venture.description}</p>
          <p className="font-mono text-xs mt-1.5" style={{ color: config.hex }}>
            {venture.status}
          </p>
        </div>
      </Link>
    </Reveal>
  )
}

export function VentureList({ ventures: items }: { ventures: Venture[] }) {
  return (
    <>
      {items.map((venture, i) => (
        <VentureCard key={venture.slug} venture={venture} index={i} />
      ))}
    </>
  )
}

export function Pipeline() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-4">
      {stages.map((stage) => {
        const config = stageConfig[stage]
        const stageVentures = pipelineVentures.filter((v) => v.stage === stage)

        return (
          <div key={stage} className="min-w-0 space-y-3">
            <div className="flex items-center gap-2 mb-4 pb-3 border-b" style={{ borderColor: `${config.hex}40` }}>
              <PhaseGlyph phase={stage} className="w-5 h-5 shrink-0" />
              <h3
                className="font-mono text-sm font-semibold uppercase tracking-[0.14em]"
                style={{ color: config.hex }}
              >
                {config.label}
              </h3>
              <Badge
                variant="outline"
                className="ml-auto text-xs"
                style={{ borderColor: `${config.hex}40`, color: config.hex }}
              >
                {stageVentures.length}
              </Badge>
            </div>
            <div className="space-y-2">
              <VentureList ventures={stageVentures} />
            </div>
          </div>
        )
      })}
    </div>
  )
}
