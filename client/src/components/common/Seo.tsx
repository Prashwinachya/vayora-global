import { useEffect } from 'react';

interface SeoProps {
  title: string;
  description?: string;
  image?: string;
  type?: string;
  noIndex?: boolean;
}

function setMeta(selector: string, attribute: 'name' | 'property', key: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(selector);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
}

/**
 * Lightweight document head manager — sets the title, description and social
 * cards per route without pulling in an extra dependency.
 */
export function Seo({ title, description, image, type = 'website', noIndex }: SeoProps) {
  useEffect(() => {
    const fullTitle = title.includes('VAYORA') ? title : `${title} · VAYORA GLOBAL`;
    document.title = fullTitle;

    if (description) {
      setMeta('meta[name="description"]', 'name', 'description', description);
      setMeta('meta[property="og:description"]', 'property', 'og:description', description);
    }

    setMeta('meta[property="og:title"]', 'property', 'og:title', fullTitle);
    setMeta('meta[property="og:type"]', 'property', 'og:type', type);
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', fullTitle);

    if (image) {
      setMeta('meta[property="og:image"]', 'property', 'og:image', image);
    }

    setMeta(
      'meta[name="robots"]',
      'name',
      'robots',
      noIndex ? 'noindex, nofollow' : 'index, follow',
    );
  }, [title, description, image, type, noIndex]);

  return null;
}

export default Seo;
