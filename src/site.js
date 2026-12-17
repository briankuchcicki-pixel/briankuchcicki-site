// Public details used across the site. Nothing private belongs here: this file ships to the browser.
// The inquiry inbox is set on the server only (Vercel env var INQUIRY_TO), never in this file.
export const site = {
  name: 'Brian Kuchcicki',
  brand: 'The Modern Human Leader',
  signature: 'Be the human in the room.',
  title: 'Executive Coach · Senior People Executive · Keynote Speaker',
  description:
    'Brian Kuchcicki is an executive coach, senior People and Culture executive and keynote speaker who helps leaders make better decisions, build stronger teams and be the human in the room.',
  // Change to the custom domain once it is connected in Vercel.
  url: 'https://briankuchcicki.vercel.app',
  // 30-minute discovery call. Coaching buttons open this; the coaching form stays available too.
  calendly: 'https://calendly.com/brian-kuchcicki-6nc/30-minutes-intro-call',
  linkedin: 'https://www.linkedin.com/in/brian-kuchcicki-24010a3a/',
};

export const nav = [
  { href: '/coaching', label: 'Coaching' },
  { href: '/speaking', label: 'Speaking' },
  { href: '/event-hosting', label: 'Event Hosting' },
  { href: '/workshops', label: 'Workshops' },
  { href: '/about', label: 'About' },
];

// Where "Schedule a discovery call" goes.
export const discoveryHref = site.calendly || '/contact#coaching';
