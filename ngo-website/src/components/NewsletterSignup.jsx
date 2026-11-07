import { useId, useState } from 'react'
import { Button } from '@/components/ui/button'
import { api } from '@/lib/api'

/** `footer` is the row on navy; `inline` is the stacked form used on News and articles. */
export function NewsletterSignup({ variant = 'footer' }) {
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const id = useId()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!email.trim()) return

    setSubmitting(true)
    setError('')
    try {
      await api.subscribeNewsletter({ email: email.trim(), source: variant === 'footer' ? 'footer' : 'website' })
      setSubmitted(true)
    } catch (err) {
      setError(err.message || 'Subscription failed')
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <p role="status" className="text-sm text-white">
        Thank you for subscribing. We'll keep you updated on our impact.
      </p>
    )
  }

  return (
    <div>
      <form onSubmit={handleSubmit} className={variant === 'footer' ? 'flex flex-col gap-2 sm:flex-row' : 'flex flex-col gap-2.5'}>
        <label htmlFor={id} className="sr-only">Your email address</label>
        <input
          id={id}
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Your email address"
          className="field-control flex-1 rounded-full border-white px-5"
        />
        <Button type="submit" variant="sun" className="min-h-12 px-6" disabled={submitting}>
          {submitting ? 'Subscribing…' : 'Subscribe'}
        </Button>
      </form>
      {error && <p role="alert" className="mt-2 text-sm text-white">{error}</p>}
    </div>
  )
}
