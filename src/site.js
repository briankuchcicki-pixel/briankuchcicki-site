// One place for the details that appear across the site.
// Update these and every page picks them up.
export const site = {
  name: 'Brian Kuchcicki',
  tagline: 'Human leadership for the AI era.',
  description:
    'Brian Kuchcicki is a keynote speaker, coach and emcee who helps leaders get faster with AI without losing the human part of leading.',
  // Change to your custom domain once it is connected in Vercel.
  url: 'https://briankuchcicki.vercel.app',
  // TODO: set your real contact email. Every "Book" and "Contact" button uses it.
  email: '',
  // TODO: set your LinkedIn profile URL.
  linkedin: '',
};

// Where the booking buttons send people. Falls back to the contact section until an email is set.
export const contactHref = (subject) =>
  site.email ? `mailto:${site.email}?subject=${encodeURIComponent(subject)}` : '/#contact';
