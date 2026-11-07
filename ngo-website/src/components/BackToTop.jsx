import { useEffect, useState } from 'react'
import { ArrowUp } from 'lucide-react'

export function BackToTop() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 400)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  if (!visible) return null

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      className="no-print fixed right-5 bottom-5 z-40 inline-flex size-11 items-center justify-center rounded-full bg-navy text-white shadow-lg transition-colors hover:bg-ink"
      aria-label="Back to top"
    >
      <ArrowUp size={20} />
    </button>
  )
}
