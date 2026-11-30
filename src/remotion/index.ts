import { registerRoot } from 'remotion';
import { RemotionRoot } from './Root';

if (typeof document !== 'undefined' && !document.getElementById('science-explorer-fonts')) {
  const link = document.createElement('link');
  link.id = 'science-explorer-fonts';
  link.rel = 'stylesheet';
  link.href =
    'https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Outfit:wght@500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap';
  document.head.appendChild(link);
}

registerRoot(RemotionRoot);
