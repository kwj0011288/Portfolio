import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import PropTypes from "prop-types";
import { useClickOutside } from "./hooks/useClickOutside";

const NAV_ITEMS = [
  { label: "About", link: "#about" },
  { label: "Skills", link: "#skills" },
  { label: "Experience", link: "#work" },
  { label: "Projects", link: "#projects" },
  // { label: "Blog", link: "#blog" },
  { label: "Contact", link: "#contact" },
];

const MD_MAX = "(max-width: 767px)";

const Navbar = ({ blogRoute, navOpen, setNavOpen, menuButtonRef }) => {
  const [visibleSection, setVisibleSection] = useState("#about");
  const activeLink = blogRoute ? "#blog" : visibleSection;
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia(MD_MAX).matches : false
  );
  const [menuCoords, setMenuCoords] = useState({ top: 0, right: 0 });
  const navRef = useRef(null);

  useEffect(() => {
    const mm = window.matchMedia(MD_MAX);
    const sync = () => setIsMobile(mm.matches);
    mm.addEventListener("change", sync);
    return () => mm.removeEventListener("change", sync);
  }, []);

  const updateMenuAnchor = useCallback(() => {
    if (!isMobile || !menuButtonRef?.current) return;
    const r = menuButtonRef.current.getBoundingClientRect();
    setMenuCoords({ top: r.bottom + 6, right: window.innerWidth - r.right });
  }, [isMobile, menuButtonRef]);

  useLayoutEffect(() => {
    updateMenuAnchor();
  }, [updateMenuAnchor, navOpen]);

  useEffect(() => {
    if (!isMobile) return;
    window.addEventListener("resize", updateMenuAnchor);
    return () => window.removeEventListener("resize", updateMenuAnchor);
  }, [isMobile, updateMenuAnchor]);

  useClickOutside({
    ref: [navRef, menuButtonRef],
    eventType: "pointerdown",
    callback: () => {
      if (isMobile && navOpen) {
        setNavOpen?.(false);
      }
    },
  });

  useEffect(() => {
    if (blogRoute) return;

    const syncSection = () => {
      const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      const current = NAV_ITEMS.findLast(({ link }) => (
        document.getElementById(link.slice(1))?.getBoundingClientRect().top <= 150
      ));
      setVisibleSection(atBottom ? "#contact" : current?.link ?? "#about");
    };

    syncSection();
    window.addEventListener("scroll", syncSection, { passive: true });
    window.addEventListener("resize", syncSection);
    return () => {
      window.removeEventListener("scroll", syncSection);
      window.removeEventListener("resize", syncSection);
    };
  }, [blogRoute]);

  const mobileStyle =
    isMobile
      ? {
          position: "fixed",
          top: menuCoords.top,
          right: menuCoords.right,
          left: "auto",
          marginTop: 0,
        }
      : undefined;

  return (
    <nav
      ref={navRef}
      id="site-nav"
      className={`navbar ${navOpen ? "active" : ""}`}
      style={mobileStyle}
      aria-label="Primary"
      aria-hidden={isMobile && !navOpen}
    >
      {NAV_ITEMS.map(({ label, link }) => (
        <a
          key={label}
          href={link}
          className={`nav-link ${link === activeLink ? "active" : ""}`}
          aria-current={link === activeLink ? "location" : undefined}
          onClick={() => { if (isMobile) setNavOpen?.(false); }}
        >
          {label}
        </a>
      ))}
    </nav>
  );
};

Navbar.propTypes = {
  blogRoute: PropTypes.bool.isRequired,
  navOpen: PropTypes.bool.isRequired,
  setNavOpen: PropTypes.func,
  menuButtonRef: PropTypes.shape({ current: PropTypes.any }),
};

export default Navbar;
