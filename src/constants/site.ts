// Confirmed business facts and default (seed) content.
// Everything here is editable from the admin dashboard once MongoDB is connected;
// these values are the fallback used before the database is seeded.

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://mortgageconnectcanada.ca").replace(/\/$/, "");

export const DEFAULT_SETTINGS = {
  businessName: "Mortgage Connect Canada",
  logoUrl: "",
  phone: "+1 (647) 389-1711",
  phoneDisplay: "647-389-1711",
  email: "mortgageconnectcanada@gmail.com",
  serviceArea: "Ontario, Canada",
  mortgageAgent: "Sachin Chadha",
  agentTitle: "Licensed Mortgage Agent — Level 1",
  agentLicense: "M26002453",
  brokerageName: "Pegasus Mortgage Lending Center Inc.",
  brokerageLicense: "11479",
  brokerageAddress: "1457 McCowan Rd, Suite 202, Toronto, ON M1S 5K7",
  brokeragePhone: "(416) 281-9628",
  brokerageLogoUrl: "",
  whatsapp: "16473891711",
  agentInstagram: "https://www.instagram.com/sachinchadha17",
  // Interest rates are entered by the agent in Admin → Website Settings. The section stays hidden while empty.
  rates: [] as { label: string; rate: string }[],
  ratesNote: "Rates are for illustration, subject to change without notice and to lender approval (O.A.C.). Contact us for a personalized quote.",
  ratesUpdated: "",
  promoText: "Looking for the best mortgage options? Contact us for the latest interest rates and exclusive mortgage options! We work with multiple banks, lenders and financial institutions.",
  socialLinks: { facebook: "", instagram: "https://www.instagram.com/mortgageconnectcanada", tiktok: "https://www.tiktok.com/@mortgageconnectca", linkedin: "", youtube: "" },
  disclaimer:
    "Mortgage information provided on this website is for general informational purposes. Mortgage products, rates, terms, and eligibility are subject to lender requirements and individual circumstances. Submission of an inquiry does not constitute a mortgage application or approval.",
  privacyPolicy: `Mortgage Connect Canada ("we") collects the information you choose to submit through this website — such as your name, email address, phone number, the mortgage service you are interested in and any message you include — so that we can respond to your inquiry.

How we use your information
We use it only to contact you about your request, to discuss mortgage options you have asked about, and to keep a record of our communication. We do not sell your information and we do not add you to marketing lists without your separate consent.

What we do not collect through this website
Please do not send Social Insurance Numbers, banking credentials, tax documents, credit reports or other sensitive documents through the website forms. If documents are needed later, we will explain a secure way to provide them.

Sharing
If you choose to proceed with a mortgage application, information may be shared with lenders, insurers or our brokerage, Pegasus Mortgage Lending Center Inc., with your consent and as required to process your request.

Storage and security
Submissions are stored in a secured database with access limited to authorized personnel.

Your choices
You may ask us to access, correct or delete your information at any time by emailing mortgageconnectcanada@gmail.com.

This policy is a general template and must be reviewed and approved by the business and its brokerage before launch.`,
  defaultSEO: {
    title: "Mortgage Connect Canada | Mortgage Agent in Ontario",
    description:
      "Explore personalized mortgage guidance for home purchases, first-time buyers, renewals, refinancing, and investment properties with Mortgage Connect Canada.",
  },
  notifyOnSubmission: true,
  sendAcknowledgement: false,
};
export type SiteSettings = typeof DEFAULT_SETTINGS;

export const SERVICE_OPTIONS = [
  "Home Purchase",
  "First-Time Homebuyer",
  "Mortgage Renewal",
  "Mortgage Switch",
  "Refinancing",
  "Debt Consolidation",
  "Self-Employed Mortgage",
  "Investment Property",
  "Commercial Mortgage",
  "Other",
] as const;
export type ServiceOption = (typeof SERVICE_OPTIONS)[number];

export const ICON_OPTIONS = ["House", "KeyRound", "RefreshCw", "Coins", "BriefcaseBusiness", "Building2", "Landmark", "ShieldCheck", "Calculator", "HandCoins"] as const;
export type IconName = (typeof ICON_OPTIONS)[number];

export type ServiceData = {
  _id?: string;
  title: string;
  slug: string;
  shortDescription: string;
  description: string;
  icon: IconName;
  imageUrl: string;
  imageAlt: string;
  benefits: string[];
  sortOrder: number;
  isPublished: boolean;
  isFeatured: boolean;
  formOption: ServiceOption;
};

export const DEFAULT_SERVICES: ServiceData[] = [
  {
    title: "Home Purchase Mortgages",
    slug: "home-purchase",
    shortDescription: "Mortgage guidance for primary residences, second homes, and vacation properties.",
    description:
      "Buying a home is one of the largest financial decisions you will make. We review your income, down payment and goals, then help you compare mortgage options from suitable lenders so you can shop with a clear understanding of your budget.",
    icon: "House",
    imageUrl: "/images/services/home-purchase.webp",
    imageAlt: "Modern two-storey home with large windows at dusk",
    benefits: ["Primary residence financing", "Second homes and vacation properties", "Side-by-side comparison of lender options", "Guidance from offer to closing"],
    sortOrder: 1,
    isPublished: true,
    isFeatured: true,
    formOption: "Home Purchase",
  },
  {
    title: "First-Time Homebuyers",
    slug: "first-time-homebuyers",
    shortDescription: "Personalized guidance, mortgage pre-approvals, rate holds, and support throughout the home-buying process.",
    description:
      "Your first purchase comes with a lot of new terms and steps. We explain how pre-approvals and rate holds work, help you understand affordability, and walk you through the documents lenders typically ask for — at a pace that suits you.",
    icon: "KeyRound",
    imageUrl: "/images/services/first-time-buyers.webp",
    imageAlt: "Young couple holding the keys to their new home",
    benefits: ["Mortgage pre-approvals", "Rate holds, where available", "Understanding affordability", "Preparing your documentation"],
    sortOrder: 2,
    isPublished: true,
    isFeatured: true,
    formOption: "First-Time Homebuyer",
  },
  {
    title: "Mortgage Renewals & Switches",
    slug: "renewals-switches",
    shortDescription: "Explore renewal options, lender comparisons, and opportunities to switch your existing mortgage.",
    description:
      "A renewal is a good moment to review your mortgage rather than simply signing the offer you receive. We look at your current terms, compare available options and explain whether switching lenders may make sense for you.",
    icon: "RefreshCw",
    imageUrl: "/images/services/renewals.webp",
    imageAlt: "Mortgage Connect Canada meeting with a client, mortgage approved",
    benefits: ["Review of your existing terms", "Comparison of lender options", "Renewal strategy before maturity", "Switching lenders where appropriate"],
    sortOrder: 3,
    isPublished: true,
    isFeatured: true,
    formOption: "Mortgage Renewal",
  },
  {
    title: "Refinancing & Debt Consolidation",
    slug: "refinancing",
    shortDescription: "Explore refinancing, home equity access, and debt consolidation options based on your financial situation.",
    description:
      "If you have built equity in your home, refinancing may help you access funds or bring higher-interest debts together. We review your existing commitments and explain the costs and trade-offs so you can decide what is right for you.",
    icon: "Coins",
    imageUrl: "/images/services/refinancing.webp",
    imageAlt: "Couple reviewing refinancing documents at their kitchen table",
    benefits: ["Home equity access", "Mortgage refinancing options", "Debt consolidation review", "Clear explanation of costs and penalties"],
    sortOrder: 4,
    isPublished: true,
    isFeatured: true,
    formOption: "Refinancing",
  },
  {
    title: "Self-Employed Mortgages",
    slug: "self-employed",
    shortDescription: "Mortgage solutions for business owners and individuals with non-traditional income.",
    description:
      "Business owners and commission earners often have income that does not fit a standard pay-stub application. We help you understand how lenders may look at your income and which documentation options may apply to your situation.",
    icon: "BriefcaseBusiness",
    imageUrl: "/images/services/self-employed.webp",
    imageAlt: "Self-employed business owner working on a laptop in a home office",
    benefits: ["Business owners and entrepreneurs", "Commission and non-traditional income", "Alternative documentation, where applicable", "Lender options suited to your profile"],
    sortOrder: 5,
    isPublished: true,
    isFeatured: true,
    formOption: "Self-Employed Mortgage",
  },
  {
    title: "Investment Property Financing",
    slug: "investment-property",
    shortDescription: "Explore financing options for rental and investment properties through institutional lenders.",
    description:
      "Whether you are buying your first rental or adding to a portfolio, we review your plans and help you understand financing options for residential investment properties, including how rental income may be considered.",
    icon: "Building2",
    imageUrl: "/images/services/investment.webp",
    imageAlt: "Modern residential rental apartment building",
    benefits: ["Rental properties", "Residential investment properties", "Institutional lender financing", "Reviewing suitable mortgage structures"],
    sortOrder: 6,
    isPublished: true,
    isFeatured: true,
    formOption: "Investment Property",
  },
  {
    title: "Commercial Mortgages from Banks",
    slug: "commercial-mortgages",
    shortDescription: "Commercial mortgage options through banks, credit unions and other eligible financial institutions.",
    description:
      "Financing a commercial property involves different lenders, documents and criteria than a home. We help you explore commercial mortgage options through banks, credit unions and other eligible financial institutions for buildings, offices and retail plazas. All financing is subject to the lender's requirements.",
    icon: "Landmark",
    imageUrl: "",
    imageAlt: "",
    benefits: ["Commercial mortgages through banks", "Commercial mortgages through credit unions", "Mortgages through other eligible financial institutions", "Financing for commercial buildings, office buildings and retail plazas", "Subject to the lender's requirements"],
    sortOrder: 7,
    isPublished: true,
    isFeatured: true,
    formOption: "Commercial Mortgage",
  },
];

export const DEFAULT_FAQS = [
  {
    question: "How do I get started with a mortgage application?",
    answer:
      "Start by requesting a quote or consultation. We will ask about your goals, income, down payment and timeline, then explain the options that may suit you and the next steps. Submitting an inquiry on this website is not a mortgage application.",
  },
  {
    question: "What is a mortgage pre-approval?",
    answer:
      "A pre-approval is a lender's preliminary review of your financial information that indicates how much you may be able to borrow and may include a rate hold for a limited time. It is not a final approval — the lender will still review the property and your final documents.",
  },
  {
    question: "Can I get a mortgage if I am self-employed?",
    answer:
      "Many self-employed borrowers do qualify for a mortgage. Lenders typically review income through tax documents and business records, and some offer alternative documentation options. Eligibility depends on each lender's requirements and your individual situation.",
  },
  {
    question: "When should I review my mortgage renewal options?",
    answer:
      "It is a good idea to start reviewing your options around four to six months before your term ends. This gives you time to compare offers and, where appropriate, consider switching lenders without rushing.",
  },
  {
    question: "Can refinancing help consolidate debt?",
    answer:
      "Refinancing can allow homeowners with sufficient equity to combine higher-interest debts into their mortgage. It may also involve penalties, legal fees and a longer repayment period, so we review the full picture with you before you decide.",
  },
  {
    question: "Can I finance an investment property?",
    answer:
      "Yes, financing is available for many residential investment and rental properties. Lenders usually require a larger down payment than for a home you live in and will review rental income and your overall finances.",
  },
  {
    question: "What documents might I need for a mortgage application?",
    answer:
      "Lenders commonly ask for photo identification, proof of income (such as pay stubs, an employment letter or tax documents), proof of down payment, and details of existing debts. Please do not send these through the website — we will explain a secure way to provide them if needed.",
  },
];

// Editable page content. Keys appear in the admin "Page Content" editor.
export type ContentField = { key: string; label: string; type: "text" | "textarea" | "image" | "toggle"; default: string | boolean };
export type PageDef = { pageKey: string; label: string; seoTitle: string; seoDescription: string; fields: ContentField[] };

export const PAGE_DEFS: PageDef[] = [
  {
    pageKey: "home",
    label: "Home",
    seoTitle: "Mortgage Connect Canada | Mortgage Agent in Ontario",
    seoDescription: DEFAULT_SETTINGS.defaultSEO.description,
    fields: [
      { key: "heroEyebrow", label: "Hero eyebrow", type: "text", default: "Mortgage Solutions in Ontario" },
      { key: "heroHeadline", label: "Hero headline (wrap gold words in *asterisks*)", type: "textarea", default: "Smart Mortgage Options for *First-Time Buyers, Renewals, and Refinances*" },
      { key: "heroSubheadline", label: "Hero supporting text", type: "textarea", default: "Local mortgage guidance built around your numbers, not bank sales scripts." },
      { key: "heroImage", label: "Hero image (desktop)", type: "image", default: "/images/hero/hero-desktop.webp" },
      { key: "heroImageMobile", label: "Hero image (mobile)", type: "image", default: "/images/hero/hero-mobile.webp" },
      { key: "servicesHeading", label: "Services heading", type: "text", default: "Mortgage Solutions for Every Stage" },
      { key: "servicesIntro", label: "Services intro", type: "textarea", default: "Explore mortgage solutions designed around your financial goals, property plans, and individual circumstances." },
      { key: "aboutHeading", label: "About preview heading", type: "text", default: "Local Mortgage Guidance You Can Trust" },
      { key: "aboutText", label: "About preview text", type: "textarea", default: "Mortgage Connect Canada helps homebuyers, homeowners, and investors explore mortgage solutions through personalized guidance, clear communication, and access to suitable lender options.\n\nOur approach focuses on understanding your financial goals and helping you make informed mortgage decisions." },
      { key: "aboutImage", label: "About preview image", type: "image", default: "/images/about/family-keys.webp" },
      { key: "ctaHeading", label: "Final CTA heading", type: "text", default: "Take the Next Step Toward Your Mortgage Goals" },
      { key: "ctaText", label: "Final CTA text", type: "textarea", default: "Whether you are buying your first home, renewing your mortgage, or exploring refinancing options, Mortgage Connect Canada is here to help." },
      { key: "showWhyChoose", label: "Show 'Why Choose Us'", type: "toggle", default: true },
      { key: "showProcess", label: "Show mortgage process", type: "toggle", default: true },
      { key: "showCalculator", label: "Show calculator", type: "toggle", default: true },
      { key: "showTestimonials", label: "Show testimonials (only when published testimonials exist)", type: "toggle", default: true },
      { key: "showGallery", label: "Show featured gallery images", type: "toggle", default: false },
      { key: "showFaq", label: "Show FAQ", type: "toggle", default: true },
    ],
  },
  {
    pageKey: "about",
    label: "About Us",
    seoTitle: "About Mortgage Connect Canada | Licensed Mortgage Agent in Ontario",
    seoDescription: "Meet Sachin Chadha, Licensed Mortgage Agent Level 1 in Ontario, registered under Pegasus Mortgage Lending Center Inc. Personalized, transparent mortgage guidance.",
    fields: [
      { key: "bannerImage", label: "Banner image", type: "image", default: "/images/banners/about.webp" },
      { key: "agentBio", label: "Agent introduction", type: "textarea", default: "Sachin Chadha works with homebuyers, homeowners and property investors across Ontario to help them understand their mortgage options with clarity. He brings more than 25 years of customer service experience and genuinely loves connecting with people.\n\nEvery file starts with listening — understanding your income, plans and comfort level — before comparing options from suitable lenders. You get straightforward explanations, honest answers about trade-offs and steady communication from first conversation to closing." },
      { key: "agentPhoto", label: "Agent headshot (use the real photo only)", type: "image", default: "/images/about/sachin-headshot.webp" },
      { key: "mission", label: "Mission", type: "textarea", default: "To help individuals, families, and property investors understand their mortgage options and make informed financial decisions." },
      { key: "showGallery", label: "Show gallery", type: "toggle", default: true },
    ],
  },
  {
    pageKey: "services",
    label: "Services",
    seoTitle: "Mortgage Services in Ontario | Purchase, Renewal, Refinance",
    seoDescription: "Home purchase mortgages, first-time homebuyer guidance, renewals and switches, refinancing, self-employed mortgages and investment property financing in Ontario.",
    fields: [
      { key: "bannerImage", label: "Banner image", type: "image", default: "/images/banners/services.webp" },
      { key: "heading", label: "Heading", type: "text", default: "Mortgage Solutions Designed Around You" },
      { key: "intro", label: "Supporting text", type: "text", default: "Explore mortgage options for every stage of homeownership." },
    ],
  },
  {
    pageKey: "testimonials",
    label: "Testimonials",
    seoTitle: "Client Testimonials | Mortgage Connect Canada",
    seoDescription: "Read feedback from clients of Mortgage Connect Canada and share your own experience.",
    fields: [
      { key: "bannerImage", label: "Banner image", type: "image", default: "/images/banners/testimonials.webp" },
      { key: "heading", label: "Heading", type: "text", default: "Client Experiences" },
      { key: "intro", label: "Supporting text", type: "text", default: "Feedback from the people we have helped with their mortgage goals." },
      { key: "showSubmitForm", label: "Show testimonial submission form", type: "toggle", default: true },
    ],
  },
  {
    pageKey: "contact",
    label: "Contact",
    seoTitle: "Contact a Mortgage Agent in Ontario | Mortgage Connect Canada",
    seoDescription: "Request a mortgage quote or consultation with Sachin Chadha, Licensed Mortgage Agent in Ontario. Call 647-389-1711.",
    fields: [
      { key: "bannerImage", label: "Banner image", type: "image", default: "/images/banners/contact.webp" },
      { key: "heading", label: "Heading", type: "text", default: "Let's Discuss Your Mortgage Goals" },
      { key: "intro", label: "Supporting text", type: "text", default: "Take the next step toward understanding your mortgage options." },
    ],
  },
];

export const INQUIRY_STATUSES = ["New", "Contacted", "In Progress", "Resolved", "Archived"] as const;
export const CONSULTATION_STATUSES = ["Pending", "Confirmed", "Rescheduled", "Completed", "Cancelled"] as const;
export const UPLOAD_FOLDERS = ["products", "gallery", "pages", "misc"] as const;
export const TIMEZONE = "America/Toronto";
