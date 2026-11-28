/**
 * OAKAR — CENTRAL SITE CONFIGURATION
 * ------------------------------------------------------------------
 * Edit this file to update names, copy, contact links and languages.
 * Everything here is intentionally plain data so it can be changed
 * without touching the animation or 3D code.
 */

export const site = {
  title: 'OAKAR — CHINESE TRANSLATOR PORTFOLIO',
  metaDescription:
    'Oakar Moe Myint — Chinese translator bridging Burmese, Chinese and English through language, story and culture.',
  name: {
    full: 'Oakar Moe Myint',
    first: 'Oakar',
    display: 'OAKAR',
    chinese: '杨浩辰',
    chineseRoman: 'Yang Hao Chen',
    signature: 'Yang Hao Chen',
  },
  role: 'Chinese Translator',
  roleZh: '中文译者',
  websiteTitle: 'OAKAR — CHINESE TRANSLATOR PORTFOLIO',
  hero: {
    kicker: 'Oakar Moe Myint · 中文译者',
    roleLines: ['CHINESE', 'TRANSLATOR'],
    tagline: 'Bridging Languages, Connecting Worlds.',
    taglineZh: '连接语言，沟通世界。',
    intro:
      'A Chinese language enthusiast building quiet bridges between Burmese, Chinese and English — one sentence, one story, one person at a time.',
    scrollLabel: 'Enter my world',
  },
  about: {
    kicker: 'A little about me',
    title: "Hello, I'm Oakar.",
    intro:
      'I am a Chinese language enthusiast and translator who loves connecting people through language.',
    body:
      'My work lives in the space between languages: the pause before a sentence finds its shape, the small cultural detail that changes everything, the moment two people finally understand each other. I care about language that feels natural, respectful and alive.',
    quote: 'A good translation does not just change words. It carries a world across.',
    quoteZh: '语言是相遇的桥。',
    languagesLabel: 'Languages I work with',
    languages: [
      { code: 'MY', name: 'Burmese', native: 'မြန်မာဘာသာ', level: 'Native', editable: false },
      {
        code: 'ZH',
        name: 'Chinese',
        native: '中文',
        // EDIT ME: add your real level (e.g. "Conversational", "Advanced", "HSK 5").
        level: 'Add your level',
        editable: true,
      },
      {
        code: 'EN',
        name: 'English',
        native: 'English',
        // EDIT ME: add your real level.
        level: 'Add your level',
        editable: true,
      },
    ],
    portrait: 'images/portrait.jpg',
    portraitAlt: 'Portrait of Oakar Moe Myint in a black suit under warm garden lights',
  },
  contact: {
    kicker: 'Start a conversation',
    title: "LET'S CONNECT\nTHROUGH LANGUAGE.",
    subtitle: 'Every language opens a new world.',
    subtitleZh: '每扇门后，都是一个新世界。',
    formNote: 'Tell me what you would like to say. Your mail app will open with the message ready to send.',
    qr: {
      image: 'images/facebook-qr.svg',
      label: 'Scan to say hello',
      caption: 'Facebook · Oakar Moe Myint',
    },
  },
  email: 'oakermoemyint@gmail.com',
  phone: '09 951 900 646',
  phoneHref: 'tel:+959951900646',
  whatsapp: 'https://wa.me/959951900646',
  socials: {
    facebook: 'https://www.facebook.com/share/1E2uwtoxn3/',
    // EDIT ME: replace with your Telegram link when you have one.
    telegram: 'https://t.me/your_telegram_username',
    tiktok: 'https://www.tiktok.com/@oaker65?_r=1&_t=ZS-9BPwIfoeRDq',
  },
  nav: [
    { label: 'Home', href: '#home' },
    { label: 'About Me', href: '#about' },
    { label: 'Services', href: '#services' },
    { label: 'Portfolio', href: '#portfolio' },
    { label: 'Contact', href: '#contact' },
  ],
  footer: {
    line: 'Made across three languages, with care.',
    chinese: '连接语言，沟通世界。',
  },
}

export const navLinks = site.nav
