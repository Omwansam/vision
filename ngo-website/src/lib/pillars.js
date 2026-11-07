import { Heart, GraduationCap, Sprout } from 'lucide-react'

export const PILLARS = {
  education: { key: 'education', label: 'Education & Learning', short: 'Education', icon: GraduationCap, designation: 'ecd' },
  health: { key: 'health', label: 'Health & Well-being', short: 'Health', icon: Heart, designation: 'maternal' },
  resilience: { key: 'resilience', label: 'Community Resilience', short: 'Resilience', icon: Sprout, designation: 'resilience' },
}

/** Programs come from the API without a pillar, so work it out from the name. */
export function programPillar(program) {
  const text = `${program.id ?? ''} ${program.title ?? ''}`.toLowerCase()
  if (/health|matern|nutrition/.test(text)) return PILLARS.health
  if (/resilien|livelihood|community|relief/.test(text)) return PILLARS.resilience
  return PILLARS.education
}

/** "4,500 children reached" becomes { value: '4,500', label: 'children reached' }. */
export function parseStat(stat) {
  const match = /^([\d][\d,.]*[%+]*)\s+(.*)$/.exec(String(stat).trim())
  return match ? { value: match[1], label: match[2] } : { value: null, label: String(stat) }
}
