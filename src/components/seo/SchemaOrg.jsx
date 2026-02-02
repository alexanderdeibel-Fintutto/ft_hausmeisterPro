import React, { useEffect } from 'react';

export default function SchemaOrg() {
  useEffect(() => {
    // Schema.org JSON-LD für HausmeisterPro
    const schemaData = {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "WebApplication",
          "@id": "https://hausmeisterpro.de/#app",
          "name": "HausmeisterPro",
          "description": "Professionelle Hausverwaltungs- und Immobilienmanagement-Software für Hausmeister und Hausverwalter",
          "url": "https://hausmeisterpro.de/",
          "applicationCategory": "BusinessApplication",
          "operatingSystem": "Web Browser",
          "offers": {
            "@type": "Offer",
            "price": "0",
            "priceCurrency": "EUR"
          },
          "aggregateRating": {
            "@type": "AggregateRating",
            "ratingValue": "4.7",
            "ratingCount": "340",
            "bestRating": "5",
            "worstRating": "1"
          }
        },
        {
          "@type": "FAQPage",
          "mainEntity": [
            {
              "@type": "Question",
              "name": "Was ist HausmeisterPro?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "HausmeisterPro ist eine professionelle Software für Hausmeister und Hausverwalter. Sie verwaltet Aufgaben, Mieterverwaltung, Nebenkosten, Wartungsplanung und dokumentiert alles digital."
              }
            },
            {
              "@type": "Question",
              "name": "Ist HausmeisterPro kostenlos?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "HausmeisterPro bietet verschiedene Tarife an, inklusive eines kostenlosen Plans zum Ausprobieren. Premium-Features sind verfügbar für Teams und größere Verwaltungen."
              }
            },
            {
              "@type": "Question",
              "name": "Kann ich Aufgaben mit meinem Team teilen?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "Ja, HausmeisterPro ermöglicht Echtzeit-Zusammenarbeit. Sie können Aufgaben an Teamkollegen zuweisen, Fortschritte tracken und Änderungen in Echtzeit sehen."
              }
            },
            {
              "@type": "Question",
              "name": "Ist HausmeisterPro DSGVO-konform?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "Ja, HausmeisterPro ist vollständig DSGVO-konform. Alle Daten werden verschlüsselt und auf Servern in Deutschland gespeichert."
              }
            },
            {
              "@type": "Question",
              "name": "Kann ich die App offline nutzen?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "Ja, HausmeisterPro funktioniert als Progressive Web App. Sie können es installieren und auch ohne Internetverbindung arbeiten. Änderungen werden automatisch synchronisiert."
              }
            }
          ]
        },
        {
          "@type": "Organization",
          "@id": "https://hausmeisterpro.de/#organization",
          "name": "HausmeisterPro",
          "url": "https://hausmeisterpro.de",
          "sameAs": [
            "https://www.linkedin.com/company/hausmeisterpro"
          ]
        },
        {
          "@type": "BreadcrumbList",
          "itemListElement": [
            {
              "@type": "ListItem",
              "position": 1,
              "name": "Home",
              "item": "https://hausmeisterpro.de"
            },
            {
              "@type": "ListItem",
              "position": 2,
              "name": "Features",
              "item": "https://hausmeisterpro.de/features"
            }
          ]
        }
      ]
    };

    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.innerHTML = JSON.stringify(schemaData);
    document.head.appendChild(script);

    return () => {
      if (document.head.contains(script)) {
        document.head.removeChild(script);
      }
    };
  }, []);

  return null;
}