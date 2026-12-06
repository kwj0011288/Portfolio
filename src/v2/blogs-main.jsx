import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '../index.css';
import './portfolio.css';
import BlogArchive, { BlogLanguage } from './BlogArchive';
import BlogPost from '../components/BlogPost';
import GlassLink from './components/GlassLink';
import PortfolioButton from './components/PortfolioButton';
import { COHESION } from './components/liquid-glass/engine';
import { useAssetDragGuard } from '../lib/useAssetDragGuard';
import { LanguageContext, readStoredLanguage, storeLanguage } from '../lib/language';

COHESION.on = false;

export default function Blogs() {
  const [slug, setSlug] = useState(() => window.location.hash.match(/^#\/(.+)$/)?.[1]);
  const [language, setLanguage] = useState(readStoredLanguage);
  const dragGuard = useAssetDragGuard();

  useEffect(() => {
    const sync = () => {
      setSlug(window.location.hash.match(/^#\/(.+)$/)?.[1]);
      window.scrollTo({ top: 0, behavior: 'instant' });
    };
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);

  useEffect(() => {
    storeLanguage(language);
  }, [language]);

  useEffect(() => {
    if (!slug) document.title = 'Blogs | Wonjae Kim';
  }, [slug]);

  return (
    <LanguageContext.Provider value={{ language, setLanguage }}>
      <div className="v2-page v2-blogs-page" {...dragGuard}>
        <header className="v2-header v2-wrap v2-blog-header" data-glass-skip="">
          <nav className="v2-header-left" aria-label="Blog navigation">
            <GlassLink href="/" icon={false}>Back to Home</GlassLink>
            {slug && <GlassLink href="/blogs/" icon={false}>Back to Blogs</GlassLink>}
          </nav>
          <div className="v2-header-tabs">
            <BlogLanguage language={language} onChange={setLanguage} />
          </div>
        </header>
        {slug ? (
          <main className="v2-blog-reader" id="main-content">
            <BlogPost
              slug={slug}
              indexControl={null}
              languageControl={null}
              renderUnlock={(props) => <PortfolioButton primary {...props} />}
            />
          </main>
        ) : <BlogArchive language={language} />}
      </div>
    </LanguageContext.Provider>
  );
}

createRoot(document.getElementById('root')).render(<Blogs />);
