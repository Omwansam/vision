export function formatFileSize(bytes) {
  if (!bytes) return null
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

// Street and city only: the floor and wing in the second address line confuse geocoders.
function officeQuery(addressLine1) {
  return encodeURIComponent(`${addressLine1}, Nairobi, Kenya`)
}

/** Google Maps link for an office, used by "Get directions". */
export function directionsUrl(addressLine1) {
  return `https://www.google.com/maps/search/?api=1&query=${officeQuery(addressLine1)}`
}

export function mapEmbedUrl(addressLine1) {
  return `https://www.google.com/maps?q=${officeQuery(addressLine1)}&z=16&output=embed`
}

export function formatTenderDate(dateStr) {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString('en-KE', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

export function daysUntil(deadline) {
  const now = new Date()
  now.setHours(0, 0, 0, 0)
  const end = new Date(deadline)
  end.setHours(0, 0, 0, 0)
  return Math.ceil((end - now) / (1000 * 60 * 60 * 24))
}

/** Countdown text for an open tender, e.g. "12 days left". */
export function deadlineLabel(deadline) {
  const days = daysUntil(deadline)
  if (days < 0) return 'Deadline passed'
  if (days === 0) return 'Closes today'
  return `${days} day${days === 1 ? '' : 's'} left`
}
