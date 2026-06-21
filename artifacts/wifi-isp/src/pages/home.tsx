import { Link } from "wouter";
import { useGetPublicSettings, useListPublicPackages } from "@workspace/api-client-react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Phone, MessageCircle, Zap, Shield, Clock, Headphones, Wifi, Globe, CheckCircle } from "lucide-react";

export default function HomePage() {
  const { data: settings } = useGetPublicSettings();
  const { data: packages } = useListPublicPackages();

  const whatsappUrl = settings?.whatsappNumber
    ? `https://wa.me/${settings.whatsappNumber.replace(/[^0-9]/g, "")}?text=Hello,%20I%27m%20interested%20in%20your%20internet%20packages.`
    : "#";

  const features = [
    { icon: Zap, title: "Lightning Fast Speeds", desc: "Experience blazing-fast internet with speeds up to 250 Mbps. Stream, game, and work without interruption." },
    { icon: Shield, title: "99.9% Uptime Guarantee", desc: "Our robust network infrastructure ensures your connection stays stable when you need it most." },
    { icon: Clock, title: "24/7 Availability", desc: "Our network operates around the clock so you're always connected, day or night." },
    { icon: Headphones, title: "Local Support Team", desc: "Real people, real help. Our local technicians are just a call away and arrive fast." },
    { icon: Globe, title: "No Data Caps", desc: "Browse, stream, and download as much as you want. No throttling, no hidden limits." },
    { icon: Wifi, title: "Easy Setup", desc: "We handle everything — from installation to configuration. You just connect and go." },
  ];

  return (
    <PublicLayout>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2260%22%20height%3D%2260%22%20viewBox%3D%220%200%2060%2060%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cg%20fill%3D%22none%22%20fill-rule%3D%22evenodd%22%3E%3Cg%20fill%3D%22%23ffffff%22%20fill-opacity%3D%220.04%22%3E%3Cpath%20d%3D%22M36%2034v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6%2034v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6%204V0H4v4H0v2h4v4h2V6h4V4H6z%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3C%2Fsvg%3E')] opacity-30" />
        <div className="relative container mx-auto px-4 py-24 md:py-36 max-w-5xl">
          <div className="flex items-center gap-2 mb-6">
            <span className="bg-blue-500/20 text-blue-300 text-xs font-semibold px-3 py-1 rounded-full border border-blue-500/30">
              Trusted by 10,000+ households
            </span>
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold leading-tight mb-6">
            Internet That
            <br />
            <span className="text-blue-400">Just Works.</span>
          </h1>
          <p className="text-lg md:text-xl text-slate-300 max-w-2xl mb-10 leading-relaxed">
            {settings?.aboutText
              ? settings.aboutText.split(".")[0] + "."
              : "SwiftNet WiFi delivers fast, reliable broadband to homes and small businesses. No contracts, no surprises — just the internet you deserve."}
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <Button asChild size="lg" className="bg-blue-500 hover:bg-blue-600 text-white text-base px-8 h-12">
              <Link href="/packages">See Our Packages</Link>
            </Button>
            {settings?.whatsappNumber && (
              <Button asChild size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 text-base px-8 h-12">
                <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2">
                  <MessageCircle className="w-5 h-5" />
                  WhatsApp Us
                </a>
              </Button>
            )}
          </div>
          <div className="mt-16 grid grid-cols-3 gap-8 max-w-md">
            <div>
              <div className="text-3xl font-bold text-white">250<span className="text-blue-400">Mbps</span></div>
              <div className="text-sm text-slate-400 mt-1">Max Speed</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-white">99.9<span className="text-blue-400">%</span></div>
              <div className="text-sm text-slate-400 mt-1">Uptime</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-white">24<span className="text-blue-400">/7</span></div>
              <div className="text-sm text-slate-400 mt-1">Support</div>
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      {settings?.aboutText && (
        <section className="py-20 bg-white">
          <div className="container mx-auto px-4 max-w-5xl">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-3">About Us</p>
                <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-6">Your Local Internet Partner</h2>
                <p className="text-slate-600 leading-relaxed text-lg">{settings.aboutText}</p>
                <div className="mt-8 flex gap-6">
                  <div className="flex items-center gap-2 text-slate-700">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    <span className="text-sm font-medium">No contracts required</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-700">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    <span className="text-sm font-medium">Local technicians</span>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-blue-50 rounded-2xl p-6 text-center">
                  <div className="text-4xl font-bold text-primary">10K+</div>
                  <div className="text-sm text-slate-500 mt-1">Happy Customers</div>
                </div>
                <div className="bg-blue-50 rounded-2xl p-6 text-center">
                  <div className="text-4xl font-bold text-primary">9+</div>
                  <div className="text-sm text-slate-500 mt-1">Years of Service</div>
                </div>
                <div className="bg-blue-50 rounded-2xl p-6 text-center">
                  <div className="text-4xl font-bold text-primary">50+</div>
                  <div className="text-sm text-slate-500 mt-1">Coverage Areas</div>
                </div>
                <div className="bg-blue-50 rounded-2xl p-6 text-center">
                  <div className="text-4xl font-bold text-primary">24/7</div>
                  <div className="text-sm text-slate-500 mt-1">Tech Support</div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Why Choose Us */}
      <section className="py-20 bg-slate-50">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="text-center mb-14">
            <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-3">Why Choose SwiftNet</p>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900">Built for the Way You Live Online</h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <Card key={f.title} className="border-0 shadow-sm hover:shadow-md transition-shadow bg-white">
                  <CardContent className="p-6">
                    <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-4">
                      <Icon className="w-6 h-6 text-primary" />
                    </div>
                    <h3 className="font-semibold text-slate-900 text-lg mb-2">{f.title}</h3>
                    <p className="text-slate-500 text-sm leading-relaxed">{f.desc}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Packages Preview */}
      {packages && packages.length > 0 && (
        <section className="py-20 bg-white">
          <div className="container mx-auto px-4 max-w-5xl">
            <div className="text-center mb-12">
              <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-3">Internet Plans</p>
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Simple, Transparent Pricing</h2>
              <p className="text-slate-500">No hidden fees. No contracts. Just fast internet at a fair price.</p>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {packages.slice(0, 3).map((pkg, i) => (
                <Card key={pkg.id} className={`relative overflow-hidden ${i === 1 ? "border-2 border-primary shadow-lg" : "border shadow-sm"}`}>
                  {i === 1 && (
                    <div className="absolute top-0 left-0 right-0 bg-primary text-white text-xs text-center py-1.5 font-semibold">
                      Most Popular
                    </div>
                  )}
                  <CardContent className={`p-6 ${i === 1 ? "pt-10" : "pt-6"}`}>
                    <h3 className="font-bold text-lg text-slate-900">{pkg.packageName}</h3>
                    <div className="my-3">
                      <span className="text-3xl font-extrabold text-primary">${pkg.price}</span>
                      <span className="text-slate-400 text-sm">/month</span>
                    </div>
                    <div className="inline-flex items-center gap-1.5 bg-blue-50 text-blue-700 text-sm font-semibold px-3 py-1 rounded-full mb-4">
                      <Zap className="w-3.5 h-3.5" />
                      {pkg.speed}
                    </div>
                    {pkg.description && <p className="text-sm text-slate-500 mb-4">{pkg.description}</p>}
                    <div className="text-xs text-slate-400 mb-4">Installation: ${pkg.installationCharge}</div>
                    <Button
                      asChild
                      className="w-full"
                      variant={i === 1 ? "default" : "outline"}
                    >
                      <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                        Order Now
                      </a>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
            <div className="text-center mt-8">
              <Button asChild variant="outline" size="lg">
                <Link href="/packages">View All Packages</Link>
              </Button>
            </div>
          </div>
        </section>
      )}

      {/* Contact / CTA Section */}
      <section className="py-20 bg-gradient-to-br from-blue-600 to-blue-800 text-white">
        <div className="container mx-auto px-4 max-w-4xl text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to Get Connected?</h2>
          <p className="text-blue-100 text-lg mb-10 max-w-xl mx-auto">
            Contact us today and get connected in as little as 24 hours. Our team handles the entire setup.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {settings?.contactNumber && (
              <Button asChild size="lg" variant="secondary" className="gap-2 h-12 px-8 text-base">
                <a href={`tel:${settings.contactNumber}`}>
                  <Phone className="w-5 h-5" />
                  Call {settings.contactNumber}
                </a>
              </Button>
            )}
            {settings?.whatsappNumber && (
              <Button asChild size="lg" className="bg-[#25D366] hover:bg-[#20bd5a] text-white gap-2 h-12 px-8 text-base">
                <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                  <MessageCircle className="w-5 h-5" />
                  WhatsApp Us
                </a>
              </Button>
            )}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
