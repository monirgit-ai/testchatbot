"use client"

import * as React from "react"
import { type BusinessArea, type BusinessAreaKey } from "@/lib/business-areas"
import { cn } from "@repo/ui/lib/utils"

interface RadialNavProps {
  areas: BusinessArea[]
  selectedArea: BusinessAreaKey | null
  onSelectArea: (area: BusinessAreaKey | null) => void
  compact?: boolean
}

export function RadialNav({ areas, selectedArea, onSelectArea, compact = false }: RadialNavProps) {
  const [hoveredArea, setHoveredArea] = React.useState<BusinessAreaKey | null>(null)

  const totalAreas = areas.length
  const anglePerArea = totalAreas > 0 ? 360 / totalAreas : 0

  // SVG dimensions - smaller when compact
  const size = compact ? 200 : 280
  const center = size / 2
  const outerRadius = compact ? 85 : 120
  const innerRadius = compact ? 45 : 55

  const createArcPath = (startAngle: number, endAngle: number, inner: number, outer: number) => {
    const startRad = ((startAngle - 90) * Math.PI) / 180
    const endRad = ((endAngle - 90) * Math.PI) / 180

    const x1 = center + outer * Math.cos(startRad)
    const y1 = center + outer * Math.sin(startRad)
    const x2 = center + outer * Math.cos(endRad)
    const y2 = center + outer * Math.sin(endRad)
    const x3 = center + inner * Math.cos(endRad)
    const y3 = center + inner * Math.sin(endRad)
    const x4 = center + inner * Math.cos(startRad)
    const y4 = center + inner * Math.sin(startRad)

    const largeArc = endAngle - startAngle > 180 ? 1 : 0

    return `M ${x1} ${y1} A ${outer} ${outer} 0 ${largeArc} 1 ${x2} ${y2} L ${x3} ${y3} A ${inner} ${inner} 0 ${largeArc} 0 ${x4} ${y4} Z`
  }

  const activeArea = hoveredArea || selectedArea
  const activeAreaData = areas.find((a) => a.key === activeArea)

  if (areas.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[280px]">
        <p className="text-muted-foreground">Keine Bereiche zugewiesen</p>
      </div>
    )
  }

  return (
    <div className="relative flex flex-col items-center">
      {/* Glow effect for selected area */}
      <div
        className={cn(
          "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl opacity-20 transition-all duration-500",
          compact ? "w-[160px] h-[160px]" : "w-[220px] h-[220px]"
        )}
        style={{
          backgroundColor: activeAreaData?.color || "transparent",
        }}
      />

      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="relative z-10 transition-all duration-500"
      >
        {/* Definitions */}
        <defs>
          {areas.map((area) => (
            <filter
              key={`glow-${area.key}`}
              id={`glow-${area.key}`}
              x="-50%"
              y="-50%"
              width="200%"
              height="200%"
            >
              <feGaussianBlur stdDeviation="2" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          ))}
        </defs>

        {/* Segments */}
        {areas.map((area, index) => {
          const startAngle = index * anglePerArea
          const endAngle = (index + 1) * anglePerArea
          const isActive = activeArea === area.key
          const isSelected = selectedArea === area.key

          return (
            <g key={area.key}>
              <path
                d={createArcPath(
                  startAngle + 0.8,
                  endAngle - 0.8,
                  innerRadius,
                  isActive ? outerRadius + 6 : outerRadius
                )}
                fill={area.color}
                opacity={isActive ? 1 : isSelected ? 0.9 : 0.6}
                className="cursor-pointer transition-all duration-300"
                style={{
                  filter: isActive ? `url(#glow-${area.key})` : "none",
                }}
                onMouseEnter={() => setHoveredArea(area.key)}
                onMouseLeave={() => setHoveredArea(null)}
                onClick={() => onSelectArea(isSelected ? null : area.key)}
              />
            </g>
          )
        })}

        {/* Center circle */}
        <circle
          cx={center}
          cy={center}
          r={innerRadius - 4}
          fill="#18191B"
          stroke="#3f3f46"
          strokeWidth="1"
        />

        {/* Center content */}
        <text
          x={center}
          y={center - (compact ? 4 : 6)}
          textAnchor="middle"
          fill="white"
          className="font-bold"
          style={{ fontSize: compact ? "12px" : "14px" }}
        >
          360°
        </text>
        <text
          x={center}
          y={center + (compact ? 8 : 10)}
          textAnchor="middle"
          fill="#a1a1aa"
          style={{ fontSize: compact ? "8px" : "10px" }}
        >
          {areas.length} Bereiche
        </text>
      </svg>

      {/* Hover/Active area label */}
      <div className="mt-4 h-12 flex flex-col items-center justify-center">
        {activeAreaData ? (
          <div className="text-center animate-fade-in" key={activeArea}>
            <div
              className="text-base font-semibold"
              style={{ color: activeAreaData.color }}
            >
              {activeAreaData.name}
            </div>
            {!compact && (
              <p className="text-xs text-muted-foreground mt-0.5">
                {activeAreaData.description}
              </p>
            )}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            Wählen Sie einen Bereich
          </p>
        )}
      </div>
    </div>
  )
}
