import React, { useEffect } from 'react';
import { SITE_URL } from '../config';
import { CONTACT_CARDS, CONTACT_EMAIL } from '../data/contact';

interface SeoHeadProps {
  title: string;
  description: string;
  path: string;
  noIndex?: boolean;
}

function upsertMetaTag(
  attrName: 'name' | 'property',
  attrValue: string,
  content: string
) {
  let el = document.head.querySelector<HTMLMetaElement>(
    `meta[${attrName}="${attrValue}"]`
  );
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonicalLink(href: string) {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export const SeoHead: React.FC<SeoHeadProps> = ({
  title,
  description,
  path,
  noIndex = false,
}) => {
  const normalizedPath = path === '/' ? '' : path;
  const canonicalUrl = `${SITE_URL}${normalizedPath}`;

  useEffect(() => {
    document.title = title;
    upsertCanonicalLink(canonicalUrl);
    upsertMetaTag('name', 'description', description);
    upsertMetaTag('name', 'robots', noIndex ? 'noindex, nofollow' : 'index, follow');

    upsertMetaTag('property', 'og:type', 'website');
    upsertMetaTag('property', 'og:site_name', 'RoadAware');
    upsertMetaTag('property', 'og:title', title);
    upsertMetaTag('property', 'og:description', description);
    upsertMetaTag('property', 'og:url', canonicalUrl);

    upsertMetaTag('name', 'twitter:card', 'summary');
    upsertMetaTag('name', 'twitter:title', title);
    upsertMetaTag('name', 'twitter:description', description);
  }, [title, description, canonicalUrl, noIndex]);

  const sameAs = CONTACT_CARDS.filter(
    (entry) => entry.id === 'linkedin' || entry.id === 'instagram'
  ).map((entry) => entry.href);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'RoadAware',
    url: SITE_URL,
    logo: `${SITE_URL}/favicon.svg`,
    email: CONTACT_EMAIL.display,
    sameAs,
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
};
