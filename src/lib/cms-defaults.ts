import { brands, featuredBrands } from "@/data/brands";
import { ctaTiles, heroSlides } from "@/data/home";
import { locations } from "@/data/locations";
import { menCategories } from "@/data/men-categories";
import type { NavItem } from "@/data/navigation";
import { primaryNavigation } from "@/data/navigation";
import { serviceHighlights, appointmentServices } from "@/data/services";
import { socialLinks } from "@/data/social";
import {
  tailoredSwatches,
  tailoringFaqs,
  tailoringHeroImage,
  tailoringInsetImage,
  tailoringOptions,
  tailoringPillars,
  tailoringSteps,
} from "@/data/tailored";
import { aggregateRating, testimonials } from "@/data/testimonials";
import { SITE_DESCRIPTION, SITE_NAME, SITE_OWNER } from "@/lib/constants";
import type { Brand, Location, MenCategory, SocialLink, Testimonial } from "@/types/site";

export type SiteSettingsContent = {
  siteName: string;
  siteOwner: string;
  siteDescription: string;
  logoUrl: string;
  socialLinks: SocialLink[];
  ratingValue: number;
  reviewCount: number;
  facebookLikes: number;
  accessibilityButtonPlacement?: "floating" | "navigation";
};

export type NavigationContent = {
  primaryNavigation: NavItem[];
  headerTopLinks: Array<{ label: string; href: string; external?: boolean }>;
  headerCtas: Array<{ label: string; href: string; external?: boolean }>;
  footerShoppingLinks: Array<{ label: string; href: string; external?: boolean }>;
  footerUtilityLinks: Array<{ label: string; href: string; external?: boolean }>;
  footerNewsletterTitle: string;
  footerNewsletterCopy: string;
};

export type SocialReelsContent = {
  eyebrow: string;
  title: string;
  description: string;
  instagramHref: string;
  tiktokHref?: string;
  fallbackImage: string;
  fallbackImageAlt: string;
  clips: Array<{
    id: string;
    title: string;
    href: string;
    poster: string;
    posterAlt: string;
  }>;
};

export type HomePageContent = {
  metaTitle: string;
  metaDescription: string;
  heroImage: string;
  heroTitle: string;
  heroDescription: string;
  heroBadges: Array<{ label: string }>;
  heroCtas: Array<{ label: string; href: string }>;
  heroSlides: typeof heroSlides;
  ctaTiles: typeof ctaTiles;
  retailBanner: {
    badge: string;
    title: string;
    description: string;
    buttons: Array<{ label: string; href: string }>;
  };
  tailorProcess: {
    eyebrow: string;
    title: string;
    description: string;
    items: Array<{ title: string; copy: string }>;
  };
  categoriesSection: {
    eyebrow: string;
    title: string;
    description: string;
    buttonLabel: string;
    buttonHref: string;
  };
  brandsSection: {
    eyebrow: string;
    title: string;
    description: string;
    buttons: Array<{ label: string; href: string }>;
  };
  appointmentPriority: {
    badge: string;
    title: string;
    description: string;
    buttonLabel: string;
    buttonHref: string;
    testimonialHeading: string;
  };
  locationsSection: {
    eyebrow: string;
    title: string;
    description: string;
  };
  journalSection: {
    eyebrow: string;
    title: string;
    description: string;
  };
  socialReels: SocialReelsContent;
};

export type AboutPageContent = {
  metaTitle: string;
  metaDescription: string;
  hero: {
    title: string;
    description: string;
    ctaPrimary: { label: string; href: string };
    ctaSecondary: { label: string; href: string };
  };
  overview: {
    badge: string;
    title: string;
    paragraphs: Array<{ copy: string }>;
    exploreLinks: Array<{ label: string; href: string }>;
  };
  founderSpotlight: {
    image: string;
    badge: string;
    title: string;
    paragraphs: Array<{ copy: string }>;
    buttons: Array<{ label: string; href: string }>;
  };
  pillars: Array<{ title: string; description: string }>;
  bottomCtaLabel: string;
  bottomCtaHref: string;
};

export type ServicesContent = {
  metaTitle: string;
  metaDescription: string;
  hero: {
    title: string;
    description: string;
    ctaPrimary?: { label: string; href: string };
    ctaSecondary?: { label: string; href: string };
  };
  serviceHighlights: Array<{ title: string; description: string }>;
  appointmentServices: string[];
  closingCta: {
    title: string;
    description: string;
    buttons: Array<{ label: string; href: string }>;
    footerLinkLabel: string;
    footerLinkHref: string;
  };
};

export type ContactPageContent = {
  metaTitle: string;
  metaDescription: string;
  hero: {
    title: string;
    description: string;
    ctaPrimary: { label: string; href: string };
  };
  supportCard: {
    badge: string;
    title: string;
    description: string;
  };
  asideCta: {
    title: string;
    description: string;
    buttonLabel: string;
    buttonHref: string;
  };
};

export type ReviewsPageContent = {
  metaTitle: string;
  metaDescription: string;
  hero: {
    title: string;
    description: string;
    ctaPrimary: { label: string; href: string };
  };
  aggregateLabel: string;
};

export type SchedulePageContent = {
  metaTitle: string;
  metaDescription: string;
  hero: {
    title: string;
    description: string;
  };
};

export type RentalsPageContent = {
  metaTitle: string;
  metaDescription: string;
  heroImage: string;
  hero: {
    title: string;
    description: string;
    ctaPrimary: { label: string; href: string };
    ctaSecondary: { label: string; href: string };
  };
  catalogs: Array<{ id: string; title: string; description: string; href: string }>;
  featureCards: Array<{ title: string; description: string }>;
  closingCard: {
    title: string;
    description: string;
    buttons: Array<{ label: string; href: string }>;
    footerLinkLabel: string;
    footerLinkHref: string;
  };
};

export type WeddingPageContent = {
  metaTitle: string;
  metaDescription: string;
  hero: {
    title: string;
    description: string;
    ctaPrimary: { label: string; href: string };
  };
  intakeCard: {
    badge: string;
    title: string;
    description: string;
  };
  nextSteps: Array<{ copy: string }>;
  catalogButtons: Array<{ label: string; href: string }>;
};

export type DesignersPageContent = {
  metaTitle: string;
  metaDescription: string;
  hero: {
    title: string;
    description: string;
    ctaPrimary: { label: string; href: string };
  };
  cards: Array<{
    badge?: string;
    title: string;
    description: string;
    buttonLabel?: string;
    buttonHref?: string;
  }>;
  popularHeading: string;
};

export type ForMenPageContent = {
  metaTitle: string;
  metaDescription: string;
  hero: {
    title: string;
    description: string;
    ctaPrimary: { label: string; href: string };
  };
  closingCardTitle: string;
  closingCardDescription: string;
  closingButtonLabel: string;
  closingButtonHref: string;
};

export type LocationsPageContent = {
  metaTitle: string;
  metaDescription: string;
  hero: {
    title: string;
    description: string;
    ctaPrimary: { label: string; href: string };
  };
  closingBadge: string;
  closingTitle: string;
  closingDescription: string;
  closingButtons: Array<{ label: string; href: string }>;
};

export type TailoredPageContent = {
  metaTitle: string;
  metaDescription: string;
  heroTitle: string;
  heroDescription: string;
  heroCtaPrimary: { label: string; href: string };
  heroCtaSecondary: { label: string; href: string };
  heroHighlights: Array<{ title: string; copy: string }>;
  heroImage: string;
  insetImage: string;
  fitSection: {
    badge: string;
    title: string;
    description: string;
    introTitle: string;
    introCopy: string;
    pillars: Array<{ title: string; copy: string }>;
    buttons: Array<{ label: string; href: string }>;
  };
  processSection: {
    eyebrow: string;
    title: string;
    description: string;
    steps: Array<{ title: string; copy: string }>;
  };
  optionsSection: {
    eyebrow: string;
    title: string;
    description: string;
    options: Array<{ title: string; copy: string }>;
    insetBadge: string;
    insetTitle: string;
    insetCopy: string;
    insetButtons: Array<{ label: string; href: string }>;
  };
  swatchSection: {
    eyebrow: string;
    title: string;
    description: string;
  };
  faqSection: {
    eyebrow: string;
    title: string;
    description: string;
    faqs: Array<{ question: string; answer: string }>;
    closingTitle: string;
    closingDescription: string;
    closingButtons: Array<{ label: string; href: string }>;
  };
};

export type OurHistoryPageContent = {
  metaTitle: string;
  metaDescription: string;
  hero: {
    title: string;
    description: string;
  };
  milestones: Array<{ year: string; title: string; detail: string }>;
  closingTitle: string;
  closingDescription: string;
  closingButtonLabel: string;
  closingButtonHref: string;
};

export type PostIndexContent = {
  metaTitle: string;
  metaDescription: string;
  heroTitle: string;
  heroDescription: string;
  sectionEyebrow: string;
  sectionTitle: string;
  sectionDescription: string;
};

export const defaultSiteSettings: SiteSettingsContent = {
  siteName: SITE_NAME,
  siteOwner: SITE_OWNER,
  siteDescription: SITE_DESCRIPTION,
  logoUrl: "/images/remote/www.jasonbarbaro.com/assets/media/2020/05/logo_trans.png",
  socialLinks,
  ratingValue: aggregateRating.ratingValue,
  reviewCount: aggregateRating.reviewCount,
  facebookLikes: 4033,
};

export const defaultNavigation: NavigationContent = {
  primaryNavigation,
  headerTopLinks: [
    { label: "Shop", href: "/shop" },
    { label: "Formalwear", href: "/suit-tuxedo-rentals" },
    { label: "Appointments", href: "/schedule-appointment" },
    { label: "Locations", href: "/locations" },
  ],
  headerCtas: [{ label: "Book Appointment", href: "/schedule-appointment" }],
  footerShoppingLinks: [
    { label: "Shop", href: "/shop" },
    { label: "Categories", href: "/categories" },
    { label: "Brands", href: "/shop/brands" },
    { label: "Tuxedo Rentals", href: "/suit-tuxedo-rentals" },
    { label: "Wedding Registration", href: "/register-your-wedding" },
    { label: "Appointments", href: "/schedule-appointment" },
    { label: "Bag", href: "/cart" },
  ],
  footerUtilityLinks: [
    { label: "Home", href: "/" },
    { label: "Our History", href: "/about/our-history" },
    { label: "Locations", href: "/locations" },
    { label: "Contact Us", href: "/contact-us" },
    { label: "Sitemap", href: "/sitemap" },
    { label: "XML", href: "/sitemap.xml" },
    { label: "RSS", href: "/rss.xml" },
    { label: "Terms", href: "/terms-of-use" },
    { label: "Privacy", href: "/privacy-policy" },
  ],
  footerNewsletterTitle: "Stay Connected",
  footerNewsletterCopy:
    "Follow J. Barbaro Clothiers for new arrivals, designer highlights, and appointment updates.",
};

export const defaultHomePage: HomePageContent = {
  metaTitle: `${SITE_NAME} | Luxury Menswear`,
  metaDescription:
    "Shop designer suits, shirts, shoes, and formalwear from Canali, Eton, and more. Book a fitting at J. Barbaro Clothiers in Metro Detroit.",
  heroImage: heroSlides[0].image,
  heroTitle: "Luxury Menswear, Tailored Around You",
  heroDescription:
    "Shop live arrivals online, use concierge search to narrow the floor fast, and book a private fitting whenever you want expert guidance on fit, occasion, or wardrobe planning.",
  heroBadges: [{ label: SITE_NAME }, { label: "Luxury Menswear" }, { label: "Metro Detroit" }],
  heroCtas: [
    { label: "Shop Online", href: "/shop" },
    { label: "Book Appointment", href: "/schedule-appointment" },
  ],
  heroSlides,
  ctaTiles,
  retailBanner: {
    badge: "Now Online",
    title: "Shop Online. Finish with a Perfect Fit.",
    description:
      "Browse live products, jump by category when you need direction, and book an appointment when you want the shortlist prepared before you arrive.",
    buttons: [
      { label: "Shop Online", href: "/shop" },
      { label: "Shop by Category", href: "/categories" },
      { label: "Book Appointment", href: "/schedule-appointment" },
    ],
  },
  tailorProcess: {
    eyebrow: "Tailoring Support",
    title: "Fit Expertise Built Into Every Purchase",
    description:
      "Shopping is easier when fit, alterations, and occasion guidance are part of the process instead of an afterthought.",
    items: [
      {
        title: "Consultation",
        copy: "We begin with your lifestyle, event calendar, and fit preferences.",
      },
      {
        title: "Measurement",
        copy: "Precise body mapping ensures structure, balance, and comfort.",
      },
      {
        title: "Refinement",
        copy: "Tailoring and finishing details deliver a polished final silhouette.",
      },
    ],
  },
  categoriesSection: {
    eyebrow: "Shop by Category",
    title: "Refined Menswear, Curated by Need",
    description:
      "Start with the category that matches your occasion, then refine the look with designer recommendations and in-store fit support.",
    buttonLabel: "Shop All Products",
    buttonHref: "/shop",
  },
  brandsSection: {
    eyebrow: "Designer Trust",
    title: "Brands That Define the Floor",
    description:
      "Explore the labels we rely on for refined tailoring, polished sportswear, and wardrobe longevity.",
    buttons: [
      { label: "View Featured Designers", href: "/designers/featured-designers" },
      { label: "Shop All Brands", href: "/shop/brands" },
    ],
  },
  appointmentPriority: {
    badge: "Private Styling",
    title: "Want the Shortlist Prepared for You?",
    description:
      "Book a one-on-one session and we’ll pull the strongest options for your size, occasion, and preferred silhouette before you arrive.",
    buttonLabel: "Reserve Appointment",
    buttonHref: "/schedule-appointment",
    testimonialHeading: "Client Feedback",
  },
  locationsSection: {
    eyebrow: "Visit In Person",
    title: "Visit the Store That Fits Your Schedule.",
    description:
      "Choose the location that is most convenient and book ahead for a prepared fitting session.",
  },
  journalSection: {
    eyebrow: "Journal",
    title: "Advice for Buying and Wearing Well",
    description: "Editorial guidance on fit, tailoring, occasion dressing, and wardrobe planning.",
  },
  socialReels: {
    eyebrow: "J. Barbaro Clothiers",
    title: "Reels",
    description: "A closer look at the clothes, the details, and life in the showroom.",
    instagramHref: "https://www.instagram.com/j.barbaroclothiers/",
    tiktokHref: "https://www.tiktok.com/@jasonbarbaro1",
    fallbackImage: "/images/campaign/ss26/canali-coastal-tailoring-portrait-hero.webp",
    fallbackImageAlt:
      "Two models in navy menswear beside a brown convertible, with one holding a map",
    clips: [
      {
        id: "tiktok-7629192451126873357",
        title: "Wedding outfit",
        href: "https://www.tiktok.com/@jasonbarbaro1/video/7629192451126873357",
        poster: "/images/social/tiktok/7629192451126873357.jpg",
        posterAlt: "A man in a blue blazer with a green pocket square inside the boutique.",
      },
      {
        id: "tiktok-7635880121559207199",
        title: "Great Oaks",
        href: "https://www.tiktok.com/@jasonbarbaro1/video/7635880121559207199",
        poster: "/images/social/tiktok/7635880121559207199.jpg",
        posterAlt: "A smiling man in a white polo with a yellow measuring tape around his neck.",
      },
      {
        id: "tiktok-7628826774352432398",
        title: "Kentucky Derby outfit",
        href: "https://www.tiktok.com/@jasonbarbaro1/video/7628826774352432398",
        poster: "/images/social/tiktok/7628826774352432398.jpg",
        posterAlt:
          "A man in a blue checked blazer with a red pocket square at the boutique counter.",
      },
      {
        id: "tiktok-7697859148012145934",
        title: "Engagement photo outfit",
        href: "https://www.tiktok.com/@jasonbarbaro1/video/7697859148012145934",
        poster: "/images/social/tiktok/7697859148012145934.jpg",
        posterAlt:
          "Two men shaking hands in the boutique with shirts and suits displayed behind them.",
      },
      {
        id: "tiktok-7697858759489506574",
        title: "John Wick",
        href: "https://www.tiktok.com/@jasonbarbaro1/video/7697858759489506574",
        poster: "/images/social/tiktok/7697858759489506574.jpg",
        posterAlt: "Two men pointing at each other beside suit racks in the boutique.",
      },
      {
        id: "tiktok-7695577242948209933",
        title: "Tee Times wardrobe upgrade",
        href: "https://www.tiktok.com/@jasonbarbaro1/video/7695577242948209933",
        poster: "/images/social/tiktok/7695577242948209933.jpg",
        posterAlt: "Two men shaking hands beside the boutique counter and suit racks.",
      },
      {
        id: "tiktok-7694138239921163533",
        title: "Fall family photos",
        href: "https://www.tiktok.com/@jasonbarbaro1/video/7694138239921163533",
        poster: "/images/social/tiktok/7694138239921163533.jpg",
        posterAlt: "A man wearing a measuring tape stands among the boutique’s clothing displays.",
      },
      {
        id: "tiktok-7692958100545867022",
        title: "Closing time at J. Barbaro",
        href: "https://www.tiktok.com/@jasonbarbaro1/video/7692958100545867022",
        poster: "/images/social/tiktok/7692958100545867022.jpg",
        posterAlt: "A man in a white polo beside a mannequin and folded shirts in the boutique.",
      },
      {
        id: "tiktok-7692229071907900686",
        title: "Fall at J. Barbaro",
        href: "https://www.tiktok.com/@jasonbarbaro1/video/7692229071907900686",
        poster: "/images/social/tiktok/7692229071907900686.jpg",
        posterAlt: "A man in a taupe knit polo with arms folded near the boutique entrance.",
      },
      {
        id: "tiktok-7691533313063914766",
        title: "Meet the parents",
        href: "https://www.tiktok.com/@jasonbarbaro1/video/7691533313063914766",
        poster: "/images/social/tiktok/7691533313063914766.jpg",
        posterAlt: "A man in a blue knit polo beside a checked suit display.",
      },
      {
        id: "tiktok-7690400889810504973",
        title: "Fall fit check",
        href: "https://www.tiktok.com/@jasonbarbaro1/video/7690400889810504973",
        poster: "/images/social/tiktok/7690400889810504973.jpg",
        posterAlt:
          "A man in a blue knit polo near the boutique’s front window and clothing displays.",
      },
      {
        id: "tiktok-7689670423621012767",
        title: "Street interview",
        href: "https://www.tiktok.com/@jasonbarbaro1/video/7689670423621012767",
        poster: "/images/social/tiktok/7689670423621012767.jpg",
        posterAlt: "A man in a blue blazer holding a takeaway cup and talking on a phone outside.",
      },
    ],
  },
};

export const defaultAboutPage: AboutPageContent = {
  metaTitle: "About J. Barbaro Clothiers",
  metaDescription:
    "Learn about J. Barbaro Clothiers, our luxury menswear philosophy, and the personalized styling experience we deliver in Metro Detroit.",
  hero: {
    title: "About J. Barbaro Clothiers",
    description:
      "A modern clothier rooted in personal service, impeccable fit, and curated designer menswear.",
    ctaPrimary: { label: "Book an Appointment", href: "/schedule-appointment" },
    ctaSecondary: { label: "Our History", href: "/about/our-history" },
  },
  overview: {
    badge: "Who We Are",
    title: "Luxury Menswear with Human-Centered Service",
    paragraphs: [
      {
        copy: "J. Barbaro Clothiers serves Metro Detroit clients who value craftsmanship, presentation, and confidence. From first consultation through final fitting, every recommendation is designed around your goals.",
      },
      {
        copy: "We support executives, entrepreneurs, and event clients with full wardrobe strategy: tailored clothing, premium casualwear, and formalwear coordination.",
      },
    ],
    exploreLinks: [
      { label: "Our History", href: "/about/our-history" },
      { label: "Services", href: "/services" },
      { label: "Reviews", href: "/reviews" },
      { label: "Locations", href: "/locations" },
    ],
  },
  founderSpotlight: {
    image:
      "/images/remote/www.macombnowmagazine.com/wp-content/uploads/2017/09/fashion_bombaro.jpg",
    badge: "Founder Spotlight",
    title: "Jason Barbaro",
    paragraphs: [
      {
        copy: "Jason Barbaro founded J. Barbaro Clothiers with a simple principle: every client deserves expert fit guidance, elevated service, and wardrobe recommendations built around real life, not trends alone.",
      },
      {
        copy: "That founder-led mindset still drives the business today across both Metro Detroit locations, from tailored clothing and luxury menswear to wedding and formalwear styling.",
      },
    ],
    buttons: [
      { label: "Follow on Instagram", href: "https://www.instagram.com/j.barbaroclothiers/" },
      { label: "View Founder Post Feed", href: "https://www.instagram.com/j.barbaroclothiers/" },
    ],
  },
  pillars: [
    {
      title: "Personal Guidance",
      description: "Styling consultations rooted in fit, context, and your day-to-day lifestyle.",
    },
    {
      title: "Tailored Precision",
      description: "Alteration and made-to-fit services designed for confidence and movement.",
    },
    {
      title: "Curated Brands",
      description: "Seasonal collections chosen for fabric quality, drape, and modern versatility.",
    },
    {
      title: "Long-Term Partnership",
      description: "We help clients evolve wardrobes over time instead of one-off purchases.",
    },
  ],
  bottomCtaLabel: "Schedule a Styling Session",
  bottomCtaHref: "/schedule-appointment",
};

export const defaultServicesContent: ServicesContent = {
  metaTitle: "Menswear Services",
  metaDescription:
    "Explore premium menswear services at J. Barbaro Clothiers including personal styling, tailoring, formalwear, and wardrobe planning.",
  hero: {
    title: "Luxury Menswear Services",
    description:
      "From personalized styling to tailoring and formalwear planning, every service is built to improve fit, confidence, and convenience.",
    ctaPrimary: { label: "Book Service Appointment", href: "/schedule-appointment" },
  },
  serviceHighlights,
  appointmentServices,
  closingCta: {
    title: "Ready for a Focused Styling Session?",
    description:
      "Tell us your event, timeline, and style goals. We will prepare a curated session before you arrive.",
    buttons: [
      { label: "Schedule Appointment", href: "/schedule-appointment" },
      { label: "Ask a Question", href: "/contact-us" },
    ],
    footerLinkLabel: "See Client Reviews",
    footerLinkHref: "/reviews",
  },
};

export const defaultContactPage: ContactPageContent = {
  metaTitle: "Contact Us",
  metaDescription:
    "Contact J. Barbaro Clothiers for appointments, gift cards, tailoring questions, and menswear support.",
  hero: {
    title: "Contact Us",
    description:
      "Questions, gift cards, or fit support. Send a message or choose a location below.",
    ctaPrimary: { label: "Book Appointment Instead", href: "/schedule-appointment" },
  },
  supportCard: {
    badge: "Client Support",
    title: "Send Us a Message",
    description:
      "We typically respond quickly. For immediate styling help, booking an appointment is the fastest option.",
  },
  asideCta: {
    title: "Need a Faster Response?",
    description:
      "Scheduling an appointment is the fastest way to get personalized service and product recommendations.",
    buttonLabel: "Schedule Appointment",
    buttonHref: "/schedule-appointment",
  },
};

export const defaultReviewsPage: ReviewsPageContent = {
  metaTitle: "Customer Reviews",
  metaDescription:
    "Read verified customer testimonials and review insights for J. Barbaro Clothiers, rated 4.7/5 across Metro Detroit locations.",
  hero: {
    title: "Customer Reviews",
    description:
      "Our clients trust us for fit precision, professional guidance, and premium menswear service.",
    ctaPrimary: { label: "Book an Appointment", href: "/schedule-appointment" },
  },
  aggregateLabel: "Aggregate Rating",
};

export const defaultSchedulePage: SchedulePageContent = {
  metaTitle: "Schedule Appointment",
  metaDescription:
    "Schedule a menswear appointment at The Mall at Partridge Creek. Choose a service type and preferred date/time.",
  hero: {
    title: "Schedule an Appointment",
    description:
      "Reserve one-on-one time for styling, tailoring, event wear, or a complete wardrobe refresh.",
  },
};

export const defaultRentalsPage: RentalsPageContent = {
  metaTitle: "Wedding Tuxedo & Suit Rentals in Metro Detroit",
  metaDescription:
    "Rent or buy groom and groomsmen suits and tuxedos in Metro Detroit. Browse styles, plan fittings, and register your wedding party with J. Barbaro Clothiers.",
  heroImage: "/images/remote/www.barbaroformalwear.com/wp-content/uploads/2024/02/h3lg.jpg",
  hero: {
    title: "Wedding Tuxedo & Suit Rentals",
    description:
      "Rent or buy suits and tuxedos for your wedding party in Metro Detroit. We’ll help coordinate the groom’s look, groomsmen fittings, and accessories.",
    ctaPrimary: { label: "Register Your Wedding", href: "/register-your-wedding" },
    ctaSecondary: { label: "Book Formalwear Appointment", href: "/schedule-appointment" },
  },
  catalogs: [
    {
      id: "rentals",
      title: "Tuxedo & Suit Rental Catalog",
      description:
        "Explore rental-ready wedding and formalwear styles for grooms, groomsmen, and black-tie events.",
      href: "https://www.barbaroformalwear.com/wp-content/uploads/2024/02/jbarbaro_rental_final.pdf",
    },
    {
      id: "accessories",
      title: "Formal Accessory Catalog",
      description:
        "Coordinate ties, bow ties, pocket squares, and finishing details for a complete formal look.",
      href: "https://www.barbaroformalwear.com/wp-content/uploads/2024/02/jbarbaro_accessory_final.pdf",
    },
  ],
  featureCards: [
    {
      title: "Choose Your Look In Store",
      description:
        "Meet with our formalwear team to compare rental and purchase options, coordinate accessories, and plan around your event.",
    },
    {
      title: "Measurements & Fit Checks",
      description:
        "Visit your preferred showroom for measurements, fitting guidance, and a final review before pickup.",
    },
  ],
  closingCard: {
    title: "Plan Your Store Visit",
    description:
      "Choose a Metro Detroit showroom and book ahead so our team can prepare for your size, event, and timeline.",
    buttons: [
      { label: "Schedule Appointment", href: "/schedule-appointment" },
      { label: "View Store Locations", href: "/locations" },
    ],
    footerLinkLabel: "Register Your Wedding",
    footerLinkHref: "/register-your-wedding",
  },
};

export const defaultWeddingPage: WeddingPageContent = {
  metaTitle: "Register Your Wedding",
  metaDescription:
    "Register your wedding party with J. Barbaro Clothiers for tuxedo and suit rentals, fittings, and formal accessory coordination.",
  hero: {
    title: "Register Your Wedding",
    description:
      "Tell us your date, party size, and contact details. Our formalwear team will coordinate tuxedo/suit rental and purchase options for your full wedding party.",
    ctaPrimary: { label: "Browse Tuxedo Catalogs", href: "/suit-tuxedo-rentals" },
  },
  intakeCard: {
    badge: "Wedding Party Intake",
    title: "Secure Your Wedding Style Timeline Early",
    description:
      "Early registration gives your party more flexibility for fittings, style selections, and coordinated accessory matching.",
  },
  nextSteps: [
    { copy: "We contact you to confirm wedding details and timeline." },
    { copy: "We align your preferred showroom and fitting strategy." },
    { copy: "We help finalize tuxedo/suit styles and accessories." },
  ],
  catalogButtons: [
    {
      label: "Rental PDF",
      href: "https://www.barbaroformalwear.com/wp-content/uploads/2024/02/jbarbaro_rental_final.pdf",
    },
    {
      label: "Accessory PDF",
      href: "https://www.barbaroformalwear.com/wp-content/uploads/2024/02/jbarbaro_accessory_final.pdf",
    },
  ],
};

export const defaultDesignersPage: DesignersPageContent = {
  metaTitle: "Designer Brands",
  metaDescription:
    "Explore the designer brands carried at J. Barbaro Clothiers, including luxury tailoring, denim, shirting, and accessories.",
  hero: {
    title: "Designer Collections",
    description:
      "We curate globally respected menswear labels selected for quality, fit consistency, and wardrobe longevity.",
    ctaPrimary: { label: "Shop All Products", href: "/shop" },
  },
  cards: [
    {
      badge: "Featured",
      title: "Featured Designers",
      description:
        "Our seasonal spotlight: the strongest luxury and performance-driven labels right now.",
      buttonLabel: "Explore Featured",
      buttonHref: "/designers/featured-designers",
    },
    {
      badge: "Shop Brands",
      title: "Shop by Brand",
      description: "Search and filter designer brands represented in the online shop.",
      buttonLabel: "Shop All Brands",
      buttonHref: "/shop/brands",
    },
    {
      title: "Need Brand Recommendations?",
      description:
        "Book a consultation and we'll build a shortlist around your fit profile, style goals, and budget.",
      buttonLabel: "Book Styling Session",
      buttonHref: "/schedule-appointment",
    },
  ],
  popularHeading: "Popular Designer Profiles",
};

export const defaultForMenPage: ForMenPageContent = {
  metaTitle: "Collections | J. Barbaro Clothiers",
  metaDescription:
    "Browse the live J. Barbaro collections, explore image-led category edits, and move from online discovery to a prepared fitting.",
  hero: {
    title: "Collections",
    description:
      "A cleaner way to browse the live floor by category, with stronger visuals, refined product edits, and an easy path into a prepared fitting.",
    ctaPrimary: { label: "Shop All Products", href: "/shop" },
  },
  closingCardTitle: "Need a Curated Pull List?",
  closingCardDescription:
    "Tell us the occasion, fit direction, and preferred categories and we’ll prepare a sharper shortlist before you arrive.",
  closingButtonLabel: "Book Styling Appointment",
  closingButtonHref: "/schedule-appointment",
};

export const defaultLocationsPageContent: LocationsPageContent = {
  metaTitle: "Metro Detroit Menswear Stores",
  metaDescription:
    "Visit J. Barbaro Clothiers at The Mall at Partridge Creek and Great Lakes Crossing Outlet in Metro Detroit.",
  hero: {
    title: "Our Locations",
    description:
      "Visit either Metro Detroit store location for personalized menswear service, tailoring, and formalwear guidance.",
    ctaPrimary: { label: "Book Store Appointment", href: "/schedule-appointment" },
  },
  closingBadge: "Store Visit Strategy",
  closingTitle: "Plan the Right Store Visit",
  closingDescription:
    "Book ahead and our team will prepare selections in your size for tailored clothing, designer labels, and event-ready formalwear.",
  closingButtons: [
    { label: "Schedule Appointment", href: "/schedule-appointment" },
    { label: "Explore Tuxedos", href: "/suit-tuxedo-rentals" },
  ],
};

export const defaultTailoredPage: TailoredPageContent = {
  metaTitle: "Made-to-Measure Suits & Alterations in Metro Detroit",
  metaDescription:
    "Book a made-to-measure suit fitting or bring in a garment for alterations at J. Barbaro Clothiers at Partridge Creek in Clinton Township, MI.",
  heroTitle: "Made-to-Measure Suits & Alterations",
  heroDescription:
    "Visit our Partridge Creek showroom in Clinton Township to try on suits and sport coats, get measured for a made-to-measure garment, or have a favorite piece altered.",
  heroCtaPrimary: { label: "Book a Fitting", href: "/schedule-appointment" },
  heroCtaSecondary: { label: "Choose Your Location", href: "/locations" },
  heroHighlights: [
    {
      title: "Ready-to-Wear",
      copy: "Try on different cuts and fabrics with help from our team.",
    },
    {
      title: "Made-to-Measure",
      copy: "Choose your cloth and details, then get measured for your order.",
    },
    {
      title: "Alterations",
      copy: "Get a new purchase adjusted or bring in a garment you already own.",
    },
  ],
  heroImage: tailoringHeroImage,
  insetImage: tailoringInsetImage,
  fitSection: {
    badge: "In-Store Tailoring",
    title: "A Better Fit Starts in Store",
    description:
      "Try the garment on with us. We'll show you what a small change, like shortening a sleeve or cleaning up a trouser hem, can do for the fit.",
    introTitle: "What We Look For at a Fitting",
    introCopy:
      "We'll look at how the garment sits and how it feels when you move. Together, we'll decide which adjustments are worth making.",
    pillars: tailoringPillars.map((item) => ({ ...item })),
    buttons: [
      { label: "Book a Fitting", href: "/schedule-appointment" },
      { label: "View Services", href: "/services" },
    ],
  },
  processSection: {
    eyebrow: "Your Visit",
    title: "From Your First Try-On to Pickup",
    description:
      "If you're dressing for an event, tell us the date when you come in so we can talk through the timing with you.",
    steps: tailoringSteps.map((item) => ({ ...item })),
  },
  optionsSection: {
    eyebrow: "Custom Options",
    title: "Build a Wardrobe with Better Structure and Better Wear",
    description:
      "From daily business pieces to wedding formalwear, we tailor garments with balance, proportion, and longevity in mind.",
    options: tailoringOptions.map((item) => ({ ...item })),
    insetBadge: "Ready to Start",
    insetTitle: "Book Your Fitting Session",
    insetCopy:
      "We will prepare options in your size and style range before you arrive so your appointment is focused and efficient.",
    insetButtons: [
      { label: "Schedule Appointment", href: "/schedule-appointment" },
      { label: "Visit Locations", href: "/locations" },
    ],
  },
  swatchSection: {
    eyebrow: "Tailored Swatches",
    title: "Explore a Sample of Available Cloth Patterns",
    description:
      "Preview selected swatches below. During your appointment, we can review a broader swatch book and recommend the right weights and weaves.",
  },
  faqSection: {
    eyebrow: "Tailoring FAQ",
    title: "Common Questions Before You Book",
    description: "Everything you need to know before your first fitting appointment.",
    faqs: tailoringFaqs.map((item) => ({ ...item })),
    closingTitle: "Bring Your Vision. We'll Handle the Fit.",
    closingDescription:
      "Book a one-on-one appointment and our team will prepare garments and fabric options for your goals before you arrive.",
    closingButtons: [
      { label: "Reserve Appointment", href: "/schedule-appointment" },
      { label: "Ask a Question", href: "/contact-us" },
    ],
  },
};

export const defaultOurHistoryPage: OurHistoryPageContent = {
  metaTitle: "Our History",
  metaDescription:
    "Read the story behind J. Barbaro Clothiers and how our heritage in premium menswear continues to shape service today.",
  hero: {
    title: "Our History",
    description:
      "A legacy of style, fit, and personal service carried forward with a modern menswear perspective.",
  },
  milestones: [
    {
      year: "Foundation",
      title: "Built on Fit-First Service",
      detail:
        "J. Barbaro Clothiers began with a commitment to expert fit guidance and personalized menswear recommendations.",
    },
    {
      year: "Growth",
      title: "Expanding Across Metro Detroit",
      detail:
        "As demand grew, additional location coverage made premium styling and tailoring more accessible.",
    },
    {
      year: "Today",
      title: "Luxury Retail, Modern Experience",
      detail:
        "The brand continues to merge old-school service values with contemporary designer curation and digital convenience.",
    },
  ],
  closingTitle: "Experience the Next Chapter",
  closingDescription:
    "Book a one-on-one appointment and experience our modern approach to luxury menswear, tailoring, and wardrobe planning.",
  closingButtonLabel: "Book an Appointment",
  closingButtonHref: "/schedule-appointment",
};

export const defaultBlogIndex: PostIndexContent = {
  metaTitle: "Blog",
  metaDescription:
    "Menswear insights, tailoring guides, and seasonal updates from J. Barbaro Clothiers.",
  heroTitle: "Blog",
  heroDescription:
    "Menswear insight from our team on fit, tailoring, seasonal transitions, and occasion styling.",
  sectionEyebrow: "Editorial Journal",
  sectionTitle: "Latest Stories",
  sectionDescription:
    "Practical advice and inspiration designed for modern professional wardrobes.",
};

export const defaultStyleGuideIndex: PostIndexContent = {
  metaTitle: "Style Guide",
  metaDescription:
    "Practical style guides for building a modern menswear wardrobe, from business casual to event-ready looks.",
  heroTitle: "Style Guide",
  heroDescription:
    "Actionable frameworks from our stylists to help you dress well with less effort and better consistency.",
  sectionEyebrow: "Practical Styling",
  sectionTitle: "Guides You Can Apply Today",
  sectionDescription:
    "From business casual planning to event dressing, each guide is built for real-world use.",
};

export const defaultBrands: Brand[] = brands;
export const defaultFeaturedBrands: Brand[] = featuredBrands;
export const defaultLocations: Location[] = locations;
export const defaultCategories: MenCategory[] = menCategories;
export const defaultTestimonials: Testimonial[] = testimonials;
export const defaultSwatches = tailoredSwatches;
