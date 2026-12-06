import { createRoot } from 'react-dom/client';
import '../index.css';
import Portfolio from './Portfolio.jsx';
import { COHESION } from './components/liquid-glass/engine';
import './portfolio.css';

// Keep each glass control optically separate from neighboring controls.
COHESION.on = false;

const { pathname, hash, search } = window.location;
const aliases = {
  '/legacy': '/legacy/',
  '/v1': '/',
  '/v1/': '/',
  '/blogs': '/blogs/',
  '/v2': '/legacy/',
  '/v2/blogs': '/blogs/',
};
const destination = aliases[pathname];
const previousBlog = hash.match(/^#\/blog(?:\/(.+))?$/);

if (destination) {
  const section = destination === '/legacy/' ? { '#home': '#about', '#blogs': '#blog' }[hash] ?? hash : hash;
  window.location.replace(`${destination}${search}${section}`);
} else if (previousBlog) {
  const slug = previousBlog[1];
  window.location.replace(`/blogs/${search}${slug ? `#/${slug}` : ''}`);
} else {
  if (hash === '#blog') window.history.replaceState(window.history.state, '', '#blogs');
  createRoot(document.getElementById('root')).render(<Portfolio />);
}
