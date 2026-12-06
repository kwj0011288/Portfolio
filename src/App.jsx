/*Components*/
import Header from "./components/Header";
import Hero from "./components/Hero";
// import About from "./components/About";
import Skill from "./components/Skill";
import Projects from "./components/Projects";
import Work from "./components/Work";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import PersonalStatement from "./components/PersonalStatement";
import Blog from "./components/Blog";
import BlogPost from "./components/BlogPost";
import BlogSection from "./components/BlogSection";
import { projects } from "./components/Projects";
import { workItem } from "./components/Work";

import {
  LanguageContext,
  readStoredLanguage,
  storeLanguage,
} from "./lib/language";
import { useAssetDragGuard } from "./lib/useAssetDragGuard";

import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { createContext, useState, useEffect, useLayoutEffect, useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

// Create Theme Context
export const ThemeContext = createContext();

const App = () => {
  const siteUrl = "https://kimwonjae.com";
  const previousDesignUrl = `${siteUrl}/legacy/`;
  const dragGuard = useAssetDragGuard();
  const [theme, setTheme] = useState(() => {
    // Check for stored preference or use system preference
    const savedTheme = localStorage.getItem("theme");
    return savedTheme || "light";
  });

  useEffect(() => {
    // Save theme preference
    localStorage.setItem("theme", theme);

    // Apply theme class to document
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
      root.classList.remove("light");
    } else {
      root.classList.add("light");
      root.classList.remove("dark");
    }
  }, [theme]);

  useEffect(() => {
    const ensureMeta = (selector, attributes) => {
      let element = document.head.querySelector(selector);
      if (!element) {
        element = document.createElement("meta");
        document.head.appendChild(element);
      }

      Object.entries(attributes).forEach(([key, value]) => {
        element.setAttribute(key, value);
      });
    };

    const ensureLink = (selector, attributes) => {
      let element = document.head.querySelector(selector);
      if (!element) {
        element = document.createElement("link");
        document.head.appendChild(element);
      }

      Object.entries(attributes).forEach(([key, value]) => {
        element.setAttribute(key, value);
      });
    };

    ensureMeta('meta[name="description"]', {
      name: "description",
      content:
        "Wonjae Kim is a software engineer building AI automation, mobile apps, SaaS products, and production backend systems.",
    });
    ensureMeta('meta[name="robots"]', {
      name: "robots",
      content: "index, follow, max-image-preview:large",
    });
    ensureMeta('meta[property="og:title"]', {
      property: "og:title",
      content: "Wonjae Kim",
    });
    ensureMeta('meta[property="og:description"]', {
      property: "og:description",
      content:
        "Software engineer focused on AI automation, mobile apps, SaaS, and production backends.",
    });
    ensureMeta('meta[property="og:url"]', {
      property: "og:url",
      content: previousDesignUrl,
    });
    ensureMeta('meta[name="twitter:title"]', {
      name: "twitter:title",
      content: "Wonjae Kim",
    });
    ensureMeta('meta[name="twitter:description"]', {
      name: "twitter:description",
      content:
        "Explore Wonjae Kim's software engineering work across AI automation, mobile apps, SaaS, and backend systems.",
    });
    ensureLink('link[rel="canonical"]', {
      rel: "canonical",
      href: previousDesignUrl,
    });

    const structuredData = {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "Person",
          "@id": `${siteUrl}/#person`,
          name: "Wonjae Kim",
          url: `${siteUrl}/`,
          jobTitle: "Software Engineer",
          description:
            "Software engineer focused on AI automation, mobile apps, SaaS products, and production backend systems.",
          email: "mailto:kwj0011288@gmail.com",
          sameAs: [
            "https://github.com/kwj0011288",
            "https://www.linkedin.com/in/kwj0011288/",
            "https://www.instagram.com/one_jae_kim",
          ],
          knowsAbout: [
            "React",
            "Flutter",
            "Python",
            "Django",
            "FastAPI",
            "OCR",
            "Computer Vision",
            "SaaS",
            "Mobile App Development",
            "Full-Stack Development",
          ],
          alumniOf: {
            "@type": "CollegeOrUniversity",
            name: "University of Maryland",
          },
        },
        {
          "@type": "WebSite",
          "@id": `${siteUrl}/#website`,
          url: `${siteUrl}/`,
          name: "Wonjae Kim",
          description:
            "Personal website for Wonjae Kim.",
          inLanguage: "en",
          publisher: {
            "@id": `${siteUrl}/#person`,
          },
        },
        {
          "@type": "ProfilePage",
          "@id": `${previousDesignUrl}#profile-page`,
          url: previousDesignUrl,
          name: "Wonjae Kim",
          isPartOf: {
            "@id": `${siteUrl}/#website`,
          },
          about: {
            "@id": `${siteUrl}/#person`,
          },
          mainEntity: {
            "@id": `${siteUrl}/#person`,
          },
        },
        {
          "@type": "ItemList",
          "@id": `${siteUrl}/#projects`,
          name: "Software Engineering Projects",
          itemListElement: projects.map((project, index) => ({
            "@type": "CreativeWork",
            position: index + 1,
            name: project.title,
            description: project.description,
            url: project.projectLink || project.githubLink || `${siteUrl}/`,
            keywords: project.tags.join(", "),
          })),
        },
        {
          "@type": "ItemList",
          "@id": `${siteUrl}/#experience`,
          name: "Work Experience",
          itemListElement: workItem.map((item, index) => ({
            "@type": "ListItem",
            position: index + 1,
            item: {
              "@type": "OrganizationRole",
              roleName: item.position,
              startDate: item.startDate,
              endDate: item.endDate === "Present" ? undefined : item.endDate,
              worksFor: {
                "@type": "Organization",
                name: item.label,
              },
              skills: item.tech.join(", "),
            },
          })),
        },
      ],
    };

    let script = document.getElementById("structured-data");
    if (!script) {
      script = document.createElement("script");
      script.id = "structured-data";
      script.type = "application/ld+json";
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(structuredData);
  }, [siteUrl, previousDesignUrl]);

  const toggleTheme = () => {
    setTheme((prevTheme) => (prevTheme === "dark" ? "light" : "dark"));
  };

  // Blog reading language. English is the default; the choice is remembered
  // so it carries across posts.
  const [language, setLanguage] = useState(readStoredLanguage);

  useEffect(() => {
    storeLanguage(language);
  }, [language]);

  const [route, setRoute] = useState(() =>
    typeof window !== "undefined" ? window.location.hash : ""
  );

  useEffect(() => {
    const onHashChange = () => setRoute(window.location.hash);
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const blogMatch = route.match(/^#\/blog(?:\/(.+))?$/);
  const blogRoute = Boolean(blogMatch);
  const blogSlug = blogMatch?.[1];
  const wasBlogRoute = useRef(null);

  const markProjectSection = () => {
    if (window.location.hash === "#projects") return;
    window.history.replaceState(window.history.state, "", "#projects");
    setRoute("#projects");
  };

  useEffect(() => {
    const media = window.matchMedia(
      "(min-width: 768px) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    let cleanup = () => {};

    const sync = () => {
      cleanup();
      cleanup = () => {};
      if (!media.matches) return;

      const lenis = new Lenis({ autoRaf: false });
      const tick = (time) => lenis.raf(time * 1000);
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);

      cleanup = () => {
        gsap.ticker.remove(tick);
        lenis.destroy();
      };
    };

    sync();
    media.addEventListener("change", sync);
    return () => {
      media.removeEventListener("change", sync);
      cleanup();
    };
  }, []);

  useLayoutEffect(() => {
    if (blogRoute) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    } else {
      document.title = "Wonjae Kim | Legacy version";
      // Initial deep links and blog-to-section links need the target to mount first.
      if (wasBlogRoute.current !== false && route) {
        const section = document.getElementById(route.slice(1));
        section?.scrollIntoView({ behavior: "instant" });
      }
    }
    wasBlogRoute.current = blogRoute;
  }, [blogRoute, route]);

  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add(
      {
        mobile: "(max-width: 767px), (pointer: coarse)",
        desktop: "(min-width: 768px)",
        reducedMotion: "(prefers-reduced-motion: reduce)",
      },
      ({ conditions }) => {
        const elements = gsap.utils.toArray(".reveal-up, .project-reveal")
          .filter((element) => element.getClientRects().length > 0);

        if (conditions.reducedMotion) {
          gsap.set(elements, { opacity: 1, y: 0 });
          return;
        }

        if (conditions.mobile) {
          // Native CSS transitions keep reveals independent of Safari's scroll events.
          const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
              if (!entry.isIntersecting) return;
              entry.target.classList.add("is-revealed");
              observer.unobserve(entry.target);
            });
          }, { rootMargin: "0px 0px -24px 0px" });

          elements.forEach((element) => {
            element.classList.add("mobile-reveal");
            observer.observe(element);
          });

          return () => {
            observer.disconnect();
            elements.forEach((element) => {
              element.classList.remove("mobile-reveal", "is-revealed");
            });
          };
        }

        elements.forEach((element) => {
          const isProject = element.classList.contains("project-reveal");
          gsap.to(element, {
            scrollTrigger: {
              trigger: element,
              scrub: !isProject,
              start: isProject ? "top bottom-=60" : "-200 bottom",
              ...(!isProject && { end: "bottom 80%" }),
              toggleActions: "play none none reverse",
            },
            opacity: 1,
            y: 0,
            duration: isProject ? 0.45 : 1,
            ease: isProject ? "power2.out" : "power2.inOut",
          });
        });
      },
    );

    return () => media.revert();
  }, { dependencies: [blogRoute, blogSlug], revertOnUpdate: true });

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      <LanguageContext.Provider value={{ language, setLanguage }}>
        <div className="v1-page" {...dragGuard}>
          <Header blogRoute={blogRoute} />
          <main>
            {blogRoute ? (
              blogSlug ? <BlogPost slug={blogSlug} /> : <Blog />
            ) : (
              <>
                <Hero />
                <Skill />
                <Work />
                <Projects onProjectOpen={markProjectSection} />
                <BlogSection />
                <Contact />
              </>
            )}
          </main>
          <Footer />
        </div>
      </LanguageContext.Provider>
    </ThemeContext.Provider>
  );
};

export default App;
