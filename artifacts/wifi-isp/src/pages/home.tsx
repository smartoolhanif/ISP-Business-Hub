import { Link } from "wouter";
import { useGetPublicSettings, useListPublicPackages } from "@workspace/api-client-react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Phone, MessageCircle, Zap, Shield, Clock, Headphones,
  Wifi, Globe, CheckCircle, Star, ArrowRight, PhoneCall,
  Settings, Truck,
} from "lucide-react";

const TAKA = "৳";

const TESTIMONIALS = [
  { name: "Rahim Uddin", location: "Mirpur, Dhaka", rating: 5, text: "SwiftNet is the best! I switched from my old ISP and the difference is night and day. No disconnections during work calls anymore." },
  { name: "Fatema Begum", location: "Uttara, Dhaka", rating: 5, text: "Excellent service and very fast installation. The team was professional and set everything up perfectly. Highly recommend!" },
  { name: "Karim Hossain", location: "Dhanmondi, Dhaka", rating: 5, text: "I've been using SwiftNet for 2 years and never had a major issue. Their support team responds quickly whenever I need help." },
  { name: "Nasrin Akter", location: "Gulshan, Dhaka", rating: 4, text: "Great speeds for the price. The 100Mbps plan handles all my family's streaming and gaming without any lag. Very satisfied." },
];

const FAQS = [
  { q: "How long does installation take?", a: "Our technicians typically complete installation within 2–4 hours. We'll call you the day before to confirm the exact time window." },
  { q: "Is there a contract or lock-in period?", a: "No contracts, no lock-in! Our plans are monthly. You can upgrade, downgrade, or cancel any time without penalty fees." },
  { q: "What areas do you cover?", a: "We cover most neighborhoods in the city. WhatsApp or call us with your address and we'll confirm coverage instantly." },
  { q: "What happens if my internet goes down?", a: "Call or WhatsApp our 24/7 support line. For hardware issues, we dispatch a technician within 4 hours during business hours." },
  { q: "Can I keep my current router?", a: "Yes! Our service works with most routers. We also provide a high-quality router during installation free of charge." },
  { q: "Is there a data limit?", a: "Absolutely not. All our plans come with unlimited data — no throttling, no caps, no surprise bills." },
];

const HOW_IT_WORKS = [
  { icon: PhoneCall, step: "1", title: "Choose a Plan", desc: "Browse our packages and pick the speed that fits your household or business. Call or WhatsApp us to order." },
  { icon: Truck, step: "2", title: "We Install", desc: "Our certified technician visits your location and sets up everything. Installation usually takes 2–4 hours." },
  { icon: Wifi, step: "3", title: "Get Connected", desc: "Start enjoying fast, reliable internet immediately. Our support team is available 24/7 if you need anything." },
];

export default function HomePage() {
  const { data: settings } = useGetPublicSettings();
  const { data: packages } = useListPublicPackages();

  const whatsappBase = settings?.whatsappNumber
    ? `https://wa.me/${settings.whatsappNumber.replace(/[^0-9]/g, "")}`
    : "#";

  const features = [
    { icon: Zap, title: "Lightning Fast Speeds", desc: "Speeds up to 250 Mbps. Stream 4K, game online, and video call — all at the same time." },
    { icon: Shield, title: "99.9% Uptime Guarantee", desc: "Our robust fibre-backed network keeps you connected when you need it most." },
    { icon: Clock, title: "24/7 Availability", desc: "Our network runs round the clock. No scheduled downtime, ever." },
    { icon: Headphones, title: "Local Support Team", desc: "Real people, real help. Local technicians who arrive fast and fix it right." },
    { icon: Globe, title: "Unlimited Data", desc: "No data caps, no throttling, no hidden limits. Use as much as you need." },
    { icon: Settings, title: "Free Installation", desc: "We handle everything — equipment, cabling, router setup. Zero hassle for you." },
  ];

  return (
    <PublicLayout>
      {/* ─── Hero ─── */}
      <section className="relative bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-[0.07]" style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, white 1px, transparent 0)`,
          backgroundSize: "40px 40px",
        }} />
        <div className="absolute top-1/4 right-0 w-[600px] h-[600px] bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="relative container mx-auto px-4 py-24 md:py-36 max-w-6xl">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <span className="inline-flex items-center gap-2 bg-blue-500/15 text-blue-300 text-xs font-semibold px-3 py-1.5 rounded-full border border-blue-500/25 mb-6">
                <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                Trusted by 10,000+ households
              </span>
              <h1 className="text-4xl md:text-6xl font-extrabold leading-tight mb-5">
                Internet That<br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">Just Works.</span>
              </h1>
              <p className="text-lg text-slate-300 mb-8 leading-relaxed max-w-lg">
                {settings?.aboutText
                  ? settings.aboutText.split(".")[0] + "."
                  : "SwiftNet WiFi delivers fast, reliable broadband to homes and businesses. No contracts, no surprises."}
              </p>
              <div className="flex flex-col sm:flex-row gap-3 mb-10">
                <Button asChild size="lg" className="bg-blue-500 hover:bg-blue-400 text-white h-12 px-8 text-base gap-2">
                  <Link href="/packages">View Packages <ArrowRight className="w-4 h-4" /></Link>
                </Button>
                {settings?.whatsappNumber && (
                  <Button asChild size="lg" variant="outline" className="border-white/20 bg-white/5 text-white hover:bg-white/10 h-12 px-6 text-base gap-2">
                    <a href={`${whatsappBase}?text=Hello, I'd like to know more about your internet plans.`} target="_blank" rel="noopener noreferrer">
                      <MessageCircle className="w-5 h-5" /> WhatsApp Us
                    </a>
                  </Button>
                )}
              </div>
              <div className="grid grid-cols-3 gap-6 border-t border-white/10 pt-8">
                {[{ val: "250Mbps", lbl: "Max Speed" }, { val: "99.9%", lbl: "Uptime" }, { val: "24/7", lbl: "Support" }].map((s) => (
                  <div key={s.lbl}>
                    <div className="text-2xl md:text-3xl font-bold text-white">{s.val}</div>
                    <div className="text-xs text-slate-400 mt-1">{s.lbl}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Hero visual */}
            <div className="hidden md:flex justify-center">
              <div className="relative">
                <div className="w-72 h-72 rounded-full bg-blue-600/20 flex items-center justify-center">
                  <div className="w-56 h-56 rounded-full bg-blue-600/30 flex items-center justify-center">
                    <div className="w-40 h-40 rounded-full bg-blue-500/40 flex items-center justify-center">
                      <Wifi className="w-20 h-20 text-blue-300" />
                    </div>
                  </div>
                </div>
                {/* Floating badges */}
                <div className="absolute -top-4 -right-4 bg-white rounded-2xl shadow-xl px-4 py-2.5 flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse" />
                  <span className="text-sm font-semibold text-slate-800">Network Online</span>
                </div>
                <div className="absolute -bottom-2 -left-4 bg-white rounded-2xl shadow-xl px-4 py-2.5">
                  <div className="text-xs text-slate-500">Current Speed</div>
                  <div className="text-lg font-bold text-primary">98.4 Mbps ↑</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── How It Works ─── */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="text-center mb-14">
            <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-2">Simple Process</p>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900">Get Connected in 3 Easy Steps</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8 relative">
            <div className="hidden md:block absolute top-12 left-1/4 right-1/4 h-0.5 bg-gradient-to-r from-primary/30 to-primary/30 via-primary" />
            {HOW_IT_WORKS.map((step) => {
              const Icon = step.icon;
              return (
                <div key={step.step} className="flex flex-col items-center text-center">
                  <div className="relative mb-5">
                    <div className="w-24 h-24 rounded-2xl bg-primary/8 flex items-center justify-center">
                      <Icon className="w-10 h-10 text-primary" />
                    </div>
                    <div className="absolute -top-2 -right-2 w-8 h-8 bg-primary text-white text-sm font-bold rounded-full flex items-center justify-center shadow-md">
                      {step.step}
                    </div>
                  </div>
                  <h3 className="font-bold text-lg text-slate-900 mb-2">{step.title}</h3>
                  <p className="text-slate-500 text-sm leading-relaxed">{step.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── About ─── */}
      {settings?.aboutText && (
        <section className="py-20 bg-slate-50">
          <div className="container mx-auto px-4 max-w-5xl">
            <div className="grid md:grid-cols-2 gap-14 items-center">
              <div>
                <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-3">About Us</p>
                <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-5">Your Local Internet Partner</h2>
                <p className="text-slate-600 leading-relaxed text-lg mb-6">{settings.aboutText}</p>
                <div className="space-y-2">
                  {["No contracts required", "Local certified technicians", "Unlimited data on all plans", "24/7 customer support"].map((item) => (
                    <div key={item} className="flex items-center gap-2.5 text-slate-700">
                      <CheckCircle className="w-5 h-5 text-green-500 shrink-0" />
                      <span className="text-sm font-medium">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { val: "10K+", lbl: "Happy Customers" },
                  { val: "9+", lbl: "Years of Service" },
                  { val: "50+", lbl: "Coverage Areas" },
                  { val: "24/7", lbl: "Tech Support" },
                ].map((s) => (
                  <div key={s.lbl} className="bg-white rounded-2xl p-6 text-center shadow-sm border border-slate-100">
                    <div className="text-3xl font-extrabold text-primary mb-1">{s.val}</div>
                    <div className="text-sm text-slate-500">{s.lbl}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ─── Why Choose Us ─── */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="text-center mb-14">
            <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-2">Why Choose SwiftNet</p>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900">Built for How You Live Online</h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <Card key={f.title} className="border border-slate-100 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all bg-white">
                  <CardContent className="p-6">
                    <div className="w-12 h-12 bg-primary/8 rounded-xl flex items-center justify-center mb-4">
                      <Icon className="w-6 h-6 text-primary" />
                    </div>
                    <h3 className="font-semibold text-slate-900 text-base mb-1.5">{f.title}</h3>
                    <p className="text-slate-500 text-sm leading-relaxed">{f.desc}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── Featured Packages ─── */}
      {packages && packages.length > 0 && (
        <section className="py-20 bg-gradient-to-br from-slate-50 to-blue-50">
          <div className="container mx-auto px-4 max-w-5xl">
            <div className="text-center mb-12">
              <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-2">Internet Plans</p>
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-3">Simple, Transparent Pricing</h2>
              <p className="text-slate-500">No hidden fees. No contracts. Just fast internet at a fair price.</p>
            </div>
            <div className="grid md:grid-cols-3 gap-6 mb-8">
              {packages.slice(0, 3).map((pkg, i) => (
                <Card
                  key={pkg.id}
                  className={`relative overflow-hidden transition-all hover:-translate-y-1 ${i === 1 ? "border-2 border-primary shadow-xl shadow-primary/10" : "border shadow-md"}`}
                >
                  {i === 1 && (
                    <div className="bg-gradient-to-r from-primary to-blue-500 text-white text-xs text-center py-2 font-semibold tracking-wide uppercase">
                      ⭐ Most Popular
                    </div>
                  )}
                  <CardContent className={`p-6 ${i === 1 ? "" : ""}`}>
                    <h3 className="font-bold text-lg text-slate-900">{pkg.packageName}</h3>
                    <div className="my-3">
                      <span className="text-3xl font-extrabold text-primary">{TAKA}{pkg.price}</span>
                      <span className="text-slate-400 text-sm">/month</span>
                    </div>
                    <div className="inline-flex items-center gap-1.5 bg-blue-50 text-blue-700 text-sm font-semibold px-3 py-1 rounded-full mb-4">
                      <Zap className="w-3.5 h-3.5" />{pkg.speed}
                    </div>
                    {pkg.description && <p className="text-sm text-slate-500 mb-4 leading-relaxed">{pkg.description}</p>}
                    <p className="text-xs text-slate-400 mb-5">Installation: {TAKA}{pkg.installationCharge} (once)</p>
                    <Button asChild className="w-full" variant={i === 1 ? "default" : "outline"}>
                      <a href={`${whatsappBase}?text=I'm interested in the ${encodeURIComponent(pkg.packageName)} plan.`} target="_blank" rel="noopener noreferrer">
                        Order Now
                      </a>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
            <div className="text-center">
              <Button asChild variant="outline" size="lg" className="gap-2">
                <Link href="/packages">See All Packages <ArrowRight className="w-4 h-4" /></Link>
              </Button>
            </div>
          </div>
        </section>
      )}

      {/* ─── Testimonials ─── */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="text-center mb-12">
            <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-2">Customer Reviews</p>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900">What Our Customers Say</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-5">
            {TESTIMONIALS.map((t) => (
              <Card key={t.name} className="border border-slate-100 shadow-sm hover:shadow-md transition-shadow bg-white">
                <CardContent className="p-6">
                  <div className="flex items-center gap-1 mb-3">
                    {Array.from({ length: t.rating }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                    ))}
                    {Array.from({ length: 5 - t.rating }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 text-slate-200" />
                    ))}
                  </div>
                  <p className="text-slate-600 text-sm leading-relaxed mb-4 italic">"{t.text}"</p>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm">
                      {t.name.charAt(0)}
                    </div>
                    <div>
                      <div className="font-semibold text-slate-900 text-sm">{t.name}</div>
                      <div className="text-xs text-slate-400">{t.location}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ─── FAQ ─── */}
      <section className="py-20 bg-slate-50">
        <div className="container mx-auto px-4 max-w-3xl">
          <div className="text-center mb-12">
            <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-2">FAQ</p>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900">Frequently Asked Questions</h2>
          </div>
          <Accordion type="single" collapsible className="space-y-3">
            {FAQS.map((faq, i) => (
              <AccordionItem key={i} value={`item-${i}`} className="bg-white border border-slate-100 rounded-xl px-2 shadow-sm">
                <AccordionTrigger className="text-left font-semibold text-slate-900 hover:no-underline px-4 py-4">
                  {faq.q}
                </AccordionTrigger>
                <AccordionContent className="text-slate-500 leading-relaxed px-4 pb-4">
                  {faq.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* ─── CTA ─── */}
      <section className="py-20 bg-gradient-to-br from-blue-600 to-blue-800 text-white">
        <div className="container mx-auto px-4 max-w-4xl text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to Get Connected?</h2>
          <p className="text-blue-100 text-lg mb-10 max-w-xl mx-auto">
            Contact us today — our team can have you online within 24 hours.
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
                <a href={`${whatsappBase}?text=Hello, I want to get connected with SwiftNet WiFi.`} target="_blank" rel="noopener noreferrer">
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
