// Site configuration - Dynamic navbar and footer links
// Update these to change navigation without touching components

export const siteConfig = {
  name: "Gazelle",
  description: "Refined Luxury Feminine Fashion",
  url: "https://gazelle.com",
}

export interface NavLink {
  label: string
  href: string
  highlight?: boolean
  badge?: string
  children?: NavLink[]
}

export interface Category {
  name: string
  href: string
  image: string
}

// Main navigation links - easily configurable
export const mainNavLinks: NavLink[] = [
  {
    label: "Home",
    href: "/user/home",
  },
  {
    label: "Shop",
    href: "/user/shop",
  },
  {
    label: "Collections",
    href: "/user/collections",
  },
  {
    label: "Categories",
    href: "/user/categories",
    // Children will be fetched dynamically from backend
    children: [],
  },
  {
    label: "New In",
    href: "/user/new-arrivals",
    badge: "New",
  },
  {
    label: "Sale",
    href: "/user/sale",
    highlight: true,
  },
]

// Categories for homepage
export const categories: Category[] = [
  {
    name: "Dresses",
    href: "/user/clothing/dresses",
    image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=1983&auto=format&fit=crop",
  },
  {
    name: "Tops & Blouses",
    href: "/user/clothing/tops",
    image: "https://images.unsplash.com/photo-1564257631407-4deb1f99d992?q=80&w=1974&auto=format&fit=crop",
  },
  {
    name: "Trousers",
    href: "/user/clothing/trousers",
    image: "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?q=80&w=1980&auto=format&fit=crop",
  },
  {
    name: "Accessories",
    href: "/user/accessories",
    image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?q=80&w=1935&auto=format&fit=crop",
  },
]

// Footer links
export const footerLinks = {
  shop: [
    { label: "New Arrivals", href: "/user/new-arrivals" },
    { label: "Best Sellers", href: "/user/best-sellers" },
    { label: "Dresses", href: "/user/clothing/dresses" },
    { label: "Accessories", href: "/user/accessories" },
    { label: "Sale", href: "/user/sale" },
  ],
  customerCare: [
    { label: "Contact Us", href: "/user/contact" },
    { label: "Shipping & Returns", href: "/user/shipping" },
    { label: "Size Guide", href: "/user/size-guide" },
    { label: "FAQ", href: "/user/faq" },
    { label: "Track Order", href: "/user/track-order" },
  ],
  legal: [
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms of Service", href: "/terms" },
    { label: "Cookie Policy", href: "/cookies" },
  ],
}

// Social links
export const socialLinks = [
  { name: "Instagram", href: "https://instagram.com/gazellefashion", icon: "instagram" },
  { name: "Facebook", href: "https://facebook.com/gazellefashion", icon: "facebook" },
  { name: "Twitter", href: "https://twitter.com/gazellefashion", icon: "twitter" },
]
