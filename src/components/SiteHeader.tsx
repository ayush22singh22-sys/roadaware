import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ChevronDown,
  Compass,
  Cpu,
  Layers,
  Mail,
  Menu,
  Orbit,
  Phone,
  Radio,
  ShieldAlert,
  Target,
  User,
  X,
} from 'lucide-react';
import { RoadAwareLogo } from './RoadAwareLogo';
import { IconLink } from './IconLink';
import {
  ALL_CONTACT_ICON_LINKS,
  CONTACT_EMAIL,
  CONTACT_PHONE,
  HEADER_SOCIAL_LINKS,
} from '../data/contact';
import { NavGroupItem, NavIconId, PRIMARY_NAV_ITEMS } from '../data/nav';

function renderNavIcon(icon: NavIconId) {
  const cls = 'h-4 w-4 text-[#3D7A37] shrink-0';
  switch (icon) {
    case 'orbit':
      return <Orbit className={cls} aria-hidden="true" />;
    case 'layers':
      return <Layers className={cls} aria-hidden="true" />;
    case 'radio':
      return <Radio className={cls} aria-hidden="true" />;
    case 'compass':
      return <Compass className={cls} aria-hidden="true" />;
    case 'shield-alert':
      return <ShieldAlert className={cls} aria-hidden="true" />;
    case 'cpu':
      return <Cpu className={cls} aria-hidden="true" />;
    case 'user':
      return <User className={cls} aria-hidden="true" />;
    case 'target':
      return <Target className={cls} aria-hidden="true" />;
  }
}

export const SiteHeader: React.FC = () => {
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [expandedAccordionId, setExpandedAccordionId] = useState<string | null>('technology');

  const headerRef = useRef<HTMLElement>(null);
  const hoverTimeoutRef = useRef<number | null>(null);
  const triggerRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const menuRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const hamburgerRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);

  const clearHoverTimer = useCallback(() => {
    if (hoverTimeoutRef.current !== null) {
      window.clearTimeout(hoverTimeoutRef.current);
      hoverTimeoutRef.current = null;
    }
  }, []);

  const closeAllMenus = useCallback(() => {
    clearHoverTimer();
    setOpenDropdownId(null);
    setMobileMenuOpen(false);
  }, [clearHoverTimer]);

  // Shadow appears on sticky bar after scrolling
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close menus on every route/query/hash change
  useEffect(() => {
    closeAllMenus();
  }, [location.pathname, location.search, location.hash, closeAllMenus]);

  // Close desktop dropdown on outside click or Escape key
  useEffect(() => {
    if (!openDropdownId) return;

    const handlePointerDown = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenDropdownId(null);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        const currentId = openDropdownId;
        setOpenDropdownId(null);
        triggerRefs.current[currentId]?.focus();
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [openDropdownId]);

  // Lock body scroll & trap keyboard focus when mobile drawer is open
  useEffect(() => {
    if (!mobileMenuOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const drawerEl = drawerRef.current;
    const focusTimer = window.setTimeout(() => {
      const firstFocusable = drawerEl?.querySelector<HTMLElement>(
        'a[href], button:not([disabled])'
      );
      firstFocusable?.focus();
    }, 20);

    const handleDrawerKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        hamburgerRef.current?.focus();
        return;
      }

      if (e.key === 'Tab' && drawerEl) {
        const focusables = Array.from(
          drawerEl.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleDrawerKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', handleDrawerKeyDown);
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    return () => clearHoverTimer();
  }, [clearHoverTimer]);

  const isRouteActive = (item: NavGroupItem) => {
    if (item.to === '/') return location.pathname === '/';
    return location.pathname === item.to || location.pathname.startsWith(`${item.to}/`);
  };

  const handleDesktopMouseEnter = (id: string) => {
    clearHoverTimer();
    setOpenDropdownId(id);
  };

  const handleDesktopMouseLeave = () => {
    clearHoverTimer();
    hoverTimeoutRef.current = window.setTimeout(() => {
      setOpenDropdownId(null);
    }, 150);
  };

  const focusMenuItem = (groupId: string, index: number) => {
    const container = menuRefs.current[groupId];
    if (!container) return;
    const links = Array.from(container.querySelectorAll<HTMLAnchorElement>('a[role="menuitem"]'));
    if (links.length === 0) return;
    const targetIdx = (index + links.length) % links.length;
    links[targetIdx]?.focus();
  };

  const handleTriggerKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, group: NavGroupItem) => {
    if (!group.items) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpenDropdownId(group.id);
      window.requestAnimationFrame(() => focusMenuItem(group.id, 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setOpenDropdownId(group.id);
      window.requestAnimationFrame(() => focusMenuItem(group.id, group.items!.length - 1));
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setOpenDropdownId((prev) => (prev === group.id ? null : group.id));
    }
  };

  const handleMenuKeyDown = (e: React.KeyboardEvent<HTMLDivElement>, groupId: string) => {
    const container = menuRefs.current[groupId];
    if (!container) return;
    const links = Array.from(container.querySelectorAll<HTMLAnchorElement>('a[role="menuitem"]'));
    const currentIndex = links.findIndex((el) => el === document.activeElement);

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      focusMenuItem(groupId, currentIndex + 1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      focusMenuItem(groupId, currentIndex - 1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      focusMenuItem(groupId, 0);
    } else if (e.key === 'End') {
      e.preventDefault();
      focusMenuItem(groupId, links.length - 1);
    }
  };

  return (
    <>
      {/* Desktop Utility Bar (36 px tall, scrolls away, hidden below 1024px) */}
      <div className="hidden lg:block bg-[#173D22] text-white border-b border-[#255732]">
        <div className="ra-container flex h-9 items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-5 min-w-0">
            <a
              href={CONTACT_EMAIL.href}
              aria-label={`Email RoadAware at ${CONTACT_EMAIL.display}`}
              draggable={false}
              className="inline-flex items-center gap-1.5 text-[#F3F8F1] hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white select-text"
            >
              <Mail className="h-3.5 w-3.5 text-[#86EFAC] shrink-0" aria-hidden="true" />
              <span>{CONTACT_EMAIL.display}</span>
            </a>

            <span className="text-[#4B7F58]" aria-hidden="true">
              |
            </span>

            <a
              href={CONTACT_PHONE.callHref}
              aria-label={`Call RoadAware at ${CONTACT_PHONE.display}`}
              draggable={false}
              className="inline-flex items-center gap-1.5 text-[#F3F8F1] hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white select-text"
            >
              <Phone className="h-3.5 w-3.5 text-[#86EFAC] shrink-0" aria-hidden="true" />
              <span>{CONTACT_PHONE.display}</span>
            </a>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {HEADER_SOCIAL_LINKS.map((item) => (
              <IconLink
                key={item.id}
                brand={item.id}
                href={item.href}
                ariaLabel={item.ariaLabel}
                title={item.tooltip}
                external={item.external}
                surface="dark"
              />
            ))}
          </div>
        </div>
      </div>

      {/* Main Sticky Navigation Bar (~64 px tall, subtle shadow on scroll) */}
      <header
        ref={headerRef}
        className={`sticky top-0 z-40 border-b border-[#DCE8D8] bg-white/95 backdrop-blur-xs transition-shadow duration-200 ${
          scrolled ? 'shadow-sm' : ''
        }`}
      >
        <div className="ra-container flex h-16 items-center justify-between gap-4">
          {/* Brand Logo -> Home */}
          <Link
            to="/"
            onClick={closeAllMenus}
            aria-label="RoadAware Home"
            className="shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3D7A37]"
          >
            <RoadAwareLogo variant="light" className="h-7 sm:h-8" />
          </Link>

          {/* Desktop Primary Navigation (>= 1024px) */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-7 text-sm font-medium"
          >
            {PRIMARY_NAV_ITEMS.map((group) => {
              const active = isRouteActive(group);
              const isOpen = openDropdownId === group.id;

              if (!group.items) {
                return (
                  <Link
                    key={group.id}
                    to={group.to}
                    aria-current={active ? 'page' : undefined}
                    className={`relative py-5 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3D7A37] ${
                      active
                        ? 'font-semibold text-[#3D7A37]'
                        : 'text-[#334155] hover:text-[#3D7A37]'
                    }`}
                  >
                    {group.label}
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-0.5 bg-[#3D7A37]"
                      />
                    )}
                  </Link>
                );
              }

              const menuId = `desktop-dropdown-${group.id}`;

              return (
                <div
                  key={group.id}
                  className="relative"
                  onMouseEnter={() => handleDesktopMouseEnter(group.id)}
                  onMouseLeave={handleDesktopMouseLeave}
                >
                  <button
                    ref={(el) => {
                      triggerRefs.current[group.id] = el;
                    }}
                    type="button"
                    aria-haspopup="true"
                    aria-expanded={isOpen}
                    aria-controls={menuId}
                    onClick={() =>
                      setOpenDropdownId((prev) => (prev === group.id ? null : group.id))
                    }
                    onKeyDown={(e) => handleTriggerKeyDown(e, group)}
                    className={`relative inline-flex items-center gap-1 py-5 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3D7A37] ${
                      active
                        ? 'font-semibold text-[#3D7A37]'
                        : 'text-[#334155] hover:text-[#3D7A37]'
                    }`}
                  >
                    <span>{group.label}</span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform duration-150 motion-reduce:transition-none ${
                        isOpen ? 'rotate-180 text-[#3D7A37]' : ''
                      }`}
                      aria-hidden="true"
                    />
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-0.5 bg-[#3D7A37]"
                      />
                    )}
                  </button>

                  {/* Mega-Menu Lite Dropdown (max 4 items with icon + 1-line description) */}
                  <div
                    ref={(el) => {
                      menuRefs.current[group.id] = el;
                    }}
                    id={menuId}
                    role="menu"
                    aria-label={`${group.label} sections`}
                    onKeyDown={(e) => handleMenuKeyDown(e, group.id)}
                    className={`absolute left-0 top-[calc(100%-2px)] w-80 rounded-xl border border-[#DCE8D8] bg-white p-2 shadow-lg transition-all duration-150 motion-reduce:transition-none ${
                      isOpen
                        ? 'pointer-events-auto translate-y-0 opacity-100 visible'
                        : 'pointer-events-none -translate-y-1 opacity-0 invisible'
                    }`}
                  >
                    <div className="space-y-0.5">
                      {group.items.map((item) => (
                        <Link
                          key={item.to}
                          to={item.to}
                          role="menuitem"
                          tabIndex={isOpen ? 0 : -1}
                          onClick={() => setOpenDropdownId(null)}
                          className="flex items-start gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-[#F3F8F1] focus-visible:bg-[#F3F8F1] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#3D7A37]"
                        >
                          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#DCE8D8] bg-[#F3F8F1]">
                            {renderNavIcon(item.icon)}
                          </span>
                          <span className="min-w-0">
                            <span className="block font-display text-sm font-bold text-[#0E273C]">
                              {item.label}
                            </span>
                            <span className="mt-0.5 block text-xs leading-snug text-[#64748B]">
                              {item.description}
                            </span>
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </nav>

          {/* Desktop Primary Contact CTA + Mobile Hamburger (< 1024px) */}
          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/contact"
              className="hidden lg:inline-flex items-center justify-center rounded-lg bg-[#3D7A37] px-4 py-2 text-sm font-semibold text-white hover:bg-[#2F6A2A] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3D7A37]"
            >
              Contact Us
            </Link>

            <button
              ref={hamburgerRef}
              type="button"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex lg:hidden h-12 w-12 items-center justify-center rounded-lg border border-[#DCE8D8] bg-white text-[#0E273C] hover:bg-[#F3F8F1] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3D7A37]"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile & Tablet Slide-Over Drawer (< 1024px) */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          {/* Dark Green-Tinted Backdrop */}
          <div
            aria-hidden="true"
            onClick={() => {
              setMobileMenuOpen(false);
              hamburgerRef.current?.focus();
            }}
            className="fixed inset-0 bg-[#173D22]/45 backdrop-blur-[2px]"
          />

          {/* Full-Height Right Drawer */}
          <div
            ref={drawerRef}
            id="mobile-nav-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation"
            className="fixed inset-y-0 right-0 flex w-full max-w-sm flex-col bg-white shadow-2xl border-l border-[#DCE8D8]"
          >
            {/* Drawer Header */}
            <div className="flex h-16 shrink-0 items-center justify-between border-b border-[#DCE8D8] px-5">
              <Link
                to="/"
                onClick={closeAllMenus}
                aria-label="RoadAware Home"
                className="focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3D7A37]"
              >
                <RoadAwareLogo variant="light" className="h-7" />
              </Link>
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => {
                  setMobileMenuOpen(false);
                  hamburgerRef.current?.focus();
                }}
                className="inline-flex h-12 w-12 items-center justify-center rounded-lg border border-[#DCE8D8] bg-white text-[#0E273C] hover:bg-[#F3F8F1] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3D7A37]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Scrollable Accordion Navigation Links (48px+ touch targets) */}
            <nav
              aria-label="Drawer Navigation"
              className="flex-1 overflow-y-auto px-5 py-4 space-y-1.5"
            >
              <Link
                to="/"
                onClick={closeAllMenus}
                className={`flex min-h-[48px] items-center rounded-lg px-3 text-base font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3D7A37] ${
                  location.pathname === '/'
                    ? 'bg-[#F3F8F1] text-[#3D7A37]'
                    : 'text-[#0E273C] hover:bg-[#F3F8F1]'
                }`}
              >
                Home
              </Link>

              {PRIMARY_NAV_ITEMS.filter((g) => g.items && g.items.length > 0).map((group) => {
                const isExpanded = expandedAccordionId === group.id;
                const active = isRouteActive(group);

                return (
                  <div
                    key={group.id}
                    className="rounded-xl border border-[#DCE8D8] bg-[#F3F8F1]/40 overflow-hidden"
                  >
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      onClick={() =>
                        setExpandedAccordionId((prev) =>
                          prev === group.id ? null : group.id
                        )
                      }
                      className={`flex min-h-[48px] w-full items-center justify-between px-3.5 text-left text-base font-semibold transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#3D7A37] ${
                        active ? 'text-[#3D7A37]' : 'text-[#0E273C]'
                      }`}
                    >
                      <span>{group.label}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 transition-transform duration-150 motion-reduce:transition-none ${
                          isExpanded ? 'rotate-180 text-[#3D7A37]' : 'text-[#64748B]'
                        }`}
                        aria-hidden="true"
                      />
                    </button>

                    {isExpanded && group.items && (
                      <div className="border-t border-[#DCE8D8] bg-white px-2 py-1.5 space-y-1">
                        <Link
                          to={group.to}
                          onClick={closeAllMenus}
                          className="flex min-h-[48px] items-center rounded-lg px-3 text-sm font-semibold text-[#3D7A37] hover:bg-[#F3F8F1] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#3D7A37]"
                        >
                          {group.label} Overview
                        </Link>
                        {group.items.map((item) => (
                          <Link
                            key={item.to}
                            to={item.to}
                            onClick={closeAllMenus}
                            className="flex min-h-[48px] items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-[#334155] hover:bg-[#F3F8F1] hover:text-[#3D7A37] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#3D7A37]"
                          >
                            {renderNavIcon(item.icon)}
                            <span>{item.label}</span>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>

            {/* Pinned Drawer Footer: Contact Us Button + Social Icon Bar */}
            <div className="shrink-0 border-t border-[#DCE8D8] bg-[#F3F8F1] p-5 space-y-4">
              <Link
                to="/contact"
                onClick={closeAllMenus}
                className="flex min-h-[48px] w-full items-center justify-center rounded-lg bg-[#3D7A37] px-4 py-3 text-sm font-semibold text-white hover:bg-[#2F6A2A] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3D7A37]"
              >
                Contact Us
              </Link>

              <div className="flex flex-wrap items-center justify-center gap-2">
                {ALL_CONTACT_ICON_LINKS.map((item) => (
                  <IconLink
                    key={item.id}
                    brand={item.id}
                    href={item.href}
                    ariaLabel={item.ariaLabel}
                    title={item.tooltip}
                    external={item.external}
                    surface="light"
                    className="h-12 w-12"
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
