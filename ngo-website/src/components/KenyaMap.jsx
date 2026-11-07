import { useId } from 'react'
import { kenyaCounties } from '@/data/kenyaCounties'

const VIEW_WIDTH = 490
const VIEW_HEIGHT = 495
// The magnifier sits in the Indian Ocean, the only open corner of the map.
const INSET = { x: 396, y: 404, r: 84 }

function focusOn(counties) {
  const left = Math.min(...counties.map((county) => county.bbox[0]))
  const top = Math.min(...counties.map((county) => county.bbox[1]))
  const right = Math.max(...counties.map((county) => county.bbox[2]))
  const bottom = Math.max(...counties.map((county) => county.bbox[3]))
  return { x: (left + right) / 2, y: (top + bottom) / 2, span: Math.max(right - left, bottom - top) }
}

/**
 * Kenya's 47 counties with the named ones picked out. Those counties are small at
 * country scale, so a magnifier repeats them with labelled pins.
 */
export function KenyaMap({ highlighted, className }) {
  const landId = useId()
  const clipId = useId()
  const selected = kenyaCounties.filter((county) => highlighted.includes(county.name))
  const focus = focusOn(selected)
  const zoom = (INSET.r * 1.5) / focus.span
  const ringRadius = focus.span * 0.68

  // Edges of the cone joining the ring on the map to the magnifier.
  const dx = INSET.x - focus.x
  const dy = INSET.y - focus.y
  const length = Math.hypot(dx, dy)
  const normal = { x: -dy / length, y: dx / length }
  const coneEdge = (side) => ({
    x1: focus.x + normal.x * ringRadius * side,
    y1: focus.y + normal.y * ringRadius * side,
    x2: INSET.x + normal.x * INSET.r * side,
    y2: INSET.y + normal.y * INSET.r * side,
  })

  return (
    <svg
      role="img"
      aria-label={`Map of Kenya's 47 counties with ${highlighted.join(' and ')} highlighted`}
      viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
      className={className}
    >
      <defs>
        <clipPath id={clipId}>
          <circle cx={INSET.x} cy={INSET.y} r={INSET.r} />
        </clipPath>
      </defs>

      <g id={landId} stroke="#ffffff" strokeOpacity="0.55" strokeWidth="0.7" strokeLinejoin="round">
        {kenyaCounties.map((county) => (
          <path
            key={county.name}
            d={county.d}
            fill={highlighted.includes(county.name) ? 'var(--sun)' : 'var(--navy)'}
            vectorEffect="non-scaling-stroke"
          >
            <title>{county.name}</title>
          </path>
        ))}
      </g>

      <line {...coneEdge(1)} stroke="var(--ink)" strokeWidth="1.5" />
      <line {...coneEdge(-1)} stroke="var(--ink)" strokeWidth="1.5" />
      <circle cx={focus.x} cy={focus.y} r={ringRadius} fill="none" stroke="var(--ink)" strokeWidth="2" />

      <circle cx={INSET.x} cy={INSET.y} r={INSET.r} fill="var(--map)" />
      <g clipPath={`url(#${clipId})`}>
        <use href={`#${landId}`} transform={`translate(${INSET.x} ${INSET.y}) scale(${zoom}) translate(${-focus.x} ${-focus.y})`} />
      </g>
      <circle cx={INSET.x} cy={INSET.y} r={INSET.r} fill="none" stroke="var(--ink)" strokeWidth="2.5" />

      {selected.map((county) => {
        const x = INSET.x + (county.cx - focus.x) * zoom
        const y = INSET.y + (county.cy - focus.y) * zoom
        return (
          <g key={county.name}>
            <circle cx={x} cy={y} r="6" fill="var(--ink)" stroke="#ffffff" strokeWidth="2" />
            <text
              x={x + 10}
              y={y + 5}
              fill="var(--ink)"
              stroke="#ffffff"
              strokeWidth="3.5"
              paintOrder="stroke"
              fontFamily="var(--font-sans)"
              fontSize="15"
              fontWeight="700"
            >
              {county.name}
            </text>
          </g>
        )
      })}
    </svg>
  )
}
