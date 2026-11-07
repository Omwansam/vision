import { Link, useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { logos } from '@/data/site'
import { cn } from '@/lib/utils'

const navLinks = [
  { href: '/about', label: 'About' },
  { href: '/programs', label: 'Programs' },
  { href: '/impact', label: 'Impact' },
  { href: '/news', label: 'News' },
  { href: '/tenders', label: 'Tenders' },
  { href: '/contact', label: 'Contact' },
]

function isActive(pathname, href) {
  return pathname === href || pathname.startsWith(`${href}/`)
}

function HeaderLogo({ className }) {
  return (
    <Link to="/" aria-label="Vision Mentors Program home" className={cn('inline-flex shrink-0 items-center', className)}>
      <img src={logos.headerColor} alt="Vision Mentors Program" width="178" height="56" className="h-14 w-auto" />
    </Link>
  )
}

function NavLinks({ pathname }) {
  return navLinks.map((link) => {
    const active = isActive(pathname, link.href)
    return (
      <Link
        key={link.href}
        to={link.href}
        aria-current={active ? 'page' : undefined}
        className={cn(
          'relative inline-flex min-h-11 items-center px-3.5 text-sm font-medium transition-colors xl:px-4',
          active ? 'text-navy' : 'text-ink hover:text-navy',
        )}
      >
        {link.label}
        {active && <span aria-hidden="true" className="absolute inset-x-3.5 bottom-1.5 h-0.5 rounded-full bg-navy xl:inset-x-4" />}
      </Link>
    )
  })
}

function HeaderActions({ pathname }) {
  const onGallery = isActive(pathname, '/gallery')
  const onSupport = isActive(pathname, '/donate') || isActive(pathname, '/get-involved')
  return (
    <>
      <Button asChild variant="mist" className={cn(onGallery && 'bg-navy text-sun hover:bg-navy')}>
        <Link to="/gallery" aria-current={onGallery ? 'page' : undefined}>Gallery</Link>
      </Button>
      <Button asChild className={cn(onSupport && 'ring-[3px] ring-sun')}>
        <Link to="/donate" aria-current={onSupport ? 'page' : undefined}>Support Us</Link>
      </Button>
    </>
  )
}

function MobileMenuButton({ isOpen, onToggle }) {
  return (
    <button
      type="button"
      className="inline-flex size-11 items-center justify-center rounded-full bg-mist text-ink lg:hidden"
      onClick={onToggle}
      aria-label={isOpen ? 'Close menu' : 'Open menu'}
      aria-expanded={isOpen}
      aria-controls="mobile-menu"
    >
      {isOpen ? <X size={20} /> : <Menu size={20} />}
    </button>
  )
}

function MobileMenu({ pathname }) {
  return (
    <nav id="mobile-menu" aria-label="Mobile" className="mt-2 rounded-3xl border border-line bg-white p-3 shadow-lg lg:hidden">
      {navLinks.map((link) => {
        const active = isActive(pathname, link.href)
        return (
          <Link
            key={link.href}
            to={link.href}
            aria-current={active ? 'page' : undefined}
            className={cn('flex min-h-11 items-center rounded-2xl px-4 font-medium', active ? 'bg-mist text-navy' : 'text-ink hover:bg-mist')}
          >
            {link.label}
          </Link>
        )
      })}
      <div className="mt-2 grid grid-cols-2 gap-2 border-t border-line pt-3">
        <Button asChild variant="mist"><Link to="/gallery">Gallery</Link></Button>
        <Button asChild><Link to="/donate">Support Us</Link></Button>
      </div>
    </nav>
  )
}

/**
 * `floating` is the white pill used on every page except Home.
 * `default` is Home's white bar with a mist link pill.
 */
export function Navigation({ variant = 'floating' }) {
  const [isOpen, setIsOpen] = useState(false)
  const { pathname } = useLocation()

  // Close the menu when the route changes.
  const [menuPath, setMenuPath] = useState(pathname)
  if (menuPath !== pathname) {
    setMenuPath(pathname)
    setIsOpen(false)
  }

  useEffect(() => {
    if (!isOpen) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') setIsOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen])

  if (variant === 'floating') {
    return (
      <header className="sticky top-0 z-50 h-0 translate-y-5 lg:translate-y-6">
        <div className="container-site">
          <div className="mx-auto flex max-w-[1000px] items-center justify-between gap-2 rounded-full bg-white py-1 pr-2 pl-4 shadow-md ring-1 ring-line lg:pl-3">
            <nav aria-label="Main" className="hidden items-center lg:flex">
              <NavLinks pathname={pathname} />
            </nav>
            <HeaderLogo />
            <div className="hidden items-center gap-2 lg:flex">
              <HeaderActions pathname={pathname} />
            </div>
            <MobileMenuButton isOpen={isOpen} onToggle={() => setIsOpen((open) => !open)} />
          </div>
          {isOpen && <MobileMenu pathname={pathname} />}
        </div>
      </header>
    )
  }

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm">
      <div className="container-site">
        <div className="flex min-h-[var(--home-header)] items-center justify-between gap-4 py-2">
          <HeaderLogo />
          <nav aria-label="Main" className="hidden items-center rounded-full bg-mist px-2 lg:flex">
            <NavLinks pathname={pathname} />
          </nav>
          <div className="hidden items-center gap-2 lg:flex">
            <HeaderActions pathname={pathname} />
          </div>
          <MobileMenuButton isOpen={isOpen} onToggle={() => setIsOpen((open) => !open)} />
        </div>
        {isOpen && <div className="pb-3"><MobileMenu pathname={pathname} /></div>}
      </div>
    </header>
  )
}
