import { useRef, useState } from 'react';
// import { BlogSection } from './BlogArchive';
import Navigation from './components/Navigation';
import AboutPhotos from './components/AboutPhotos';
import GlassLink from './components/GlassLink';
import CaseGallery from './components/CaseGallery';
import CaseDialog from './components/CaseDialog';
import ResumeDialog from './components/ResumeDialog';
import PortfolioButton from './components/PortfolioButton';
import Hero from '../components/Hero';
import SkillCard from '../components/Skillcard';
import { skillItem } from '../data/skills';
import useMediaQuery from './components/useMediaQuery';
import { useAssetDragGuard } from '../lib/useAssetDragGuard';
import { projectCases, workCases } from './cases';

function Intro({ reducedMotion }) {
  return (
    <div className="v2-intro font-sans text-base">
      <Hero sectionId="home" headingId="v2-name" layoutClassName="v2-wrap" showCard={!reducedMotion} reflectCard desktopLanyardExtension={0.64} reveal={false}>
        <h1 className="v2-hero-hook" id="v2-name">I build software that gives people time back.</h1>
        <p className="v2-hero-identity">I’m <strong>Wonjae Kim</strong>, a full-stack software engineer.</p>
        <p className="v2-hero-summary">My work spans dental insurance automation, iPhone apps, and backend systems.</p>
      </Hero>
    </div>
  );
}

function About({ onResume }) {
  return (
    <section className="v2-section v2-about" id="about" aria-labelledby="v2-about-title">
      <div className="v2-wrap v2-about-grid">
        <div className="v2-about-copy">
          <h2 className="v2-heading" id="v2-about-title">About me</h2>
          <p className="v2-copy">I studied computer science at the University of Maryland. At Dentalmon, I build tools that help dental teams turn insurance documents into claims they can review and post.</p>
          <p className="v2-copy">I also build iPhone apps. Commute Wake works backward from your arrival time to tell you when to leave and when to wake up.</p>
          <div className="v2-about-links">
            <PortfolioButton aria-haspopup="dialog" onClick={onResume}>Resume</PortfolioButton>
            {/* <GlassLink href="/blogs/">Blogs</GlassLink> */}
          </div>
        </div>
        <AboutPhotos />
      </div>
    </section>
  );
}

function Skills() {
  return (
    <section className="v2-section v2-skills" id="skills" aria-labelledby="v2-skills-title">
      <div className="container">
        <h2 className="v2-heading" id="v2-skills-title">My Skills</h2>
        <ul className="v2-skills-grid font-sans text-base">
          {skillItem.map(({ imgSrc, label, desc }) => (
            <li key={label}>
              <SkillCard imgSrc={imgSrc} label={label === 'TailwindCSS' ? 'Tailwind CSS' : label} desc={desc} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Contact() {
  return (
    <section className="v2-contact v2-section" id="contact" aria-labelledby="v2-contact-title">
      <div className="v2-wrap">
        <h2 className="v2-heading" id="v2-contact-title">Let’s talk.</h2>
        <p className="v2-copy">For engineering roles, projects, or just to say hello.</p>
        <div className="v2-contact-links">
          <GlassLink href="mailto:kwj0011288@gmail.com" primary>Email me</GlassLink>
          <GlassLink href="https://www.linkedin.com/in/kwj0011288/" target="_blank" rel="noreferrer">LinkedIn</GlassLink>
          <GlassLink href="https://github.com/kwj0011288" target="_blank" rel="noreferrer">GitHub</GlassLink>
        </div>
      </div>
    </section>
  );
}

export default function Portfolio() {
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const dragGuard = useAssetDragGuard();
  const [selected, setSelected] = useState(null);
  const [open, setOpen] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);
  const trigger = useRef(null);
  const resumeTrigger = useRef(null);
  const caseSection = selected?.group.toLowerCase();

  const openResume = (event) => {
    resumeTrigger.current = event.currentTarget;
    setResumeOpen(true);
  };

  const openCase = (item, button) => {
    const hash = `#${item.group.toLowerCase()}`;
    if (window.location.hash !== hash) window.history.replaceState(window.history.state, '', hash);
    trigger.current = button;
    setSelected(item);
    setOpen(true);
  };

  return (
    <div className="v2-page" {...dragGuard}>
      <a className="v2-skip" href="#main-content">Skip to content</a>
      <Navigation onResume={openResume} modalOpen={open || resumeOpen} caseSection={open ? caseSection : null} />
      <main id="main-content" tabIndex={-1}>
        <Intro reducedMotion={reducedMotion} />
        <About onResume={openResume} />
        <CaseGallery id="work" title="Work" items={workCases} onSelect={openCase} />
        <CaseGallery id="projects" title="Projects" items={projectCases} onSelect={openCase} />
        <Skills />
        {/* <BlogSection /> */}
      </main>
      <footer>
        <Contact />
        <div className="v2-footer">
          <div className="v2-wrap v2-footer-inner">
            <div className="v2-footer-credit">
              <p>Designed and built by Wonjae Kim.</p>
              <p>© Copyright 2026. Wonjae Kim. All rights reserved.</p>
            </div>
            <GlassLink href="/legacy/" icon={false}>Legacy version</GlassLink>
          </div>
        </div>
      </footer>
      <ResumeDialog open={resumeOpen} onClose={() => setResumeOpen(false)} trigger={resumeTrigger} />
      {selected && (
        <CaseDialog
          item={selected}
          open={open}
          onClose={() => setOpen(false)}
          onSelect={(item) => setSelected(item)}
          related={(selected.group === 'Work' ? workCases : projectCases).filter(({ id }) => id !== selected.id).slice(0, 2)}
          trigger={trigger}
        />
      )}
    </div>
  );
}
