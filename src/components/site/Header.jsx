'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, Mail, Menu, Phone, X } from 'lucide-react';
import { SmartLink } from '@/components/site/primitives';
import { Logo } from '@/components/site/Logo';
import { WhatsAppIcon } from '@/components/icons';
import { cn } from '@/lib/utils';

const hasChildren = (item) => Array.isArray(item.children) && item.children.length > 0;
const isMega = (item) => hasChildren(item) && item.children.some(hasChildren);

function isActive(pathname, href = '') {
  const path = href.split('#')[0];
  if (!path || path === '/') return false;
  return pathname === path || pathname.startsWith(`${path}/`);
}

// A menu item: quiet until hovered, with a fine accent line under the current page.
const navItem = (on) =>
  cn(
    'relative inline-flex h-11 items-center gap-1.5 px-3.5 text-[0.95rem] font-medium transition-colors hover:text-white',
    'after:absolute after:inset-x-3.5 after:bottom-1.5 after:h-px after:origin-left after:bg-accent after:transition-transform after:duration-300',
    on ? 'text-white after:scale-x-100' : 'text-white/75 after:scale-x-0 hover:after:scale-x-100'
  );

export function Header({ general, nav = [], cta, topbar, contact }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(null); // index of the open desktop menu
  const [mobileOpen, setMobileOpen] = useState(false);
  const [expanded, setExpanded] = useState(null); // open group in the mobile menu
  const [scrolled, setScrolled] = useState(false);
  const closeTimer = useRef(null);
  const barRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close everything when the visitor navigates
  useEffect(() => {
    setOpen(null);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(null);
        setMobileOpen(false);
      }
    };
    const onClick = (e) => {
      if (barRef.current && !barRef.current.contains(e.target)) setOpen(null);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('mousedown', onClick);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('mousedown', onClick);
    };
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.documentElement.style.overflow = '';
    };
  }, [mobileOpen]);

  const hoverOpen = (i) => {
    clearTimeout(closeTimer.current);
    setOpen(i);
  };
  const hoverClose = () => {
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpen(null), 160);
  };

  return (
    <header ref={barRef} className="on-dark sticky top-0 z-50 bg-ink">
      {topbar.show && (
        <div className="hidden border-b border-white/10 text-[0.82rem] text-white/65 lg:block">
          <div className="wrap flex h-10 items-center justify-between gap-6">
            <div className="flex items-center gap-7">
              {contact.phone && (
                <a href={contact.phoneHref} className="inline-flex items-center gap-2 transition-colors hover:text-white">
                  <Phone className="size-3.5 text-accent" aria-hidden="true" />
                  {contact.phone}
                </a>
              )}
              {contact.email && (
                <a href={`mailto:${contact.email}`} className="inline-flex items-center gap-2 transition-colors hover:text-white">
                  <Mail className="size-3.5 text-accent" aria-hidden="true" />
                  {contact.email}
                </a>
              )}
            </div>
            <div className="flex items-center gap-7">
              {contact.whatsappHref !== '#' && (
                <a href={contact.whatsappHref} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 transition-colors hover:text-white">
                  <WhatsAppIcon className="size-4" />
                  WhatsApp us
                </a>
              )}
              {topbar.linkLabel && (
                <SmartLink href={topbar.linkHref} className="font-semibold text-white underline decoration-accent decoration-1 underline-offset-[5px] transition-colors hover:text-accent">
                  {topbar.linkLabel}
                </SmartLink>
              )}
            </div>
          </div>
        </div>
      )}

      <div className={cn('border-b transition-[box-shadow,border-color] duration-300', scrolled || open !== null ? 'border-white/10 shadow-[0_18px_36px_-22px_rgb(0_0_0/0.7)]' : 'border-white/10')}>
        <div className="wrap flex h-[4.5rem] items-center justify-between gap-4 lg:h-20">
          <SmartLink href="/" aria-label={`${general.siteName} home`} className="shrink-0">
            <Logo general={general} light />
          </SmartLink>

          {/* Desktop navigation */}
          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {nav.map((item, i) => {
                const active = isActive(pathname, item.href);
                if (!hasChildren(item)) {
                  return (
                    <li key={`${item.label}-${i}`}>
                      <SmartLink href={item.href} className={navItem(active)} aria-current={active ? 'page' : undefined}>
                        {item.label}
                      </SmartLink>
                    </li>
                  );
                }
                const mega = isMega(item);
                return (
                  <li key={`${item.label}-${i}`} className={mega ? 'static' : 'relative'} onMouseEnter={() => hoverOpen(i)} onMouseLeave={hoverClose}>
                    <button type="button" aria-expanded={open === i} aria-haspopup="true" onClick={() => setOpen(open === i ? null : i)} className={navItem(open === i || active)}>
                      {item.label}
                      <ChevronDown className={cn('size-4 transition-transform duration-200', open === i && 'rotate-180')} aria-hidden="true" />
                    </button>

                    <AnimatePresence>
                      {open === i && (
                        <motion.div
                          initial={{ opacity: 0, y: -6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                          className={cn('absolute z-50', mega ? 'inset-x-0 top-full' : 'left-0 top-full min-w-64 pt-3')}
                        >
                          {mega ? (
                            <div className="border-b border-white/10 bg-ink shadow-[0_30px_60px_-30px_rgb(0_0_0/0.8)]">
                              <div className="wrap grid gap-y-8 py-10" style={{ gridTemplateColumns: `repeat(${Math.min(item.children.length, 4)}, minmax(0, 1fr))` }}>
                                {item.children.map((group, g) => (
                                  <div key={`${group.label}-${g}`} className={cn('px-8 first:pl-0 last:pr-0', g % 4 !== 0 && 'border-l border-white/10')}>
                                    <SmartLink href={group.href} className="font-display text-[1.35rem] leading-tight text-white transition-colors hover:text-accent">
                                      {group.label}
                                    </SmartLink>
                                    <ul className="mt-4 space-y-0.5">
                                      {(group.children || []).map((link, l) => (
                                        <li key={`${link.label}-${l}`}>
                                          <SmartLink href={link.href} className="block py-1.5 text-[0.93rem] text-white/65 transition-colors hover:text-white">
                                            {link.label}
                                          </SmartLink>
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                ))}
                              </div>
                            </div>
                          ) : (
                            <ul className="rounded-card border border-white/12 bg-ink p-2 shadow-[0_30px_60px_-30px_rgb(0_0_0/0.8)]">
                              {item.children.map((link, l) => (
                                <li key={`${link.label}-${l}`}>
                                  <SmartLink href={link.href} className="block rounded-ctl px-3 py-2 text-[0.95rem] text-white/75 transition-colors hover:bg-white/[0.06] hover:text-white">
                                    {link.label}
                                  </SmartLink>
                                </li>
                              ))}
                            </ul>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            {cta.label && (
              <SmartLink href={cta.href} className="btn btn-primary btn-sm hidden sm:inline-flex">
                {cta.label}
              </SmartLink>
            )}
            <button
              type="button"
              className="inline-flex size-11 items-center justify-center rounded-ctl text-white hover:bg-white/10 lg:hidden"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((v) => !v)}
            >
              {mobileOpen ? <X className="size-6" /> : <Menu className="size-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-x-0 bottom-0 top-[4.5rem] z-40 overflow-y-auto overscroll-contain bg-ink lg:hidden"
          >
            <nav aria-label="Mobile" className="wrap pb-10 pt-2">
              <ul className="divide-y divide-white/10">
                {nav.map((item, i) => (
                  <li key={`${item.label}-${i}`}>
                    {!hasChildren(item) ? (
                      <SmartLink href={item.href} className="block py-4 font-display text-[1.45rem] text-white">
                        {item.label}
                      </SmartLink>
                    ) : (
                      <>
                        <button
                          type="button"
                          className="flex w-full items-center justify-between py-4 text-left font-display text-[1.45rem] text-white"
                          aria-expanded={expanded === i}
                          onClick={() => setExpanded(expanded === i ? null : i)}
                        >
                          {item.label}
                          <ChevronDown className={cn('size-5 text-accent transition-transform', expanded === i && 'rotate-180')} aria-hidden="true" />
                        </button>
                        <AnimatePresence initial={false}>
                          {expanded === i && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                              className="overflow-hidden"
                            >
                              <div className="space-y-5 pb-5">
                                {item.href && (
                                  <SmartLink href={item.href} className="block text-[0.95rem] font-semibold text-accent">
                                    View all {item.label.toLowerCase()}
                                  </SmartLink>
                                )}
                                {item.children.map((group, g) =>
                                  hasChildren(group) ? (
                                    <div key={`${group.label}-${g}`}>
                                      <SmartLink href={group.href} className="block font-semibold text-white">
                                        {group.label}
                                      </SmartLink>
                                      <ul className="mt-2 space-y-1 border-l border-white/15 pl-4">
                                        {group.children.map((link, l) => (
                                          <li key={`${link.label}-${l}`}>
                                            <SmartLink href={link.href} className="block py-1.5 text-white/70">
                                              {link.label}
                                            </SmartLink>
                                          </li>
                                        ))}
                                      </ul>
                                    </div>
                                  ) : (
                                    <SmartLink key={`${group.label}-${g}`} href={group.href} className="block py-1 text-white/70">
                                      {group.label}
                                    </SmartLink>
                                  )
                                )}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </>
                    )}
                  </li>
                ))}
              </ul>

              <div className="mt-8 grid gap-3">
                {cta.label && (
                  <SmartLink href={cta.href} className="btn btn-primary w-full">
                    {cta.label}
                  </SmartLink>
                )}
                {contact.phone && (
                  <a href={contact.phoneHref} className="btn btn-ghost-light w-full">
                    <Phone className="size-4" aria-hidden="true" />
                    {contact.phone}
                  </a>
                )}
                {contact.whatsappHref !== '#' && (
                  <a href={contact.whatsappHref} target="_blank" rel="noopener noreferrer" className="btn btn-ghost-light w-full">
                    <WhatsAppIcon className="size-5 text-whatsapp" />
                    WhatsApp us
                  </a>
                )}
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}