import { useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { cn } from '@/lib/utils'

const NAVY_WORDS = [
  'learn',
  'grow',
  'thrive',
  'mentor',
  'inspire',
  'empower',
  'transform',
  'nurture',
  'belong',
  'rise',
  'hope',
  'heal',
  'uplift',
  'include',
  'protect',
  'flourish',
  'educate',
  'care',
]

const YELLOW_PHRASES = [
  'let’s grow together',
  'every child can learn',
  'healthy mothers, thriving children',
  'stronger communities',
  'mentoring today for a better tomorrow',
  'no one left behind',
  'together we rise',
  'small acts, big change',
  'from potential to progress',
  'community first',
  'invest in a child’s future',
]

// Long enough for each half to cover the 130vw ribbon on a 4K screen, whatever the lists hold.
const MIN_HALF_LENGTH = 400
// Ties duration to text length so both ribbons move at the same speed. Higher is slower.
const SECONDS_PER_CHARACTER = 0.29

const ribbonClass =
  'absolute left-1/2 w-[130vw] -translate-x-1/2 -translate-y-1/2 overflow-hidden py-2.5 font-serif text-[clamp(1.25rem,2.4vw,2.125rem)] italic leading-tight lg:py-4'

function RibbonTrack({ items, paused, reverse = false }) {
  const phrase = items.map((item) => `${item} * `).join('')
  // Two identical halves: the track slides exactly one half, so the loop has no visible jump.
  const half = phrase.repeat(Math.ceil(MIN_HALF_LENGTH / phrase.length))
  return (
    <div
      className={cn('ribbon-track group-hover:[animation-play-state:paused]', reverse && 'ribbon-track-reverse')}
      style={{
        animationDuration: `${half.length * SECONDS_PER_CHARACTER}s`,
        ...(paused && { animationPlayState: 'paused' }),
      }}
    >
      <span>{half}</span>
      <span>{half}</span>
    </div>
  )
}

/**
 * The two crossed ribbons between sections, with their words scrolling in opposite
 * directions. They pause on hover, keyboard users get a pause button on focus, and
 * they hold still for visitors who ask for reduced motion.
 */
export function Ribbons() {
  const [paused, setPaused] = useState(false)

  return (
    <div className="group no-print relative h-[104px] overflow-hidden sm:h-[150px] lg:h-[190px]">
      <div aria-hidden="true" className={`${ribbonClass} top-[33%] -rotate-3 bg-navy text-sun`}>
        <RibbonTrack items={NAVY_WORDS} paused={paused} />
      </div>
      <div aria-hidden="true" className={`${ribbonClass} top-[56%] rotate-[0.8deg] bg-sun text-navy`}>
        <RibbonTrack items={YELLOW_PHRASES} paused={paused} reverse />
      </div>
      <button
        type="button"
        onClick={() => setPaused((value) => !value)}
        className="sr-only focus:not-sr-only focus:absolute focus:top-1/2 focus:left-1/2 focus:inline-flex focus:min-h-11 focus:-translate-x-1/2 focus:-translate-y-1/2 focus:items-center focus:gap-2 focus:rounded-full focus:bg-ink focus:px-5 focus:text-sm focus:font-semibold focus:text-white motion-reduce:hidden"
      >
        {paused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
        {paused ? 'Play moving text' : 'Pause moving text'}
      </button>
    </div>
  )
}
