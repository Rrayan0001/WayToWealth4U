"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { BrandMark } from "@/components/BrandMark";

import styles from "./Navbar.module.css";

const links = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/about#dsa-agent", label: "Loan DSA Agents" },
  { href: "/projects", label: "Projects" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [hash, setHash] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const brandRef = useRef<HTMLAnchorElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  const closeMenu = () => setOpen(false);

  useEffect(() => {
    if (!open) return;

    const desktop = window.matchMedia("(min-width: 1081px)");
    const button = menuButtonRef.current;
    const brand = brandRef.current;
    const frame = requestAnimationFrame(() => {
      navRef.current?.querySelector("a")?.focus();
    });

    const dismiss = () => {
      closeMenu();
      button?.focus({ preventScroll: true });
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") dismiss();
      if (event.key !== "Tab") return;
      if (event.shiftKey && document.activeElement === brand) {
        event.preventDefault();
        button?.focus();
      } else if (!event.shiftKey && document.activeElement === button) {
        event.preventDefault();
        brand?.focus();
      }
    };

    desktop.addEventListener("change", closeMenu);
    document.addEventListener("keydown", handleKey);

    return () => {
      cancelAnimationFrame(frame);
      desktop.removeEventListener("change", closeMenu);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  useEffect(() => {
    const timeoutId = window.setTimeout(closeMenu, 0);

    return () => window.clearTimeout(timeoutId);
  }, [pathname]);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    // Check initial scroll position
    handleScroll();

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const isHome = pathname === "/";
  const isScrolled = scrolled || !isHome;
  let current = pathname;
  if (open && pathname === "/about" && hash === "#dsa-agent") current += hash;
  if (open && pathname.startsWith("/services/")) current = "/services";

  return (
    <header className={`${styles.header} ${isScrolled ? styles.scrolled : ""} ${open ? styles.expanded : ""}`.trim()}>
      {open ? <div className={styles.backdrop} onClick={() => {
        closeMenu();
        menuButtonRef.current?.focus({ preventScroll: true });
      }} aria-hidden /> : null}

      <div className={`${styles.inner} container`}>
        <Link ref={brandRef} href="/#home-hero" className={styles.brandLink} onClick={closeMenu} aria-label="WealthRise Capitals home">
          <BrandMark compact className={styles.brandMark} />
        </Link>

        <nav
          id="main-navigation"
          data-lenis-prevent
          ref={navRef}
          className={`${styles.nav} ${open ? styles.navOpen : ""}`.trim()}
          aria-label="Main navigation"
        >
          <div className={styles.navKicker}>
            <span>Menu</span>
            <small>Explore WealthRise Capitals</small>
          </div>

          <div className={styles.navList}>
            {links.map((link) => {
              const active = current === link.href;

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`${styles.navLink} ${active ? styles.active : ""}`.trim()}
                  onClick={closeMenu}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>
        </nav>

        <button
          ref={menuButtonRef}
          type="button"
          className={`${styles.menuButton} ${open ? styles.menuButtonOpen : ""}`.trim()}
          onClick={() => {
            setHash(window.location.hash);
            setOpen((current) => !current);
          }}
          aria-controls="main-navigation"
          aria-expanded={open}
          aria-label={open ? "Close navigation menu" : "Open navigation menu"}
        >
          <span />
          <span />
          <span />
        </button>
      </div>
    </header>
  );
}
