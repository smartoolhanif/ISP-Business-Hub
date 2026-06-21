import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useGetPublicSettings } from "@workspace/api-client-react";
import { Phone, MessageCircle, MapPin, Mail, Facebook, Wifi } from "lucide-react";
import { Button } from "@/components/ui/button";

export function PublicLayout({ children }: { children: ReactNode }) {
  const { data: settings } = useGetPublicSettings();
  const [location] = useLocation();

  const isCurrent = (path: string) => location === path;

  return (
    <div className="min-h-[100dvh] flex flex-col bg-gray-50">
      {/* Top bar */}
      <div className="bg-primary text-primary-foreground py-2 text-sm">
        <div className="container mx-auto px-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            {settings?.contactNumber && (
              <a href={`tel:${settings.contactNumber}`} className="flex items-center gap-2 hover:opacity-80 transition-opacity">
                <Phone className="w-4 h-4" />
                <span className="hidden sm:inline">{settings.contactNumber}</span>
              </a>
            )}
            {settings?.email && (
              <a href={`mailto:${settings.email}`} className="flex items-center gap-2 hover:opacity-80 transition-opacity">
                <Mail className="w-4 h-4" />
                <span className="hidden sm:inline">{settings.email}</span>
              </a>
            )}
          </div>
          <div className="flex items-center gap-4">
            {settings?.facebookLink && (
              <a href={settings.facebookLink} target="_blank" rel="noopener noreferrer" className="hover:opacity-80 transition-opacity">
                <Facebook className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Main navigation */}
      <header className="bg-white border-b sticky top-0 z-40">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-bold text-xl text-primary hover:opacity-90 transition-opacity">
            {settings?.logo ? (
              <img src={settings.logo} alt={settings?.websiteName || "Logo"} className="h-8 w-auto object-contain" />
            ) : (
              <>
                <Wifi className="w-6 h-6" />
                <span>{settings?.websiteName || "SwiftNet WiFi"}</span>
              </>
            )}
          </Link>
          
          <nav className="hidden md:flex items-center gap-6">
            <Link href="/" className={`text-sm font-medium transition-colors hover:text-primary ${isCurrent("/") ? "text-primary" : "text-gray-600"}`}>Home</Link>
            <Link href="/packages" className={`text-sm font-medium transition-colors hover:text-primary ${isCurrent("/packages") ? "text-primary" : "text-gray-600"}`}>Packages</Link>
            <Link href="/team" className={`text-sm font-medium transition-colors hover:text-primary ${isCurrent("/team") ? "text-primary" : "text-gray-600"}`}>Our Team</Link>
            <Link href="/contact" className={`text-sm font-medium transition-colors hover:text-primary ${isCurrent("/contact") ? "text-primary" : "text-gray-600"}`}>Contact</Link>
          </nav>

          <div className="flex items-center gap-2">
            <Button asChild variant="default" className="hidden sm:flex">
              <Link href="/packages">View Packages</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 py-12">
        <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <Link href="/" className="flex items-center gap-2 font-bold text-xl text-white mb-4">
              <Wifi className="w-6 h-6" />
              <span>{settings?.websiteName || "SwiftNet WiFi"}</span>
            </Link>
            <p className="text-sm text-gray-400 max-w-sm">
              {settings?.aboutText ? settings.aboutText.substring(0, 150) + "..." : "Fast, reliable, and community-oriented internet service provider."}
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-white mb-4">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li><Link href="/" className="hover:text-white transition-colors">Home</Link></li>
              <li><Link href="/packages" className="hover:text-white transition-colors">Packages</Link></li>
              <li><Link href="/team" className="hover:text-white transition-colors">Team</Link></li>
              <li><Link href="/contact" className="hover:text-white transition-colors">Contact</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-white mb-4">Contact Us</h3>
            <ul className="space-y-3 text-sm">
              {settings?.contactNumber && (
                <li className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-gray-400 shrink-0" />
                  <span>{settings.contactNumber}</span>
                </li>
              )}
              {settings?.email && (
                <li className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-gray-400 shrink-0" />
                  <span>{settings.email}</span>
                </li>
              )}
              <li className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-gray-400 shrink-0" />
                <span>Local Support Center</span>
              </li>
            </ul>
          </div>
        </div>
        <div className="container mx-auto px-4 mt-8 pt-8 border-t border-gray-800 text-center text-sm text-gray-500">
          {settings?.footerText || `© ${new Date().getFullYear()} ${settings?.websiteName || "SwiftNet WiFi"}. All rights reserved.`}
        </div>
      </footer>

      {/* Floating Action Buttons */}
      <div className="fixed bottom-6 right-6 flex flex-col gap-3 z-50">
        {settings?.contactNumber && (
          <a
            href={`tel:${settings.contactNumber}`}
            className="bg-primary hover:bg-primary/90 text-white w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-transform hover:scale-105"
            aria-label="Call Us"
          >
            <Phone className="w-6 h-6" />
          </a>
        )}
        {settings?.whatsappNumber && (
          <a
            href={`https://wa.me/${settings.whatsappNumber.replace(/[^0-9]/g, '')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-[#25D366] hover:bg-[#20bd5a] text-white w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-transform hover:scale-105"
            aria-label="WhatsApp"
          >
            <MessageCircle className="w-6 h-6" />
          </a>
        )}
      </div>
    </div>
  );
}
