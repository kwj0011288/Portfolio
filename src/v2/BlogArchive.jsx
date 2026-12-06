import { ArrowUpRight, Lock } from 'lucide-react';
import posts from '../data/blogPosts.json';
import { formatDate } from '../lib/formatDate';
import { isLocked } from '../lib/lockedPosts';
import { LANGUAGES, localizeField } from '../lib/language';
import { GlassTabs } from './components/liquid-glass/glass-tabs';
import GlassLink from './components/GlassLink';

const sortedPosts = [...posts].sort((a, b) => b.date.localeCompare(a.date));

export function BlogLanguage({ language, onChange }) {
  return (
    <GlassTabs
      aria-label="Blog language"
      className="v2-tabs v2-blog-language"
      highlightClassName="v2-tabs-highlight"
      size="lg"
      value={language}
      onValueChange={onChange}
      onOptionDrag={onChange}
      options={LANGUAGES.map(({ code, label }) => ({ value: code, label }))}
    />
  );
}

function BlogEntries({ entries, language }) {
  return (
    <ul className="v2-blog-entries">
      {entries.map((post) => (
        <li key={post.slug}>
          <a className="v2-blog-entry" href={`/blogs/#/${post.slug}`}>
            <time dateTime={post.date}>{formatDate(post.date)}</time>
            <div lang={language}>
              <span className="v2-blog-category">{post.category}</span>
              <h3>{localizeField(post, 'title', language)}</h3>
              <p>{localizeField(post, 'excerpt', language)}</p>
            </div>
            {isLocked(post.slug) ? <Lock aria-label="Locked post" /> : <ArrowUpRight aria-hidden="true" />}
          </a>
        </li>
      ))}
    </ul>
  );
}

export function BlogSection() {
  return (
    <section className="v2-section v2-home-blogs" id="blogs" aria-labelledby="v2-blogs-title">
      <div className="v2-wrap">
        <div className="v2-section-bar">
          <h2 className="v2-heading" id="v2-blogs-title">Blogs</h2>
          <GlassLink href="/blogs/">All posts</GlassLink>
        </div>
        <BlogEntries entries={sortedPosts.slice(0, 3)} language="en" />
      </div>
    </section>
  );
}

export default function BlogArchive({ language }) {
  const years = [...new Set(sortedPosts.map(({ date }) => date.slice(0, 4)))];

  return (
    <main className="v2-wrap v2-blog-archive" id="main-content">
      <div className="v2-section-bar">
        <h1 className="v2-heading">Blogs</h1>
      </div>
      {years.map((year) => (
        <section key={year} className="v2-blog-year" aria-labelledby={`blogs-${year}`}>
          <h2 className="v2-year" id={`blogs-${year}`}>{year}</h2>
          <BlogEntries entries={sortedPosts.filter(({ date }) => date.startsWith(year))} language={language} />
        </section>
      ))}
    </main>
  );
}
