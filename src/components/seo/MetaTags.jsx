import React, { useEffect } from 'react';

export default function MetaTags({ 
  title = "HausmeisterPro | Professionelle Hausverwaltungs-Software",
  description = "Die beste Software für Hausmeister und Hausverwalter. Aufgabenmanagement, Mieterverwaltung, GPS-Tracking, OCR-Lesungen und mehr. DSGVO-konform, kostenlos testen.",
  keywords = "Hausmeister Software, Hausverwaltung, Immobilienverwaltung, Aufgabenmanagement, Mieterverwaltung",
  ogImage = "/og-image.png",
  url = "https://hausmeisterpro.de"
}) {
  useEffect(() => {
    // Title
    document.title = title;

    // Meta Tags
    updateMetaTag('meta', 'name', 'description', description);
    updateMetaTag('meta', 'name', 'keywords', keywords);
    updateMetaTag('meta', 'name', 'robots', 'index, follow');
    updateMetaTag('link', 'rel', 'canonical', url);

    // Open Graph
    updateMetaTag('meta', 'property', 'og:type', 'website');
    updateMetaTag('meta', 'property', 'og:title', title);
    updateMetaTag('meta', 'property', 'og:description', description);
    updateMetaTag('meta', 'property', 'og:image', ogImage);
    updateMetaTag('meta', 'property', 'og:url', url);
    updateMetaTag('meta', 'property', 'og:site_name', 'HausmeisterPro');

    // Twitter Card
    updateMetaTag('meta', 'name', 'twitter:card', 'summary_large_image');
    updateMetaTag('meta', 'name', 'twitter:title', title);
    updateMetaTag('meta', 'name', 'twitter:description', description);
    updateMetaTag('meta', 'name', 'twitter:image', ogImage);

    // Additional
    updateMetaTag('meta', 'name', 'theme-color', '#3b82f6');
    updateMetaTag('meta', 'name', 'apple-mobile-web-app-capable', 'yes');
  }, [title, description, keywords, ogImage, url]);

  return null;
}

function updateMetaTag(tagType, attrType, attrValue, content) {
  let element = document.querySelector(`${tagType}[${attrType}="${attrValue}"]`);
  
  if (!element) {
    element = document.createElement(tagType);
    element.setAttribute(attrType, attrValue);
    document.head.appendChild(element);
  }

  if (tagType === 'link') {
    element.href = content;
  } else {
    element.setAttribute('content', content);
  }
}