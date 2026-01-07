import Link from 'next/link'
import { Sparkles, ArrowRight, Instagram, Facebook, Twitter, Youtube } from 'lucide-react'
import { footerLinks, socialLinks, siteConfig } from '@/config/site'

const socialIcons = {
  instagram: Instagram,
  facebook: Facebook,
  twitter: Twitter,
  youtube: Youtube,
}

export function SiteFooter() {
  return (
    <footer className="bg-text-main dark:bg-background-dark text-white relative overflow-hidden border-t border-gray-200 dark:border-border-dark">
      {/* Newsletter Section */}
      <div className="border-b border-white/10">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12 py-16 lg:py-20">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
            <div className="text-center lg:text-left">
              <h3 className="font-serif text-2xl lg:text-3xl mb-2">Join our community</h3>
              <p className="text-gray-400 text-sm lg:text-base">
                Subscribe for exclusive offers, new arrivals & style inspiration.
              </p>
            </div>
            <form className="flex w-full max-w-md">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 bg-white/5 border border-white/20 rounded-l-full px-6 py-3 text-white placeholder:text-gray-500 focus:outline-none focus:border-primary transition-colors"
              />
              <button
                type="submit"
                className="bg-primary hover:bg-primary-soft text-white px-6 py-3 rounded-r-full font-medium transition-colors flex items-center gap-2 group"
              >
                Subscribe
                <ArrowRight className="size-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-2">
            <Link href="/user/home" className="flex items-center gap-2 mb-6">
              <Sparkles className="text-primary size-7" />
              <span className="font-serif text-2xl">{siteConfig.name}</span>
            </Link>
            <p className="text-gray-400 text-sm leading-relaxed mb-6 max-w-sm">
              {siteConfig.description}
            </p>
            
            {/* Social Links */}
            <div className="flex items-center gap-4">
              {socialLinks.map((social) => {
                const Icon = socialIcons[social.icon as keyof typeof socialIcons]
                return (
                  <a
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-full bg-white/5 hover:bg-primary flex items-center justify-center transition-colors"
                    aria-label={social.name}
                  >
                    <Icon className="size-5" />
                  </a>
                )
              })}
            </div>
          </div>

          {/* Shop Links */}
          <div>
            <h4 className="font-medium uppercase tracking-wider text-sm mb-5">Shop</h4>
            <ul className="space-y-3">
              {footerLinks.shop.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-gray-400 hover:text-white text-sm transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Care */}
          <div>
            <h4 className="font-medium uppercase tracking-wider text-sm mb-5">Customer Care</h4>
            <ul className="space-y-3">
              {footerLinks.customerCare.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-gray-400 hover:text-white text-sm transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="font-medium uppercase tracking-wider text-sm mb-5">Legal</h4>
            <ul className="space-y-3">
              {footerLinks.legal.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-gray-400 hover:text-white text-sm transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/10">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12 py-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-gray-400">
            <p>© {new Date().getFullYear()} {siteConfig.name}. All rights reserved.</p>
            <div className="flex items-center gap-4">
              {/* Payment Icons */}
              <div className="flex items-center gap-3">
                <span className="text-xs uppercase tracking-wider">We accept</span>
                <div className="flex items-center gap-2">
                  <div className="w-10 h-6 bg-white/10 rounded flex items-center justify-center text-[10px] font-bold">VISA</div>
                  <div className="w-10 h-6 bg-white/10 rounded flex items-center justify-center text-[10px] font-bold">MC</div>
                  <div className="w-10 h-6 bg-white/10 rounded flex items-center justify-center text-[10px] font-bold">AMEX</div>
                  <div className="w-10 h-6 bg-white/10 rounded flex items-center justify-center text-[10px] font-bold">PP</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
