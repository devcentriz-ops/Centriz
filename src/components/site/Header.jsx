'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, Mail, Menu, Phone, X } from 'lucide-react';
import { SmartLink } from '@/components/site/primitives';
import { Logo } from '@/components/site/Logo';
import { WhatsAppIcon } from '@/components/icons';
import { cn } from '@/lib/utils';

const EASE = [0.16, 1, 0.3, 1];

const hasChildren = (item) => Array.isArray(item.children) && item.children.length > 0;
const isMega = (item) => hasChildren(item) && item.children.some(hasChildren);

function isActive(pathname, href = '') {
  const path = href.split('#')[0];
  if (!path || path === '/') return false;
  return pathname === path || pathname.startsWith(`${path}/`);
}

// A desktop menu item, white on the navy glass. A fine line in the brand colours draws in
// under it on hover and stays under the current page.
const navItem = (on) =>
  cn(
    'relative inline-flex h-11 items-center gap-1.5 px-3.5 text-[0.95rem] font-semibold transition-colors',
    'after:absolute after:inset-x-3.5 after:bottom-1 after:h-0.5 after:origin-left after:rounded-full after:bg-[linear-gradient(90deg,var(--cz-glow),var(--cz-accent))] after:transition-transform after:duration-300',
    on ? 'text-white after:scale-x-100' : 'text-white/80 after:scale-x-0 hover:text-white hover:after:scale-x-100'
  );

export function Header({ general, nav = [], cta, topbar, contact }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(null); // index of the open desktop menu
  const [mobileOpen, setMobileOpen] = useState(false);
  const [expanded, setExpanded] = useState(null); // open group in the mobile menu
  const [panelMax, setPanelMax] = useState(null); // tallest the mobile menu may grow
  const [scrolled, setScrolled] = useState(false); // true once the page has moved under the bar
  const closeTimer = useRef(null);
  const barRef = useRef(null);

  // The desktop glass is clear at the top of the page and deepens once content scrolls under it.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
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

  // While the mobile menu is open the page behind it does not scroll.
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

  function toggleMobile() {
    if (!mobileOpen && barRef.current) {
      // The menu may fill the screen below the bar, and scrolls inside itself beyond that.
      setPanelMax(Math.max(240, window.innerHeight - barRef.current.getBoundingClientRect().bottom - 20));
    }
    setMobileOpen((v) => !v);
  }

  return (
    <>
      {/* Contact strip: scrolls away with the page */}
      {topbar.show && (
        <div className="on-dark hidden bg-[color-mix(in_oklab,var(--cz-ink)_78%,black)] text-[0.82rem] text-white/70 lg:block">
          <div className="wrap flex h-10 items-center justify-between gap-6">
            <div className="flex items-center gap-7">
              {contact.phone && (
                <a href={contact.phoneHref} className="inline-flex items-center gap-2 transition-colors hover:text-white">
                  <Phone className="size-3.5 text-white/55" aria-hidden="true" />
                  {contact.phone}
                </a>
              )}
              {contact.email && (
                <a href={`mailto:${contact.email}`} className="inline-flex items-center gap-2 transition-colors hover:text-white">
                  <Mail className="size-3.5 text-white/55" aria-hidden="true" />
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
                <SmartLink href={topbar.linkHref} className="font-semibold text-white underline decoration-white/40 decoration-1 underline-offset-[5px] transition-colors hover:decoration-white">
                  {topbar.linkLabel}
                </SmartLink>
              )}
            </div>
          </div>
        </div>
      )}

      {/* The navbar: a frosted-glass bar that floats over the page and stays in view */}
            <header className="cz-nav" data-scrolled={scrolled ? '' : undefined}>
        {/* Dims the page behind the open mobile menu */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-ink/45 backdrop-blur-[3px] lg:hidden"
              onClick={() => setMobileOpen(false)}
              aria-hidden="true"
            />
          )}
        </AnimatePresence>

        <div className="wrap pt-3 lg:pt-4">
          <div ref={barRef} className="relative">
            {/* The glass sits on its own layer so the menus below can be glass as well */}
            {/* Light glass on phones, navy glass on desktop (.cz-navglass in globals.css) */}
            <span className="cz-glass cz-navglass absolute inset-0 rounded-[1.35rem]" aria-hidden="true" />
            {/* A hairline in the brand colours along the foot of the desktop bar */}
            <span className="absolute inset-x-14 bottom-0 hidden h-px bg-[linear-gradient(90deg,transparent,var(--cz-glow),var(--cz-accent),transparent)] lg:block" aria-hidden="true" />

            <div className="relative flex h-[3.75rem] items-center justify-between gap-3 pl-4 pr-2 sm:pl-5 lg:h-[4.6rem] lg:pl-3 lg:pr-3.5">
              {/* On the navy bar the logo keeps its own colours by sitting on a white plate */}
              <SmartLink href="/" aria-label={`${general.siteName} home`} className="shrink-0 rounded-lg lg:rounded-[0.95rem] lg:bg-white lg:px-4 lg:py-2.5 lg:shadow-[0_10px_24px_-12px_rgb(0_0_0/0.7)]">
                <Logo general={general} />
              </SmartLink>

              {/* Desktop navigation */}
              <nav aria-label="Main" className="hidden lg:block">
                <ul className="flex items-center gap-0.5">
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
                              initial={{ opacity: 0, y: -8, scale: 0.985 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              exit={{ opacity: 0, y: -6, scale: 0.985 }}
                              transition={{ duration: 0.2, ease: EASE }}
                              // The padding keeps the pointer inside the menu while it crosses the gap under the bar
                              className={cn('absolute top-full z-50 origin-top pt-2.5', mega ? 'inset-x-0' : 'left-0 min-w-64')}
                            >
                              {mega ? (
                                <div className="cz-glass-navy on-dark rounded-[1.35rem] p-3">
                                  <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${Math.min(item.children.length, 4)}, minmax(0, 1fr))` }}>
                                    {item.children.map((group, g) => (
                                      <div key={`${group.label}-${g}`} className="rounded-2xl border border-transparent p-4 transition-colors hover:border-white/10 hover:bg-white/[0.06]">
                                        <SmartLink href={group.href} className="font-display text-[1.06rem] font-bold leading-tight text-white">
                                          {group.label}
                                        </SmartLink>
                                        <span className="mt-2.5 block h-px w-8 bg-[linear-gradient(90deg,var(--cz-glow),var(--cz-accent))]" aria-hidden="true" />
                                        <ul className="mt-2.5">
                                          {(group.children || []).map((link, l) => (
                                            <li key={`${link.label}-${l}`}>
                                              <SmartLink href={link.href} className="block py-1.5 text-[0.92rem] leading-snug text-white/70 transition-colors hover:text-white">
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
                                <ul className="cz-glass-navy on-dark rounded-2xl p-2">
                                  {item.children.map((link, l) => (
                                    <li key={`${link.label}-${l}`}>
                                      <SmartLink href={link.href} className="block rounded-xl px-3 py-2 text-[0.94rem] font-medium text-white/80 transition-colors hover:bg-white/[0.08] hover:text-white">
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

              <div className="flex items-center gap-1.5">
                {cta.label && (
                  <SmartLink href={cta.href} className="btn btn-primary btn-sm hidden sm:inline-flex">
                    {cta.label}
                  </SmartLink>
                )}
                <button
                  type="button"
                  className="inline-flex size-11 items-center justify-center rounded-full text-ink transition-colors hover:bg-ink/[0.07] lg:hidden"
                  aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
                  aria-expanded={mobileOpen}
                  onClick={toggleMobile}
                >
                  {mobileOpen ? <X className="size-6" /> : <Menu className="size-6" />}
                </button>
              </div>
            </div>

            {/* Mobile menu: a glass sheet that drops from the bar */}
            <AnimatePresence>
              {mobileOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.98 }}
                  transition={{ duration: 0.24, ease: EASE }}
                  className="cz-glass-strong absolute inset-x-0 top-full z-40 mt-2.5 origin-top overflow-y-auto overscroll-contain rounded-[1.35rem] lg:hidden"
                  style={{ maxHeight: panelMax || undefined }}
                >
                  <nav aria-label="Mobile" className="p-3">
                    <ul>
                      {nav.map((item, i) => (
                        <li key={`${item.label}-${i}`}>
                          {!hasChildren(item) ? (
                            <SmartLink href={item.href} className="block rounded-xl px-3 py-3 font-display text-[1.12rem] font-bold text-ink transition-colors hover:bg-mist">
                              {item.label}
                            </SmartLink>
                          ) : (
                            <>
                              <button
                                type="button"
                                className="flex w-full items-center justify-between rounded-xl px-3 py-3 text-left font-display text-[1.12rem] font-bold text-ink transition-colors hover:bg-mist"
                                aria-expanded={expanded === i}
                                onClick={() => setExpanded(expanded === i ? null : i)}
                              >
                                {item.label}
                                <ChevronDown className={cn('size-5 text-royal transition-transform', expanded === i && 'rotate-180')} aria-hidden="true" />
                              </button>
                              <AnimatePresence initial={false}>
                                {expanded === i && (
                                  <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: 'auto', opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    transition={{ duration: 0.25, ease: EASE }}
                                    className="overflow-hidden"
                                  >
                                    <div className="space-y-4 px-3 pb-4 pt-1">
                                      {item.href && (
                                        <SmartLink href={item.href} className="block text-[0.95rem] font-semibold text-royal">
                                          View all {item.label.toLowerCase()}
                                        </SmartLink>
                                      )}
                                      {item.children.map((group, g) =>
                                        hasChildren(group) ? (
                                          <div key={`${group.label}-${g}`}>
                                            <SmartLink href={group.href} className="block font-semibold text-ink">
                                              {group.label}
                                            </SmartLink>
                                            <ul className="mt-1.5 border-l border-line pl-4">
                                              {group.children.map((link, l) => (
                                                <li key={`${link.label}-${l}`}>
                                                  <SmartLink href={link.href} className="block py-1.5 text-body">
                                                    {link.label}
                                                  </SmartLink>
                                                </li>
                                              ))}
                                            </ul>
                                          </div>
                                        ) : (
                                          <SmartLink key={`${group.label}-${g}`} href={group.href} className="block py-1 text-body">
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

                    <div className="mt-3 grid gap-2.5 border-t border-line pt-4">
                      {cta.label && (
                        <SmartLink href={cta.href} className="btn btn-primary w-full">
                          {cta.label}
                        </SmartLink>
                      )}
                      {contact.phone && (
                        <a href={contact.phoneHref} className="btn btn-outline w-full">
                          <Phone className="size-4" aria-hidden="true" />
                          {contact.phone}
                        </a>
                      )}
                      {contact.whatsappHref !== '#' && (
                        <a href={contact.whatsappHref} target="_blank" rel="noopener noreferrer" className="btn btn-outline w-full">
                          <WhatsAppIcon className="size-5 text-whatsapp" />
                          WhatsApp us
                        </a>
                      )}
                    </div>
                  </nav>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>
    </>
  );
}