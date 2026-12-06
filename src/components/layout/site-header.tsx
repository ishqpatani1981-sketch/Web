"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Menu, Phone, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { Wordmark } from "@/components/brand/wordmark";
import { LUXE } from "@/components/motion/section-reveal";
import { buttonClasses } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { contact, mainNav } from "@/lib/site";

/** Pages that open with a full-bleed dark image, where the header starts transparent. */
const OVERLAY_ROUTES = new Set(["/", "/about", "/services"]);

type NavItem = (typeof mainNav)[number];

function isActive(item: NavItem, pathname: string, type: string | null): boolean {
  const [path, query] = item.href.split("?");
  if (!query) return pathname === path || pathname.startsWith(`${path}/`);
  const wanted = new URLSearchParams(query).get("type");
  return pathname === path && type === wanted;
}

function DesktopLink({ item, active, onDark }: { item: NavItem; active: boolean; onDark: boolean }) {
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group/nav relative py-2 text-[0.8125rem] font-medium tracking-[0.04em] transition-colors duration-300",
        onDark ? "text-white/85 hover:text-white" : "text-ink-soft hover:text-ink",
        active && (onDark ? "text-white" : "text-ink"),
      )}
    >
      {item.label}
      <span
        aria-hidden="true"
        className={cn(
          "absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 transition-transform duration-500 ease-[var(--ease-luxe)] group-hover/nav:scale-x-100",
          onDark ? "bg-white" : "bg-plum-700",
          active && "scale-x-100",
        )}
      />
    </Link>
  );
}

/** Reads the query string (Buy vs Rent) inside its own Suspense boundary. */
function QueryAwareLink(props: { item: NavItem; pathname: string; onDark: boolean }) {
  const type = useSearchParams().get("type");
  return <DesktopLink item={props.item} onDark={props.onDark} active={isActive(props.item, props.pathname, type)} />;
}

function NavLinks({ pathname, onDark }: { pathname: string; onDark: boolean }) {
  return (
    <ul className="flex items-center gap-8 xl:gap-10">
      {mainNav.map((item) => (
        <li key={item.href}>
          {item.href.includes("?") ? (
            <Suspense fallback={<DesktopLink item={item} onDark={onDark} active={false} />}>
              <QueryAwareLink item={item} pathname={pathname} onDark={onDark} />
            </Suspense>
          ) : (
            <DesktopLink item={item} onDark={onDark} active={isActive(item, pathname, null)} />
          )}
        </li>
      ))}
    </ul>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  const [scrolled, setScrolled] = useState(false);
  // Hidden/open states remember the page they were set on, so they reset on navigation.
  const [hiddenOn, setHiddenOn] = useState<string | null>(null);
  const [menuOn, setMenuOn] = useState<string | null>(null);
  const menuOpen = menuOn === pathname;
  const hidden = hiddenOn === pathname && !menuOpen;
  const overlay = OVERLAY_ROUTES.has(pathname);
  const onDark = menuOpen || (overlay && !scrolled);

  const menuButton = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let lastY = window.scrollY;
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      setScrolled(y > 24);
      const delta = y - lastY;
      if (Math.abs(delta) > 8) {
        setHiddenOn(delta > 0 && y > 420 ? window.location.pathname : null);
        lastY = y;
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    frame = requestAnimationFrame(update);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const closeMenu = useCallback((returnFocus = true) => {
    setMenuOn(null);
    if (returnFocus) requestAnimationFrame(() => menuButton.current?.focus());
  }, []);

  // While the menu is open: lock page scroll, close on Escape, move focus into the menu.
  useEffect(() => {
    if (!menuOpen) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeMenu();
    };
    document.addEventListener("keydown", onKey);
    const focusFirst = requestAnimationFrame(() => panel.current?.querySelector<HTMLElement>("a, button")?.focus());
    return () => {
      root.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
      cancelAnimationFrame(focusFirst);
    };
  }, [menuOpen, closeMenu]);

  // Keep keyboard focus inside the open menu.
  const trapFocus = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Tab" || !panel.current) return;
    const items = [...panel.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])")];
    if (items.length === 0) return;
    const firstItem = items[0];
    const lastItem = items[items.length - 1];
    if (event.shiftKey && document.activeElement === firstItem) {
      event.preventDefault();
      lastItem.focus();
    } else if (!event.shiftKey && document.activeElement === lastItem) {
      event.preventDefault();
      firstItem.focus();
    }
  };

  return (
    <>
      <header
        data-site-header=""
        onFocusCapture={() => setHiddenOn(null)}
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[transform,background-color,box-shadow,color] duration-500 ease-[var(--ease-luxe)]",
          hidden ? "-translate-y-full" : "translate-y-0",
          onDark ? "text-white" : "text-ink",
          !onDark && "bg-ivory/85 shadow-[0_1px_0_0_var(--color-line)] backdrop-blur-xl backdrop-saturate-150",
        )}
      >
        {overlay && !scrolled && !menuOpen ? (
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-black/45 to-transparent" />
        ) : null}
        <div className="container-page relative flex h-[var(--header-h)] items-center justify-between gap-6">
          <Link
            href="/"
            className={cn("relative z-10 -my-2 py-2 transition-colors duration-500", onDark ? "text-white" : "text-plum-700")}
            aria-label="Major Estates home"
          >
            <Wordmark title={null} className="h-[1.35rem] w-auto sm:h-[1.55rem]" />
          </Link>

          <nav aria-label="Main" className="hidden lg:block">
            <NavLinks pathname={pathname} onDark={onDark} />
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <a
              href={contact.phoneHref}
              className={cn(
                "hidden items-center gap-2.5 rounded-full px-3 py-2 text-[0.8125rem] font-medium tracking-[0.02em] transition-colors md:inline-flex",
                onDark ? "text-white/90 hover:text-white" : "text-ink-soft hover:text-plum-700",
              )}
            >
              <Phone aria-hidden="true" className="h-4 w-4" strokeWidth={1.5} />
              <span className="tabular">{contact.phone}</span>
            </a>
            <Link
              href="/valuation"
              className={cn(
                buttonClasses({ variant: onDark ? "light" : "primary", className: "hidden h-10! px-5! sm:inline-flex" }),
              )}
            >
              Book a valuation
            </Link>
            <a
              href={contact.phoneHref}
              aria-label={`Call ${contact.phone}`}
              className={cn(
                "inline-flex h-11 w-11 items-center justify-center rounded-full border transition-colors md:hidden",
                onDark ? "border-white/40 text-white" : "border-line-strong text-ink",
              )}
            >
              <Phone aria-hidden="true" className="h-[1.05rem] w-[1.05rem]" strokeWidth={1.5} />
            </a>
            <button
              ref={menuButton}
              type="button"
              aria-expanded={menuOpen}
              aria-controls="site-menu"
              aria-label="Open menu"
              onClick={() => setMenuOn(pathname)}
              className={cn(
                "inline-flex h-11 w-11 items-center justify-center rounded-full border transition-colors lg:hidden",
                onDark ? "border-white/40 text-white" : "border-line-strong text-ink",
              )}
            >
              <Menu aria-hidden="true" className="h-5 w-5" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen ? (
          <motion.div
            id="site-menu"
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            onKeyDown={trapFocus}
            className="fixed inset-0 z-[60] flex flex-col overflow-y-auto bg-plum-950 text-white lg:hidden"
            initial={reduceMotion ? { opacity: 0 } : { clipPath: "inset(0 0 100% 0)" }}
            animate={reduceMotion ? { opacity: 1 } : { clipPath: "inset(0 0 0% 0)" }}
            exit={reduceMotion ? { opacity: 0 } : { clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: reduceMotion ? 0.2 : 0.75, ease: LUXE }}
          >
            <div className="container-page flex h-[var(--header-h)] shrink-0 items-center justify-between">
              <Link href="/" onClick={() => closeMenu(false)} aria-label="Major Estates home" className="-my-2 py-2">
                <Wordmark title={null} className="h-[1.35rem] w-auto sm:h-[1.55rem]" />
              </Link>
              <button
                type="button"
                onClick={() => closeMenu()}
                aria-label="Close menu"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/40"
              >
                <X aria-hidden="true" className="h-5 w-5" strokeWidth={1.5} />
              </button>
            </div>
            <nav aria-label="Main" className="container-page flex flex-1 flex-col justify-center py-10">
              <ul className="space-y-1">
                {[{ label: "Home", href: "/" }, ...mainNav, { label: "Book a valuation", href: "/valuation" }].map((item, i) => (
                  <motion.li
                    key={item.href}
                    initial={reduceMotion ? false : { opacity: 0, y: 28 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, ease: LUXE, delay: 0.18 + i * 0.05 }}
                  >
                    <Link
                      href={item.href}
                      onClick={() => closeMenu(false)}
                      className="font-display block py-1.5 text-[clamp(2.25rem,9vw,3.5rem)] leading-tight text-white/90 transition-colors hover:text-white"
                    >
                      {item.label}
                    </Link>
                  </motion.li>
                ))}
              </ul>
            </nav>
            <motion.div
              initial={reduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.5 }}
              className="container-page grid shrink-0 gap-6 border-t border-white/15 py-8 text-sm text-white/70 sm:grid-cols-2"
            >
              <div>
                <p className="eyebrow mb-2 text-white/50">Call</p>
                <a href={contact.phoneHref} className="tabular text-lg text-white">
                  {contact.phone}
                </a>
              </div>
              <div>
                <p className="eyebrow mb-2 text-white/50">Visit</p>
                <p>
                  {contact.address.street}, {contact.address.locality}, {contact.address.town} {contact.address.postcode}
                </p>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
