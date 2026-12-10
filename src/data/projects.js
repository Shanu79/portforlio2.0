// Facts below come from depthflow.io, song-ai.org and the Google Play listing
// (December 2026). Add metrics only when they are public or you can back them up.
import dfVisual from '../assets/img/depthflow-visual.webp';
import dfMobile from '../assets/img/depthflow-mobile.webp';
import dfIcon from '../assets/img/depthflow-icon.webp';
import df1 from '../assets/img/depthflow-store-1.webp';
import df2 from '../assets/img/depthflow-store-2.webp';
import df3 from '../assets/img/depthflow-store-3.webp';
import df4 from '../assets/img/depthflow-store-4.webp';
import df5 from '../assets/img/depthflow-store-5.webp';
import songDesktop from '../assets/img/songai-desktop.webp';
import songMobile from '../assets/img/songai-mobile.webp';
import jeypore from '../assets/img/jeypore.webp';

export const projects = [
  {
    id: 'depthflow',
    slug: 'depthflow-ai',
    name: 'DepthFlow AI',
    url: 'depthflow.io',
    year: '2025',
    seoTitle: 'DepthFlow AI: photo to 3D depth video · Swagat Raj',
    seoDescription:
      'How Swagat Raj designed and built DepthFlow AI solo: an AI app that turns any photo into a 3D depth-motion video, on the web, Android and API.',
    ogImage: '/og-depthflow-ai.png',
    schema: {
      type: 'SoftwareApplication',
      category: 'MultimediaApplication',
      os: 'Android, Web',
      installUrl: 'https://play.google.com/store/apps/details?id=com.shin.depthflow',
    },
    caseStudy: [
      {
        heading: 'The idea',
        body: [
          'Motion gets more attention than a still image, but making a photo move in 3D usually means depth masks, layers and a video editor. DepthFlow AI removes all of that: upload one image, pick a camera move, download a video.',
          'It is built for content creators, marketers and e-commerce brands, digital artists, and real-estate and architecture teams who want a still image to feel like a scene.',
        ],
      },
      {
        heading: 'What I built',
        body: [
          'I designed and built the whole product on my own. The AI pipeline estimates how far away every part of the photo is, then moves a virtual camera through that depth to render a parallax video, exported as an MP4 of up to 30 seconds at up to 1080p.',
          'Around that pipeline sit three clients: the web app at depthflow.io (now on version 2.0), an Android app on Google Play (version 1.4, 1K+ downloads) and an API for developers who want depth video inside their own products.',
        ],
      },
      {
        heading: 'Making it a business',
        body: [
          'DepthFlow runs on credits: a high-quality render costs 20 credits, and credits are only deducted when a render succeeds. A free plan lets anyone try it; Basic and Pro plans remove the watermark, add commercial usage rights and faster processing.',
          'Growth features came next: Refer & Earn (30 credits for each friend, and for the friend), Happy Hour windows of free generation for subscribers, AI Creator Challenges with credit prizes, an in-app notifications inbox, and live render progress that keeps running when you leave the app.',
        ],
      },
    ],
    tagline: 'Transform images to 3D depth, instantly.',
    summary:
      'An AI platform that turns a single photo into a cinematic 3D depth-motion video. Upload an image, choose a camera move and get a shareable MP4 in seconds.',
    accent: ['#00f0ff', '#fcee0a'],
    // Contract framing on the Work section. "threat" is a 1–5 scope gauge, not a metric.
    contract: { client: 'Self-initiated', status: 'Completed · Live', threat: 4, scope: ['Full-stack', 'AI', 'Android', 'API'] },
    icon: dfIcon,
    role: 'Solo: product, design, web, Android, API',
    platforms: ['Web', 'Android', 'API'],
    stats: [
      { value: '1K+', label: 'Google Play downloads' },
      { value: '1080p', label: 'MP4 export, up to 30 s' },
      { value: '6', label: 'cinematic camera motions' },
    ],
    highlights: [
      'AI depth mapping turns flat portraits, products and art into parallax scenes',
      'Dolly, Orbit, Zoom, Horizontal, Vertical and Circle camera paths',
      'Basic mode for one-tap results; Advanced mode for amplitude, speed and length',
      'Credits, Free/Basic/Pro plans, referrals, Happy Hour and creator challenges',
      'Live render progress that survives leaving the app',
    ],
    motions: ['Dolly', 'Orbit', 'Zoom', 'Horizontal', 'Vertical', 'Circle'],
    links: [
      { label: 'Visit depthflow.io', href: 'https://www.depthflow.io/', primary: true },
      { label: 'Google Play', href: 'https://play.google.com/store/apps/details?id=com.shin.depthflow' },
      { label: 'Watch demo', href: 'https://youtu.be/fuwROu3577k' },
    ],
    media: {
      desktop: { src: dfVisual, alt: 'DepthFlow AI web app: a fantasy landscape before and after AI depth transformation', w: 740, h: 500 },
      mobile: { src: dfMobile, alt: 'DepthFlow AI home screen on a phone', w: 600, h: 1298 },
      store: [
        { src: df1, alt: 'Play Store screenshot: Transform images into 3D depth' },
        { src: df2, alt: 'Play Store screenshot: Create 3D images in seconds' },
        { src: df3, alt: 'Play Store screenshot: Choose your 3D mode' },
        { src: df4, alt: 'Play Store screenshot: Control every 3D motion' },
        { src: df5, alt: 'Play Store screenshot: Unlock advanced 3D controls' },
      ],
    },
  },
  {
    id: 'songai',
    slug: 'song-ai',
    name: 'Song AI',
    url: 'song-ai.org',
    year: '2025',
    seoTitle: 'Song AI: text-to-music AI generator · Swagat Raj',
    seoDescription:
      'How Swagat Raj built Song AI solo: a text-to-music platform that composes original, royalty-free tracks with stems, custom mode and instrumental mode.',
    ogImage: '/og-song-ai.png',
    schema: { type: 'WebApplication', category: 'MultimediaApplication', os: 'Web' },
    caseStudy: [
      {
        heading: 'The idea',
        body: [
          'Creators, marketers and businesses need music all the time: for videos, podcasts, games and ads. Licensing is slow and stock libraries sound like stock libraries. Song AI lets you describe the sound you want and get an original track back in seconds.',
        ],
      },
      {
        heading: 'How it works',
        body: [
          'Describe your vibe: the beat, tempo and genre, in plain words. The AI composes a professional-grade track for that prompt. Then download it in high quality, generate stems for mixing, and use it anywhere, royalty-free.',
          'Example output on the site ranges from a cinematic orchestral piece to ambient lo-fi and synthwave, which shows how far one prompt box can stretch.',
        ],
      },
      {
        heading: 'What I built',
        body: [
          'I built Song AI end to end on my own: the product design, the web app, the generation pipeline, accounts and billing. Custom Mode gives advanced users control over style, lyrics or structure and vocal type; Instrumental mode drops vocals for background music; AI Enhance rewrites a rough prompt into a clearer one; and Creativity and Style Strictness sliders decide how closely the music follows the prompt.',
          'Every track lands in a History panel so nothing generated is lost, and plans and billing are built in.',
        ],
      },
    ],
    tagline: 'Professional music in seconds. Just type and listen.',
    summary:
      'A text-to-music platform. Describe the vibe, tempo and genre, and Song AI composes an original, royalty-free track you can download, split into stems and use anywhere.',
    accent: ['#ff003c', '#00f0ff'],
    contract: { client: 'Self-initiated', status: 'Completed · Live', threat: 3, scope: ['Full-stack', 'AI', 'Billing'] },
    role: 'Solo: product, design, full-stack, AI pipeline',
    platforms: ['Web'],
    stats: [
      { value: 'Prompt → track', label: 'full song from one sentence' },
      { value: 'Stems', label: 'high-quality downloads' },
      { value: 'Royalty-free', label: 'original tracks for any project' },
    ],
    highlights: [
      'Custom Mode: set style, lyrics or structure and vocal type',
      'Instrumental mode for videos, podcasts and games',
      'AI Enhance rewrites prompts for cleaner structure and balance',
      'Creativity and Style Strictness sliders',
      'Track history, plans and billing built in',
    ],
    prompt: 'Lo-fi hip hop beat with jazzy saxophone…',
    tracks: ['Symphony of Three · Cinematic', 'Late Night Diner · Lo-fi', 'Burger Drop · Synthwave'],
    links: [{ label: 'Visit song-ai.org', href: 'https://www.song-ai.org/', primary: true }],
    media: {
      desktop: { src: songDesktop, alt: 'Song AI landing page with a glowing sound-wave hero', w: 1440, h: 900 },
      mobile: { src: songMobile, alt: 'Song AI on a phone', w: 600, h: 1298 },
    },
  },
];

export const earlierWork = [
  {
    name: 'Kingdom of Jeypore',
    year: '2021',
    context: 'Design internship · One Solutions',
    body: 'Official website for the royal house of Jeypore, plus a modern redraw of the historic emblem.',
    tools: ['Figma', 'Photoshop', 'Illustrator', 'WordPress'],
    image: { src: jeypore, alt: 'Kingdom of Jeypore website home page with the royal emblem', w: 1400, h: 788 },
  },
];
