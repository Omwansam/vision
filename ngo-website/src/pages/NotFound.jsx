import { NotFoundState } from '@/components/NotFoundState'
import { Button } from '@/components/ui/button'
import { usePageMeta } from '@/hooks/usePageMeta'

export default function NotFound() {
  usePageMeta('Page Not Found - Vision Mentors Group')

  return (
    <NotFoundState
      title="Page not found"
      message="The page you're looking for doesn't exist or may have been moved."
    >
      <Button variant="outline-light" size="lg" onClick={() => window.history.back()}>Go back</Button>
    </NotFoundState>
  )
}
