// Editable storefront content. Stored in Supabase (categories row with
// SITE_CONTENT_ID, description = JSON) so the admin app can edit every word
// and image without a redeploy. Defaults keep the site safe if unset.

export const SITE_CONTENT_ID = '__site_content__';

export type TrustItem = { icon: string; title: string; copy: string };
export type NoteItem = { title: string; copy: string };

export type SiteContent = {
  general: {
    announcement: string[];
    instagramUrl: string;
    instagramHandle: string;
    whatsappNumber: string;
    whatsappDisplay: string;
    phone2: string;
    phone2Display: string;
    location: string;
    hoursShort: string;
    hoursNote: string;
    replyNote: string;
    footerBlurb: string;
  };
  hero: {
    titleLine1: string;
    titleLine2: string;
    subtitle: string;
    primaryLabel: string;
    secondaryLabel: string;
    image: string;
    imageAlt: string;
    productId: string;
    facts: string[];
    stampText: string;
    stampSub: string;
  };
  marquee: string[];
  trust: TrustItem[];
  collections: {
    title: string;
    intro: string;
    ctaLabel: string;
    customCardLabel: string;
    customCardTitle: string;
    customCardCopy: string;
    customCardButton: string;
  };
  shop: {
    title: string;
    intro: string;
    helpTitle: string;
    helpCopy: string;
  };
  curated: {
    title: string;
    intro: string;
    ctaLabel: string;
    bottomCtaLabel: string;
  };
  craft: {
    titleLine1: string;
    titleLine2: string;
    paragraph1: string;
    paragraph2: string;
    image: string;
    imageAlt: string;
    stampText: string;
    stampSub: string;
    notes: NoteItem[];
    primaryLabel: string;
    secondaryLabel: string;
  };
  reels: {
    title: string;
    intro: string;
    allLabel: string;
    followLabel: string;
    cardLabel: string;
    cardTitle: string;
    cardCopy: string;
    cardButton: string;
  };
  reviews: {
    title: string;
    intro: string;
  };
  contact: {
    title: string;
    intro: string;
    cardTitle: string;
  };
  categoryImages: Record<string, string>;
};

export const INSTAGRAM_URL = 'https://www.instagram.com/shreeyam_handicrafts/';
export const DEFAULT_WHATSAPP_NUMBER = '919726983835';

export const defaultSiteContent: SiteContent = {
  general: {
    announcement: ['Handcrafted in Gujarat', 'Order on WhatsApp', 'Pan-India delivery'],
    instagramUrl: INSTAGRAM_URL,
    instagramHandle: '@shreeyam_handicrafts',
    whatsappNumber: DEFAULT_WHATSAPP_NUMBER,
    whatsappDisplay: '+91 97269 83835',
    phone2: '919033447610',
    phone2Display: '+91 90334 47610',
    location: 'Ahmedabad & Vadodara, Gujarat',
    hoursShort: 'Mon–Sat · 9:00 am – 7:00 pm',
    hoursNote: 'Sunday by appointment',
    replyNote: 'We typically reply within 30 minutes during business hours.',
    footerBlurb:
      'Antique brass, hand-carved teak and folk art from Gujarat — small-batch pieces for homes that keep stories.',
  },
  hero: {
    titleLine1: 'Handcrafted Indian decor',
    titleLine2: 'for your home.',
    subtitle:
      'Brass vessels, wooden decor and folk paintings, handmade in Gujarat and delivered across India.',
    primaryLabel: 'Shop the collection',
    secondaryLabel: 'Order on WhatsApp',
    image: '/images/hero/urli.webp',
    imageAlt: 'Antique brass urli styled with fresh greenery and rose petals',
    productId: 'antique-brass-urnil',
    facts: ['Ahmedabad & Vadodara', 'Est. 2024'],
    stampText: 'શ્રીયમ',
    stampSub: 'Handcrafted in Gujarat',
  },
  marquee: [
    'Antique Brass',
    'Dhoopdani & Diya',
    'Hand-carved Teak',
    'Madhubani Paintings',
    'Kansa Homeware',
    'Made in Gujarat',
  ],
  trust: [
    {
      icon: 'hand',
      title: 'Hand-finished in Gujarat',
      copy: 'Small-batch brass, teak and folk art — antique finishes with natural variation.',
    },
    {
      icon: 'whatsapp',
      title: 'Order person-to-person',
      copy: 'Message us for extra photos, sizes and delivery. Mon–Sat, 9:00 am – 7:00 pm.',
    },
    {
      icon: 'truck',
      title: 'Pan-India delivery',
      copy: 'Free on many pieces; where charges apply, we tell you upfront.',
    },
    {
      icon: 'shield',
      title: 'Real customer notes',
      copy: 'Honest reviews from homes in Hyderabad, Ahmedabad and Dehradun.',
    },
  ],
  collections: {
    title: 'Shop by craft',
    intro:
      'Five collections, one way of making — sourced and finished by hand in Gujarat, with prices and dimensions shown plainly.',
    ctaLabel: 'View all {count} pieces',
    customCardLabel: "Can't find the one?",
    customCardTitle: 'Looking for a custom piece?',
    customCardCopy:
      "Tell us the size, occasion or the piece you remember from your grandmother's home. We'll help you find it.",
    customCardButton: 'Ask on WhatsApp',
  },
  shop: {
    title: 'The collection',
    intro:
      'Antique brass, hand-carved teak, folk paintings and homeware — all handcrafted in Gujarat. Every piece is ordered personally on WhatsApp.',
    helpTitle: 'Not sure which piece fits your space?',
    helpCopy:
      "Tell us the room, size or occasion. We'll send extra photos and honest dimensions — and help you choose between two pieces.",
  },
  curated: {
    title: 'Curated favourites',
    intro:
      'The pieces our customers keep coming back to — each one selected, priced and ready to ask about on WhatsApp.',
    ctaLabel: 'Shop all pieces',
    bottomCtaLabel: 'Explore the full collection',
  },
  craft: {
    titleLine1: 'Old hands.',
    titleLine2: 'New homes.',
    paragraph1:
      'Shreeyam began with a love for the pieces that make an Indian home feel like home — the brass lota on a shelf, the urli floating with flowers, the carved wooden horse on a console.',
    paragraph2:
      'Our pieces are sourced and finished in and around Gujarat: antique brass with its lived-in patina, teak carved by hand, and Madhubani and folklore paintings made with natural pigment. No two pieces are exactly alike — and that is the point.',
    image: '/images/craft/carved-planters.webp',
    imageAlt: 'Hand-carved wooden planters holding jasmine and green foliage',
    stampText: 'શ્રીયમ',
    stampSub: 'Made in Gujarat',
    notes: [
      {
        title: 'One-of-a-kind finishes',
        copy: 'Slight variation in patina, grain and paint is the mark of a hand-finished antique piece.',
      },
      {
        title: 'Materials, named plainly',
        copy: 'Brass, teak, Kansa and natural pigments — with dimensions noted on every piece.',
      },
      {
        title: 'A person on WhatsApp',
        copy: 'Ask for extra photos or a custom size. We reply Mon–Sat, 9:00 am – 7:00 pm.',
      },
    ],
    primaryLabel: 'Explore the collection',
    secondaryLabel: 'Ask about custom orders',
  },
  reels: {
    title: 'Craft in motion',
    intro: 'See the finish, scale and detail up close — straight from our Instagram.',
    allLabel: 'All reels',
    followLabel: 'Follow us',
    cardLabel: 'From the workshop',
    cardTitle: 'More pieces, reels and behind-the-scenes.',
    cardCopy: 'Follow along as new brass, wood and folk-art finds arrive at the studio.',
    cardButton: 'Follow on Instagram',
  },
  reviews: {
    title: 'Stories from home',
    intro: 'Real notes from customers who brought a Shreeyam piece home.',
  },
  contact: {
    title: 'Looking for something special?',
    intro:
      "Tell us the piece, size or occasion. We'll share extra photos, check stock and help you place your order on WhatsApp.",
    cardTitle: 'Talk to a person',
  },
  categoryImages: {
    'brass-products': '/images/categories/brass.webp',
    'brass-dhoopdani': '/images/categories/dhoopdani.webp',
    'Wooden-Products': '/images/categories/wooden.webp',
    paintings: '/images/categories/paintings.webp',
    'home-decor': '/images/categories/home-decor.webp',
  },
};

const isRecord = (value: unknown): value is Record<string, any> =>
  Boolean(value) && typeof value === 'object' && !Array.isArray(value);

const text = (value: unknown, fallback: string) => (typeof value === 'string' ? value : fallback);
const textList = (value: unknown, fallback: string[]) => {
  if (!Array.isArray(value)) return fallback;
  const list = value.filter((item): item is string => typeof item === 'string');
  return list.length ? list : fallback;
};

/** Merge saved JSON over defaults, keeping every key safe. */
export function mergeSiteContent(raw: unknown): SiteContent {
  const input = isRecord(raw) ? raw : {};
  const d = defaultSiteContent;

  const general = isRecord(input.general) ? input.general : {};
  const hero = isRecord(input.hero) ? input.hero : {};
  const collections = isRecord(input.collections) ? input.collections : {};
  const shop = isRecord(input.shop) ? input.shop : {};
  const curated = isRecord(input.curated) ? input.curated : {};
  const craft = isRecord(input.craft) ? input.craft : {};
  const reels = isRecord(input.reels) ? input.reels : {};
  const reviews = isRecord(input.reviews) ? input.reviews : {};
  const contact = isRecord(input.contact) ? input.contact : {};

  const mergeItems = <T extends Record<string, string>>(value: unknown, fallback: T[]): T[] => {
    if (!Array.isArray(value)) return fallback;
    return fallback.map((base, index) => {
      const item = isRecord(value[index]) ? value[index] : {};
      const out: Record<string, string> = { ...base };
      Object.keys(base).forEach((key) => {
        out[key] = text(item[key], base[key]);
      });
      return out as T;
    });
  };

  const savedCategories = isRecord(input.categoryImages) ? input.categoryImages : {};
  const categoryImages: Record<string, string> = { ...d.categoryImages };
  Object.entries(savedCategories).forEach(([key, value]) => {
    if (typeof value === 'string' && value.trim()) categoryImages[key] = value.trim();
  });

  return {
    general: {
      announcement: textList(general.announcement, d.general.announcement),
      instagramUrl: text(general.instagramUrl, d.general.instagramUrl) || d.general.instagramUrl,
      instagramHandle: text(general.instagramHandle, d.general.instagramHandle),
      whatsappNumber: text(general.whatsappNumber, d.general.whatsappNumber) || d.general.whatsappNumber,
      whatsappDisplay: text(general.whatsappDisplay, d.general.whatsappDisplay),
      phone2: text(general.phone2, d.general.phone2),
      phone2Display: text(general.phone2Display, d.general.phone2Display),
      location: text(general.location, d.general.location),
      hoursShort: text(general.hoursShort, d.general.hoursShort),
      hoursNote: text(general.hoursNote, d.general.hoursNote),
      replyNote: text(general.replyNote, d.general.replyNote),
      footerBlurb: text(general.footerBlurb, d.general.footerBlurb),
    },
    hero: {
      titleLine1: text(hero.titleLine1, d.hero.titleLine1),
      titleLine2: text(hero.titleLine2, d.hero.titleLine2),
      subtitle: text(hero.subtitle, d.hero.subtitle),
      primaryLabel: text(hero.primaryLabel, d.hero.primaryLabel),
      secondaryLabel: text(hero.secondaryLabel, d.hero.secondaryLabel),
      image: text(hero.image, d.hero.image) || d.hero.image,
      imageAlt: text(hero.imageAlt, d.hero.imageAlt),
      productId: text(hero.productId, d.hero.productId),
      facts: textList(hero.facts, d.hero.facts),
      stampText: text(hero.stampText, d.hero.stampText),
      stampSub: text(hero.stampSub, d.hero.stampSub),
    },
    marquee: textList(input.marquee, d.marquee),
    trust: mergeItems<TrustItem>(input.trust, d.trust),
    collections: {
      title: text(collections.title, d.collections.title),
      intro: text(collections.intro, d.collections.intro),
      ctaLabel: text(collections.ctaLabel, d.collections.ctaLabel),
      customCardLabel: text(collections.customCardLabel, d.collections.customCardLabel),
      customCardTitle: text(collections.customCardTitle, d.collections.customCardTitle),
      customCardCopy: text(collections.customCardCopy, d.collections.customCardCopy),
      customCardButton: text(collections.customCardButton, d.collections.customCardButton),
    },
    shop: {
      title: text(shop.title, d.shop.title),
      intro: text(shop.intro, d.shop.intro),
      helpTitle: text(shop.helpTitle, d.shop.helpTitle),
      helpCopy: text(shop.helpCopy, d.shop.helpCopy),
    },
    curated: {
      title: text(curated.title, d.curated.title),
      intro: text(curated.intro, d.curated.intro),
      ctaLabel: text(curated.ctaLabel, d.curated.ctaLabel),
      bottomCtaLabel: text(curated.bottomCtaLabel, d.curated.bottomCtaLabel),
    },
    craft: {
      titleLine1: text(craft.titleLine1, d.craft.titleLine1),
      titleLine2: text(craft.titleLine2, d.craft.titleLine2),
      paragraph1: text(craft.paragraph1, d.craft.paragraph1),
      paragraph2: text(craft.paragraph2, d.craft.paragraph2),
      image: text(craft.image, d.craft.image) || d.craft.image,
      imageAlt: text(craft.imageAlt, d.craft.imageAlt),
      stampText: text(craft.stampText, d.craft.stampText),
      stampSub: text(craft.stampSub, d.craft.stampSub),
      notes: mergeItems<NoteItem>(craft.notes, d.craft.notes),
      primaryLabel: text(craft.primaryLabel, d.craft.primaryLabel),
      secondaryLabel: text(craft.secondaryLabel, d.craft.secondaryLabel),
    },
    reels: {
      title: text(reels.title, d.reels.title),
      intro: text(reels.intro, d.reels.intro),
      allLabel: text(reels.allLabel, d.reels.allLabel),
      followLabel: text(reels.followLabel, d.reels.followLabel),
      cardLabel: text(reels.cardLabel, d.reels.cardLabel),
      cardTitle: text(reels.cardTitle, d.reels.cardTitle),
      cardCopy: text(reels.cardCopy, d.reels.cardCopy),
      cardButton: text(reels.cardButton, d.reels.cardButton),
    },
    reviews: {
      title: text(reviews.title, d.reviews.title),
      intro: text(reviews.intro, d.reviews.intro),
    },
    contact: {
      title: text(contact.title, d.contact.title),
      intro: text(contact.intro, d.contact.intro),
      cardTitle: text(contact.cardTitle, d.contact.cardTitle),
    },
    categoryImages,
  };
}

export function waHref(number: string | undefined | null, message: string): string {
  const digits = String(number || DEFAULT_WHATSAPP_NUMBER).replace(/\D/g, '') || DEFAULT_WHATSAPP_NUMBER;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function telHref(number: string | undefined | null): string {
  const digits = String(number || DEFAULT_WHATSAPP_NUMBER).replace(/\D/g, '');
  return `tel:+${digits}`;
}
