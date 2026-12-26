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
    <header ref={barRef} className="sticky top-0 z-50">
      {topbar.show && (
        <div className="hidden bg-ink text-[0.82rem] text-white/80 lg:block">
          <div className="wrap flex h-10 items-center justify-between gap-6">
            <div className="flex items-center gap-6">
              {contact.email && (
                <a href={`mailto:${contact.email}`} className="inline-flex items-center gap-2 hover:text-white">
                  <Mail className="size-3.5" aria-hidden="true" />
                  {contact.email}
                </a>
              )}
              {contact.phone && (
                <a href={contact.phoneHref} className="inline-flex items-center gap-2 hover:text-white">
                  <Phone className="size-3.5" aria-hidden="true" />
                  {contact.phone}
                </a>
              )}
            </div>
            <div className="flex items-center gap-6">
              {contact.whatsappHref !== '#' && (
                <a href={contact.whatsappHref} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-white">
                  <WhatsAppIcon className="size-4" />
                  WhatsApp us
                </a>
              )}
              {topbar.linkLabel && (
                <SmartLink href={topbar.linkHref} className="font-semibold text-white underline decoration-accent decoration-2 underline-offset-4 hover:decoration-white">
                  {topbar.linkLabel}
                </SmartLink>
              )}
            </div>
          </div>
        </div>
      )}

      <div
        className={cn(
          'border-b bg-white/85 backdrop-blur-xl transition-[box-shadow,border-color] duration-300',
          scrolled || open !== null ? 'border-line shadow-[0_10px_30px_-18px_rgb(20_27_77/0.35)]' : 'border-transparent'
        )}
      >
        <div className="wrap flex h-[4.5rem] items-center justify-between gap-4">
          <SmartLink href="/" aria-label={`${general.siteName} home`} className="shrink-0">
            <Logo general={general} />
          </SmartLink>

          {/* Desktop navigation */}
          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {nav.map((item, i) => {
                const active = isActive(pathname, item.href);
                if (!hasChildren(item)) {
                  return (
                    <li key={`${item.label}-${i}`}>
                      <SmartLink
                        href={item.href}
                        className={cn(
                          'rounded-ctl px-3.5 py-2 text-[0.95rem] font-medium transition-colors hover:bg-mist hover:text-ink',
                          active ? 'text-ink' : 'text-body'
                        )}
                        aria-current={active ? 'page' : undefined}
                      >
                        {item.label}
                      </SmartLink>
                    </li>
                  );
                }
                const mega = isMega(item);
                return (
                  <li key={`${item.label}-${i}`} className={mega ? 'static' : 'relative'} onMouseEnter={() => hoverOpen(i)} onMouseLeave={hoverClose}>
                    <button
                      type="button"
                      aria-expanded={open === i}
                      aria-haspopup="true"
                      onClick={() => setOpen(open === i ? null : i)}
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-ctl px-3.5 py-2 text-[0.95rem] font-medium transition-colors hover:bg-mist hover:text-ink',
                        open === i || active ? 'text-ink' : 'text-body',
                        open === i && 'bg-mist'
                      )}
                    >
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
                          className={cn(
                            'absolute z-50',
                            mega ? 'inset-x-0 top-full' : 'left-0 top-full min-w-60 pt-3'
                          )}
                        >
                          {mega ? (
                            <div className="border-b border-line bg-white shadow-float">
                              <div className="wrap grid gap-x-10 gap-y-8 py-9" style={{ gridTemplateColumns: `repeat(${Math.min(item.children.length, 4)}, minmax(0, 1fr))` }}>
                                {item.children.map((group, g) => (
                                  <div key={`${group.label}-${g}`}>
                                    <SmartLink href={group.href} className="font-display text-lg font-semibold text-ink hover:text-royal">
                                      {group.label}
                                    </SmartLink>
                                    <ul className="mt-3 space-y-0.5 border-t border-line pt-3">
                                      {(group.children || []).map((link, l) => (
                                        <li key={`${link.label}-${l}`}>
                                          <SmartLink
                                            href={link.href}
                                            className="-mx-2 block rounded-md px-2 py-1.5 text-[0.93rem] text-body transition-colors hover:bg-mist hover:text-ink"
                                          >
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
                            <ul className="rounded-card border border-line bg-white p-2 shadow-float">
                              {item.children.map((link, l) => (
                                <li key={`${link.label}-${l}`}>
                                  <SmartLink href={link.href} className="block rounded-md px-3 py-2 text-[0.95rem] text-body hover:bg-mist hover:text-ink">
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
              className="inline-flex size-11 items-center justify-center rounded-ctl text-ink hover:bg-mist lg:hidden"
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
            className="fixed inset-x-0 bottom-0 top-[4.5rem] z-40 overflow-y-auto overscroll-contain bg-white lg:hidden"
          >
            <nav aria-label="Mobile" className="wrap pb-10 pt-2">
              <ul className="divide-y divide-line">
                {nav.map((item, i) => (
                  <li key={`${item.label}-${i}`}>
                    {!hasChildren(item) ? (
                      <SmartLink href={item.href} className="block py-4 font-display text-xl font-semibold text-ink">
                        {item.label}
                      </SmartLink>
                    ) : (
                      <>
                        <button
                          type="button"
                          className="flex w-full items-center justify-between py-4 text-left font-display text-xl font-semibold text-ink"
                          aria-expanded={expanded === i}
                          onClick={() => setExpanded(expanded === i ? null : i)}
                        >
                          {item.label}
                          <ChevronDown className={cn('size-5 transition-transform', expanded === i && 'rotate-180')} aria-hidden="true" />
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
                                      <ul className="mt-2 space-y-1 border-l border-line pl-4">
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

              <div className="mt-8 grid gap-3">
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
    </header>
  );
}
