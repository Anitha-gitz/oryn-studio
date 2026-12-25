
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Menu, X } from "lucide-react";

const navLinks = [
  { name: "Home", href: "#home" },
  { name: "About", href: "#about" },
  { name: "Services", href: "#services" },
  { name: "Design Studio", href: "/design-studio", isRoute: true },
  { name: "Contact", href: "#contact" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrollingDown, setScrollingDown] = useState(false);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const difference = currentScrollY - lastScrollY.current;

      if (currentScrollY < 40) {
        setScrollingDown(false);
      } else if (difference > 5) {
        setScrollingDown(true);
      } else if (difference < -5) {
        setScrollingDown(false);
      }

      lastScrollY.current = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`floating-navbar ${
        scrollingDown ? "navbar-expanded" : ""
      }`}
    >
      <div className="navbar-layout">
        {/* Logo */}
        <a href="#home" className="navbar-logo">
          ORYN <span>STUDIO</span>
        </a>

        {/* Desktop Navigation */}
        <nav className="nav-links-tab" aria-label="Main navigation">
          {navLinks.map((link) =>
            link.isRoute ? (
              <Link key={link.name} to={link.href} className="nav-tab-link">
                {link.name}
              </Link>
            ) : (
              <a key={link.name} href={link.href} className="nav-tab-link">
                {link.name}
              </a>
            )
          )}
        </nav>

        {/* CTA */}
        <a href="#contact" className="navbar-talk">
          Let's Talk
          <ArrowUpRight size={17} strokeWidth={1.8} />
        </a>

        {/* Mobile Toggle */}
        <button
          type="button"
          className="navbar-mobile-toggle"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile Navigation */}
      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            className="mobile-nav-panel"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22 }}
            aria-label="Mobile navigation"
          >
            {navLinks.map((link, index) => (
              <motion.div
                key={link.name}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.04 }}
              >
                {link.isRoute ? (
                  <Link
                    to={link.href}
                    className="mobile-nav-link"
                    onClick={() => setMenuOpen(false)}
                  >
                    {link.name}
                    <ArrowUpRight size={16} />
                  </Link>
                ) : (
                  <a
                    href={link.href}
                    className="mobile-nav-link"
                    onClick={() => setMenuOpen(false)}
                  >
                    {link.name}
                    <ArrowUpRight size={16} />
                  </a>
                )}
              </motion.div>
            ))}

            <a
              href="#contact"
              className="mobile-nav-cta"
              onClick={() => setMenuOpen(false)}
            >
              Let's Talk
              <ArrowUpRight size={17} />
            </a>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
