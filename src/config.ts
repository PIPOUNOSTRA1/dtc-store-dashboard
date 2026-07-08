export interface SiteConfig {
  language: string
  siteTitle: string
  siteDescription: string
}

export interface NavLink {
  label: string
  targetId: string
}

export interface NavigationConfig {
  brandMark: string
  links: NavLink[]
}

export interface HeroConfig {
  wordmarkText: string
  eyebrow: string
  titleLine1: string
  titleLine2: string
  descriptionLine1: string
  descriptionLine2: string
  ctaText: string
  ctaTargetId: string
}

export interface PhilosophyConfig {
  eyebrow: string
  title: string
  body: string
  rollingWords: string[]
}

export interface ProjectMeta {
  label: string
  value: string
}

export interface ProjectData {
  id: string
  title: string
  location: string
  year: string
  image: string
  subtitle: string
  meta: ProjectMeta[]
  paragraphs: string[]
}

export interface GalleryConfig {
  sectionLabel: string
  title: string
  projects: ProjectData[]
}

export interface MediumItem {
  cn: string
  en: string
  description: string
}

export interface MediumsConfig {
  sectionLabel: string
  items: MediumItem[]
}

export interface FooterEntry {
  text: string
  href?: string
}

export interface FooterColumn {
  heading: string
  entries: FooterEntry[]
}

export interface FooterConfig {
  visionText: string
  brandName: string
  columns: FooterColumn[]
  copyright: string
  videoPath: string
}

export interface ProjectDetailConfig {
  backLabel: string
}

// ─── NAWABEAUTY Brand Configuration ─────────────────────────────────────────

export const siteConfig: SiteConfig = {
  language: "en",
  siteTitle: "NAWABEAUTY | Premium Hair Care | KSA",
  siteDescription: "Luxury hair care products made for the modern Saudi woman. Nourishing oils, keratin masks, growth serums & more. Free delivery across KSA. Shop NAWAB now.",
}

export const navigationConfig: NavigationConfig = {
  brandMark: "NB",
  links: [
    { label: "Shop", targetId: "gallery" },
    { label: "About", targetId: "philosophy" },
    { label: "Why Us", targetId: "mediums" },
    { label: "Contact", targetId: "footer" },
  ],
}

export const heroConfig: HeroConfig = {
  wordmarkText: "NAWAB\nBEAUTY",
  eyebrow: "PREMIUM HAIR CARE / MADE IN KSA",
  titleLine1: "Silky Hair",
  titleLine2: "Starts Here",
  descriptionLine1: "Luxury formulas crafted for the harsh Middle Eastern climate.",
  descriptionLine2: "Argan oil, keratin & growth science — delivered to your door.",
  ctaText: "Shop Now",
  ctaTargetId: "gallery",
}

export const philosophyConfig: PhilosophyConfig = {
  eyebrow: "OUR PHILOSOPHY",
  title: "Rooted in Beauty",
  body: "NAWABEAUTY was born from a simple belief: every woman deserves salon-quality hair care at home. We combine ancient Arabian beauty secrets with modern science to create products that truly transform your hair.",
  rollingWords: ["STRENGTH", "SHINE", "GROWTH", "SILK", "ROYAL", "BEAUTY"],
}

// Products mapped to gallery format for the showcase
export const galleryConfig: GalleryConfig = {
  sectionLabel: "FEATURED PRODUCTS / 004",
  title: "The Collection",
  projects: [
    {
      id: "nourishing-hair-oil",
      title: "Hair Oil",
      location: "60ML",
      year: "149 SAR",
      image: "images/product-hair-oil.jpg",
      subtitle: "Luxurious argan blend for silky, frizz-free hair",
      meta: [
        { label: "SIZE", value: "60ml Dropper" },
        { label: "KEY", value: "Moroccan Argan" },
        { label: "TYPE", value: "All Hair Types" },
        { label: "MADE", value: "KSA Formulated" },
      ],
      paragraphs: [
        "Our signature Nourishing Hair Oil is a luxurious blend of pure Moroccan Argan Oil, Sweet Almond Oil, and Vitamin E. Specially formulated for the harsh Middle Eastern climate, this lightweight elixir penetrates deep into hair follicles to repair damage, reduce frizz, and restore natural shine.",
        "Use 2-3 drops on damp or dry hair, focusing on mid-lengths and ends. For an intensive overnight treatment, apply generously and wash out in the morning. Visible results within just 2 weeks of daily use.",
        "Free from sulfates, parabens, and silicones. Cruelty-free and vegan-friendly. Each bottle is crafted in small batches to ensure the highest quality.",
      ],
    },
    {
      id: "keratin-repair-hair-mask",
      title: "Hair Mask",
      location: "250ML",
      year: "189 SAR",
      image: "images/product-hair-mask.jpg",
      subtitle: "Deep keratin treatment for damaged, brittle hair",
      meta: [
        { label: "SIZE", value: "250ml Jar" },
        { label: "KEY", value: "Hydrolyzed Keratin" },
        { label: "TYPE", value: "Damaged Hair" },
        { label: "MADE", value: "KSA Formulated" },
      ],
      paragraphs: [
        "Intensive Keratin Repair Hair Mask delivers salon-quality treatment in the comfort of your home. Infused with hydrolyzed keratin, shea butter, and silk proteins, this rich mask reconstructs damaged hair fibers from within.",
        "After shampooing, apply generously to wet hair and leave for 10-15 minutes. Rinse thoroughly. Use 1-2 times per week for optimal results. Ideal for heat-damaged, brittle, or chemically treated hair.",
        "Experience smoother, stronger, and more manageable hair after just one use. Our customers in Riyadh, Jeddah, and Dammam swear by its transformative effects.",
      ],
    },
    {
      id: "hair-growth-serum",
      title: "Growth Serum",
      location: "30ML",
      year: "219 SAR",
      image: "images/product-serum.jpg",
      subtitle: "Stimulates growth & reduces hair fall naturally",
      meta: [
        { label: "SIZE", value: "30ml Dropper" },
        { label: "KEY", value: "Redensyl + Biotin" },
        { label: "TYPE", value: "Thinning Hair" },
        { label: "MADE", value: "KSA Formulated" },
      ],
      paragraphs: [
        "Advanced Hair Growth Serum featuring Redensyl, Biotin, and Caffeine — the gold standard in hair science. This lightweight, non-greasy formula stimulates dormant hair follicles and promotes new growth.",
        "Apply 1ml directly to scalp using the precision dropper. Massage gently for 2-3 minutes. Do not rinse. Use twice daily — morning and evening — for maximum effectiveness.",
        "Clinically inspired ingredients work synergistically to give you thicker, fuller hair within 90 days of consistent use. Say goodbye to hair fall and hello to confidence.",
      ],
    },
    {
      id: "argan-oil-shampoo",
      title: "Shampoo",
      location: "300ML",
      year: "129 SAR",
      image: "images/product-shampoo.jpg",
      subtitle: "Sulfate-free cleansing with organic argan oil",
      meta: [
        { label: "SIZE", value: "300ml Pump" },
        { label: "KEY", value: "Organic Argan" },
        { label: "TYPE", value: "Daily Use" },
        { label: "MADE", value: "KSA Formulated" },
      ],
      paragraphs: [
        "Sulfate-free Argan Oil Shampoo gently cleanses while preserving your hair's natural moisture barrier. Enriched with organic argan oil, aloe vera, and pro-vitamin B5 for luxurious daily care.",
        "Wet hair thoroughly and apply a generous amount. Massage into scalp to create a rich lather. Rinse well. Follow with NAWAB Keratin Repair Hair Mask for the ultimate hair care ritual.",
        "Leaves hair feeling clean, soft, and incredibly manageable. Perfect for daily use and safe for color-treated hair. The subtle, sophisticated fragrance lingers beautifully.",
      ],
    },
  ],
}

export const mediumsConfig: MediumsConfig = {
  sectionLabel: "WHY NAWAB",
  items: [
    {
      cn: "KSA",
      en: "MADE FOR KSA",
      description: "Formulated specifically for the harsh Middle Eastern climate. Our products protect against heat, humidity, and hard water damage that Saudi women face daily.",
    },
    {
      cn: "CLEAN",
      en: "CLEAN BEAUTY",
      description: "No sulfates, no parabens, no silicones, no cruelty. Just pure, effective ingredients that nourish your hair from root to tip without compromise.",
    },
    {
      cn: "FAST",
      en: "FAST DELIVERY",
      description: "Free shipping across all KSA cities — Riyadh, Jeddah, Dammam, Mecca, Medina & beyond. Cash on delivery available. Your order arrives in 2-5 business days.",
    },
    {
      cn: "REAL",
      en: "REAL RESULTS",
      description: "Thousands of Saudi women have transformed their hair with NAWAB. 94% saw visible improvement within 30 days. Join the NAWAB beauty movement today.",
    },
  ],
}

export const footerConfig: FooterConfig = {
  visionText:
    "NAWABEAUTY envisions a world where every Saudi woman can achieve salon-worthy hair from the comfort of her home. We are committed to crafting premium, clean beauty products that honor our Arabian heritage while embracing cutting-edge hair science. Beauty is not a luxury — it is your birthright.",
  brandName: "NAWAB",
  columns: [
    {
      heading: "SHOP",
      entries: [
        { text: "Hair Oil", href: "/product/nourishing-hair-oil" },
        { text: "Hair Mask", href: "/product/keratin-repair-hair-mask" },
        { text: "Growth Serum", href: "/product/hair-growth-serum" },
        { text: "Shampoo", href: "/product/argan-oil-shampoo" },
      ],
    },
    {
      heading: "SUPPORT",
      entries: [
        { text: "WhatsApp: +966 50 000 0000", href: "https://wa.me/966500000000" },
        { text: "Email: hello@nawabeauty.shop" },
        { text: "Delivery: 2-5 Business Days" },
        { text: "Free Shipping All Over KSA" },
      ],
    },
    {
      heading: "FOLLOW",
      entries: [
        { text: "Instagram", href: "https://instagram.com/nawabeauty" },
        { text: "TikTok", href: "https://tiktok.com/@nawabeauty" },
        { text: "Snapchat", href: "https://snapchat.com/add/nawabeauty" },
      ],
    },
  ],
  copyright: "NAWABEAUTY.SHOP All Rights Reserved.",
  videoPath: "",
}

export const projectDetailConfig: ProjectDetailConfig = {
  backLabel: "Back",
}

export function getProjectById(id: string): ProjectData | undefined {
  return galleryConfig.projects.find((p) => p.id === id)
}
