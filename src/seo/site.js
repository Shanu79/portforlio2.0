// Single source for everything search engines and AI crawlers read:
// routes, <head> tags, JSON-LD, sitemap.xml and llms.txt.
// Used by the prerender script (build time) and by App (document.title).
import { profile } from '../data/profile';
import { projects } from '../data/projects';
import portrait from '../assets/img/portrait.webp';

export const SITE = {
  url: 'https://swagat-raj.vercel.app',
  name: 'Swagat Raj',
  locale: 'en_IN',
  themeColor: '#050505',
};

const abs = (path) => new URL(path, SITE.url).href;
const personId = `${SITE.url}/#person`;
const websiteId = `${SITE.url}/#website`;

const homeDescription = `${profile.name} designs, builds and ships AI products solo: DepthFlow AI (photo to 3D depth video, web and Android) and Song AI (text to music).`;

export const routes = [
  {
    path: '/',
    title: `${profile.name} · Creator of DepthFlow AI & Song AI`,
    description: homeDescription,
    image: '/og.png',
    imageAlt: `${profile.name}: I build AI products, end to end.`,
    type: 'profile',
    priority: '1.0',
  },
  ...projects.map((p) => ({
    path: `/work/${p.slug}/`,
    title: p.seoTitle,
    description: p.seoDescription,
    image: p.ogImage,
    imageAlt: `${p.name}: ${p.tagline}`,
    type: 'article',
    priority: '0.8',
    project: p,
  })),
];

export const notFoundRoute = {
  path: '/404',
  title: `Page not found · ${profile.name}`,
  description: homeDescription,
  image: '/og.png',
  imageAlt: profile.name,
  type: 'website',
  noindex: true,
};

export const findRoute = (path) => {
  const clean = path.endsWith('/') ? path : `${path}/`;
  return routes.find((r) => r.path === clean || r.path === path) ?? null;
};

// ---------------------------------------------------------------- JSON-LD

function personNode() {
  return {
    '@type': 'Person',
    '@id': personId,
    name: profile.name,
    givenName: 'Swagat',
    familyName: 'Raj',
    url: `${SITE.url}/`,
    image: abs('/og.png'),
    jobTitle: profile.role,
    description: homeDescription,
    email: `mailto:${profile.links.email}`,
    alumniOf: profile.education.map((e) => ({ '@type': 'EducationalOrganization', name: e.org })),
    knowsAbout: [...new Set(Object.values(profile.skills).flat())],
    sameAs: [profile.links.linkedin, profile.links.github],
  };
}

function appNode(p) {
  return {
    '@type': p.schema.type,
    '@id': `${SITE.url}/work/${p.slug}/#app`,
    name: p.name,
    url: p.links[0].href,
    description: p.summary,
    applicationCategory: p.schema.category,
    operatingSystem: p.schema.os,
    ...(p.schema.installUrl && { installUrl: p.schema.installUrl, downloadUrl: p.schema.installUrl }),
    image: abs(p.ogImage),
    screenshot: [p.media.desktop.src, p.media.mobile.src].map(abs),
    featureList: p.highlights,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD', description: 'Free plan available' },
    creator: { '@id': personId },
    author: { '@id': personId },
    datePublished: p.year,
  };
}

function webPageNode(route) {
  return {
    '@type': route.project ? 'WebPage' : 'ProfilePage',
    '@id': `${abs(route.path)}#webpage`,
    url: abs(route.path),
    name: route.title,
    description: route.description,
    isPartOf: { '@id': websiteId },
    inLanguage: 'en',
    primaryImageOfPage: abs(route.image),
    ...(route.project ? { about: { '@id': `${SITE.url}/work/${route.project.slug}/#app` }, author: { '@id': personId } } : { mainEntity: { '@id': personId } }),
    dateModified: new Date().toISOString().slice(0, 10),
  };
}

export function jsonLd(route) {
  const graph = [
    { '@type': 'WebSite', '@id': websiteId, url: `${SITE.url}/`, name: SITE.name, inLanguage: 'en', publisher: { '@id': personId } },
    webPageNode(route),
    personNode(),
  ];
  if (route.project) {
    graph.push(appNode(route.project), {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE.url}/` },
        { '@type': 'ListItem', position: 2, name: 'Work', item: `${SITE.url}/#work` },
        { '@type': 'ListItem', position: 3, name: route.project.name, item: abs(route.path) },
      ],
    });
  } else if (route.path === '/') {
    graph.push(
      ...projects.map(appNode),
      {
        '@type': 'ItemList',
        name: `Products built by ${profile.name}`,
        itemListElement: projects.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(`/work/${p.slug}/`), name: p.name })),
      },
    );
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}

// ---------------------------------------------------------------- <head>

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function headTags(route) {
  const url = abs(route.path === '/404' ? '/' : route.path);
  const tags = [
    `<title>${esc(route.title)}</title>`,
    `<meta name="description" content="${esc(route.description)}" />`,
    `<meta name="author" content="${esc(profile.name)}" />`,
    route.noindex
      ? '<meta name="robots" content="noindex, follow" />'
      : '<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />',
    route.noindex ? '' : `<link rel="canonical" href="${url}" />`,
    `<meta property="og:site_name" content="${esc(SITE.name)}" />`,
    `<meta property="og:locale" content="${SITE.locale}" />`,
    `<meta property="og:type" content="${route.type}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:title" content="${esc(route.title)}" />`,
    `<meta property="og:description" content="${esc(route.description)}" />`,
    `<meta property="og:image" content="${abs(route.image)}" />`,
    '<meta property="og:image:type" content="image/png" />',
    '<meta property="og:image:width" content="1200" />',
    '<meta property="og:image:height" content="630" />',
    `<meta property="og:image:alt" content="${esc(route.imageAlt)}" />`,
    route.type === 'profile' ? '<meta property="profile:first_name" content="Swagat" /><meta property="profile:last_name" content="Raj" />' : '',
    route.type === 'article' ? `<meta property="article:author" content="${SITE.url}/" />` : '',
    '<meta name="twitter:card" content="summary_large_image" />',
    `<meta name="twitter:title" content="${esc(route.title)}" />`,
    `<meta name="twitter:description" content="${esc(route.description)}" />`,
    `<meta name="twitter:image" content="${abs(route.image)}" />`,
    `<meta name="twitter:image:alt" content="${esc(route.imageAlt)}" />`,
    route.path === '/' ? `<link rel="preload" as="image" href="${portrait}" fetchpriority="high" />` : '',
    route.noindex ? '' : `<script type="application/ld+json">${JSON.stringify(jsonLd(route)).replace(/</g, '\\u003c')}</script>`,
  ];
  return tags.filter(Boolean).join('\n    ');
}

// ---------------------------------------------------------------- sitemap / llms

export function sitemapXml(date = new Date().toISOString().slice(0, 10)) {
  const images = (r) => {
    const list = r.project
      ? [r.project.media.desktop, r.project.media.mobile, ...(r.project.media.store ?? [])].map((m) => ({ loc: abs(m.src), title: m.alt }))
      : [{ loc: abs(portrait), title: `${profile.name}, illustrated portrait` }];
    return list.map((i) => `\n    <image:image><image:loc>${esc(i.loc)}</image:loc></image:image>`).join('');
  };
  const urls = routes
    .map((r) => `  <url>\n    <loc>${abs(r.path)}</loc>\n    <lastmod>${date}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>${r.priority}</priority>${images(r)}\n  </url>`)
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls}\n</urlset>\n`;
}

export function llmsTxt() {
  return `# ${profile.name}

> ${homeDescription}

${profile.name} (${profile.role.toLowerCase()}) designed, built and launched two AI products solo. Education: ${profile.education.map((e) => `${e.title}, ${e.org}`).join('; ')}.

## Products

${projects.map((p) => `- [${p.name}](${SITE.url}/work/${p.slug}/): ${p.summary} Live at ${p.links[0].href}`).join('\n')}

## Profile

- [Portfolio](${SITE.url}/)
- [LinkedIn](${profile.links.linkedin})
- [GitHub](${profile.links.github})
- Email: ${profile.links.email}

## Optional

- [Full details for language models](${SITE.url}/llms-full.txt)
`;
}

export function llmsFullTxt() {
  const project = (p) => `## ${p.name} (${p.links[0].href})

${p.tagline}

${p.summary}

Role: ${p.role}. Platforms: ${p.platforms.join(', ')}.

Key facts:
${p.stats.map((s) => `- ${s.value}: ${s.label}`).join('\n')}

Features:
${p.highlights.map((h) => `- ${h}`).join('\n')}

${p.caseStudy.map((c) => `### ${c.heading}\n\n${c.body.join('\n\n')}`).join('\n\n')}

Links: ${p.links.map((l) => `${l.label} <${l.href}>`).join(', ')}
Case study: ${SITE.url}/work/${p.slug}/`;

  return `# ${profile.name}: full profile

${homeDescription}

## About

${profile.about.join('\n\n')}

## Strengths

${profile.strengths.map((s) => `- ${s.title}: ${s.body}`).join('\n')}

## Experience

${profile.experience.map((e) => `- ${e.title}, ${e.org} (${e.period}). ${e.body}`).join('\n')}

## Education

${profile.education.map((e) => `- ${e.title}, ${e.org} (${e.period})`).join('\n')}

## Skills

${Object.entries(profile.skills).map(([g, s]) => `- ${g}: ${s.join(', ')}`).join('\n')}

${projects.map(project).join('\n\n')}

## Contact

- Email: ${profile.links.email}
- LinkedIn: ${profile.links.linkedin}
- GitHub: ${profile.links.github}
- Website: ${SITE.url}/
`;
}
