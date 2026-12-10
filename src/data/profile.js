// Everything about Swagat that appears on the site. Edit here, not in components.
//
// TODO(linkedin): Replace the fields marked TODO with the wording from
// https://www.linkedin.com/in/swagat-raj1197/ (headline, roles, dates, skills).
// Fields set to null are hidden on the page.

export const profile = {
  name: 'Swagat Raj',
  // TODO(linkedin): current job title / headline.
  role: 'Product engineer',
  location: null, // TODO(linkedin): e.g. "Bengaluru, India"
  availability: null, // e.g. "Open to full-time roles" — shown as a pill in the hero when set

  headline: ['I build', 'AI products', 'end to end.'],
  intro:
    'I designed, built and shipped DepthFlow AI and Song AI on my own: the product, the interface, the backend, the AI pipeline and the launch. One person, two live products, real users.',

  // TODO(linkedin): replace with your own summary paragraph(s).
  about: [
    'I like owning the whole problem. With DepthFlow AI I took an idea (make any photo move in 3D) and turned it into a web platform, an Android app on Google Play and a public API, with plans, credits and community features on top.',
    'Song AI applies the same approach to music: type a description and get an original, royalty-free track back, with stems, instrumental mode and fine control over style.',
    'I studied Electrical Engineering at NIT Rourkela and started out in design and front-end work, which is why I care as much about how a product feels as how it runs.',
  ],

  strengths: [
    {
      title: 'Idea to shipped product',
      body: 'Scoping, UX, front-end, backend, payments, release. I have done every step myself, twice.',
    },
    {
      title: 'AI in production',
      body: 'Wrapping generative models (image-to-depth, text-to-music) in products people pay for: queues, credits, progress, failure handling.',
    },
    {
      title: 'Design sense',
      body: 'Figma, Illustrator and Photoshop since my first internship. Interfaces that look considered, not assembled.',
    },
  ],

  experience: [
    {
      // TODO(linkedin): confirm title and start date.
      title: 'Creator & sole engineer',
      org: 'DepthFlow AI',
      period: '2025 — Present',
      body: 'Image-to-3D depth video platform. Web app, Android app (1K+ downloads) and API.',
      href: 'https://www.depthflow.io/',
    },
    {
      // TODO(linkedin): confirm title and start date.
      title: 'Creator & sole engineer',
      org: 'Song AI',
      period: '2025 — Present',
      body: 'Text-to-music platform with custom mode, stems and subscription plans.',
      href: 'https://www.song-ai.org/',
    },
    {
      title: 'Design intern',
      org: 'One Solutions, Jeypore',
      period: 'Apr — Jun 2021',
      body: 'Built the official website of the Kingdom of Jeypore and redrew the royal emblem for modern use.',
    },
  ],

  education: [
    {
      title: 'B.Tech, Electrical & Electronics Engineering',
      org: 'National Institute of Technology, Rourkela',
      period: '2020 —', // TODO(linkedin): graduation year
      logo: 'nit',
    },
    {
      title: 'High school',
      org: 'Delhi Public School, Rourkela',
      period: '2006 — 2019',
      logo: 'dps',
    },
  ],

  // Skills grouped as cyberware body slots for the About section. `role` is the plain
  // group name used in SEO output (profile.skills below).
  // TODO(linkedin): align with the Skills section of your profile.
  cyberware: [
    { slot: 'Frontal cortex', role: 'Backend & architecture', items: ['Node.js', 'REST APIs', 'C++'] },
    { slot: 'Ocular system', role: 'UI/UX & front-end', items: ['React', 'JavaScript', 'HTML & CSS', 'Figma', 'Illustrator', 'Photoshop'] },
    { slot: 'Neural coprocessor', role: 'AI products', items: ['Generative AI', 'Image → 3D depth', 'Text → music'] },
    { slot: 'Operating system', role: 'Platforms & delivery', items: ['Android', 'WordPress', 'Credits & billing'] },
  ],

  // Attribute nodes: core competencies, each backed by real work. Rank = number of perks.
  attributes: [
    {
      name: 'Synthesis',
      plain: 'Idea to shipped product',
      perks: [
        { name: 'Full ownership', body: 'Scoping, UX, front-end, backend, payments, release. I have done every step myself, twice.' },
        { name: 'Three clients, one product', body: 'DepthFlow AI ships as a web app, an Android app on Google Play (1K+ downloads) and an API.' },
        { name: 'Monetisation', body: 'Credits, Free/Basic/Pro plans, Refer & Earn, Happy Hour and creator challenges, all built in.' },
        { name: 'Second launch', body: 'Song AI: product design, web app, generation pipeline, accounts and billing, end to end.' },
      ],
    },
    {
      name: 'Neuralware',
      plain: 'AI in production',
      perks: [
        { name: 'Model wrangling', body: 'Wrapping generative models in products people pay for: queues, credits, progress, failure handling.' },
        { name: 'Depth pipeline', body: 'Estimates depth for every pixel, then moves a virtual camera through it to render MP4s up to 1080p.' },
        { name: 'Text → music', body: 'Prompt to full track, with stems, instrumental mode, AI Enhance and style controls.' },
      ],
    },
    {
      name: 'Aesthetics',
      plain: 'Design sense',
      perks: [
        { name: 'Visual craft', body: 'Figma, Illustrator and Photoshop since my first internship. Interfaces that look considered, not assembled.' },
        { name: 'Royal website', body: 'Built the official website of the Kingdom of Jeypore and redrew the royal emblem for modern use.' },
        { name: 'Feel matters', body: 'Started in design and front-end, so I care as much about how a product feels as how it runs.' },
      ],
    },
  ],

  links: {
    email: 'shanu.r9971@gmail.com',
    linkedin: 'https://www.linkedin.com/in/swagat-raj1197/',
    github: 'https://github.com/Shanu79',
    whatsapp: 'https://wa.me/918144665857',
    resume: 'https://drive.google.com/file/d/1-Be_eGkfe9yA_fvVDPHQyMNz-YSn5eF-/view?usp=sharing',
  },
};

// Plain skill groups (used by src/seo/site.js for structured data and llms.txt).
profile.skills = Object.fromEntries(profile.cyberware.map((s) => [s.role, s.items]));
