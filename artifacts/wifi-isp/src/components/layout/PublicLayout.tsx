import { ReactNode, useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useGetPublicSettings } from "@workspace/api-client-react";
import { Phone, MessageCircle, Mail, Facebook, Wifi, Menu, X, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ChatWidget } from "@/components/ChatWidget";

export function PublicLayout({ children }: { children: ReactNode }) {
  const { data: settings } = useGetPublicSettings();
  const [location] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 10);
      setShowTop(window.scrollY > 400);
    };
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => { setMobileOpen(false); }, [location]);

  const isCurrent = (path: string) => location === path;

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/packages", label: "Packages" },
    { href: "/team", label: "Our Team" },
    { href: "/contact", label: "Contact" },
  ];

  const whatsappUrl = settings?.whatsappNumber
    ? `https://wa.me/${settings.whatsappNumber.replace(/[^0-9]/g, "")}`
    : "#";

  return (
    <div className="min-h-[100dvh] flex flex-col bg-gray-50">
      {/* Top bar */}
      <div className="bg-primary text-primary-foreground py-2 text-sm hidden md:block">
        <div className="container mx-auto px-4 flex justify-between items-center">
          <div className="flex items-center gap-5">
            {settings?.contactNumber && (
              <a href={`tel:${settings.contactNumber}`} className="flex items-center gap-1.5 hover:opacity-80 transition-opacity">
                <Phone className="w-3.5 h-3.5" />
                <span>{settings.contactNumber}</span>
              </a>
            )}
            {settings?.email && (
              <a href={`mailto:${settings.email}`} className="flex items-center gap-1.5 hover:opacity-80 transition-opacity">
                <Mail className="w-3.5 h-3.5" />
                <span>{settings.email}</span>
              </a>
            )}
          </div>
          <div className="flex items-center gap-3">
            {settings?.facebookLink && (
              <a href={settings.facebookLink} target="_blank" rel="noopener noreferrer" className="hover:opacity-80 transition-opacity">
                <Facebook className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Main navigation */}
      <header className={`bg-white sticky top-0 z-40 transition-shadow ${scrolled ? "shadow-md" : "border-b"}`}>
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-bold text-xl text-primary hover:opacity-90 transition-opacity shrink-0">
            {settings?.logo ? (
              <img src={settings.logo} alt={settings?.websiteName || "Logo"} className="h-8 w-auto object-contain" />
            ) : (
              <>
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <Wifi className="w-5 h-5 text-white" />
                </div>
                <span>{settings?.websiteName || "SwiftNet WiFi"}</span>
              </>
            )}
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${isCurrent(l.href) ? "text-primary bg-primary/8" : "text-gray-600 hover:text-primary hover:bg-gray-100"}`}
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Button asChild variant="default" className="hidden sm:flex gap-2 text-sm" size="sm">
              <Link href="/packages">View Packages</Link>
            </Button>
            {/* Hamburger */}
            <button
              className="md:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="md:hidden border-t bg-white shadow-lg animate-in slide-in-from-top-2 duration-200">
            <div className="container mx-auto px-4 py-3 space-y-1">
              {navLinks.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className={`flex items-center px-4 py-3 rounded-xl text-base font-medium transition-colors ${isCurrent(l.href) ? "text-primary bg-primary/8 font-semibold" : "text-gray-700 hover:bg-gray-50"}`}
                >
                  {l.label}
                </Link>
              ))}
              <div className="pt-2 pb-1 border-t mt-2 flex flex-col gap-2">
                {settings?.contactNumber && (
                  <a href={`tel:${settings.contactNumber}`} className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary/8 text-primary font-medium text-sm">
                    <Phone className="w-4 h-4" />
                    {settings.contactNumber}
                  </a>
                )}
                {settings?.whatsappNumber && (
                  <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#25D366]/10 text-[#25D366] font-medium text-sm">
                    <MessageCircle className="w-4 h-4" />
                    WhatsApp Us
                  </a>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Main content */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="bg-slate-950 text-slate-300 pt-14 pb-8">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
            <div className="md:col-span-2">
              <Link href="/" className="flex items-center gap-2 font-bold text-xl text-white mb-4">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <Wifi className="w-5 h-5 text-white" />
                </div>
                <span>{settings?.websiteName || "SwiftNet WiFi"}</span>
              </Link>
              <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
                {settings?.aboutText ? settings.aboutText.substring(0, 160) + "..." : "Fast, reliable, and community-oriented internet service provider."}
              </p>
              <div className="flex gap-3 mt-5">
                {settings?.facebookLink && (
                  <a href={settings.facebookLink} target="_blank" rel="noopener noreferrer" className="w-9 h-9 bg-slate-800 hover:bg-primary rounded-lg flex items-center justify-center transition-colors">
                    <Facebook className="w-4 h-4" />
                  </a>
                )}
                {settings?.whatsappNumber && (
                  <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="w-9 h-9 bg-slate-800 hover:bg-[#25D366] rounded-lg flex items-center justify-center transition-colors">
                    <MessageCircle className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">Quick Links</h3>
              <ul className="space-y-2.5 text-sm">
                {navLinks.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="hover:text-white transition-colors flex items-center gap-1.5 group">
                      <span className="w-1 h-1 rounded-full bg-primary/60 group-hover:bg-primary transition-colors" />
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">Contact</h3>
              <ul className="space-y-3 text-sm">
                {settings?.contactNumber && (
                  <li className="flex items-center gap-2.5">
                    <Phone className="w-4 h-4 text-primary shrink-0" />
                    <a href={`tel:${settings.contactNumber}`} className="hover:text-white transition-colors">{settings.contactNumber}</a>
                  </li>
                )}
                {settings?.email && (
                  <li className="flex items-center gap-2.5">
                    <Mail className="w-4 h-4 text-primary shrink-0" />
                    <a href={`mailto:${settings.email}`} className="hover:text-white transition-colors break-all">{settings.email}</a>
                  </li>
                )}
              </ul>
            </div>
          </div>

          <div className="border-t border-slate-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
            <span>{settings?.footerText || `© ${new Date().getFullYear()} ${settings?.websiteName || "SwiftNet WiFi"}. All rights reserved.`}</span>
            <Link href="/admin/login" className="hover:text-slate-300 transition-colors">Admin</Link>
          </div>
        </div>
      </footer>

      {/* Live Chat Widget */}
      <ChatWidget />

      {/* Floating Action Buttons */}
      <div className="fixed bottom-6 right-4 flex flex-col gap-3 z-50">
        {showTop && (
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="bg-slate-700 hover:bg-slate-600 text-white w-11 h-11 rounded-full flex items-center justify-center shadow-lg transition-all hover:scale-105"
            aria-label="Scroll to top"
          >
            <ChevronUp className="w-5 h-5" />
          </button>
        )}
        {settings?.whatsappNumber && (
          <a
            href={`${whatsappUrl}?text=Hello,%20I%27m%20interested%20in%20your%20internet%20packages.`}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-[#25D366] hover:bg-[#20bd5a] text-white w-14 h-14 rounded-full flex items-center justify-center shadow-xl transition-all hover:scale-105"
            aria-label="WhatsApp"
          >
            <MessageCircle className="w-7 h-7" />
          </a>
        )}
        {settings?.contactNumber && (
          <a
            href={`tel:${settings.contactNumber}`}
            className="bg-primary hover:bg-primary/90 text-white w-14 h-14 rounded-full flex items-center justify-center shadow-xl transition-all hover:scale-105"
            aria-label="Call Us"
          >
            <Phone className="w-6 h-6" />
          </a>
        )}
      </div>
    </div>
  );
}
