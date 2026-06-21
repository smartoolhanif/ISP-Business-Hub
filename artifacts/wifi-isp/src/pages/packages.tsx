import { useListPublicPackages, useGetPublicSettings } from "@workspace/api-client-react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Zap, Phone, MessageCircle, Loader2, CheckCircle, Star } from "lucide-react";

const TAKA = "৳";

const PLAN_FEATURES: Record<number, string[]> = {};

function getPlanFeatures(speed: string, price: string | number): string[] {
  const mbps = parseInt(speed);
  const features: string[] = [
    "Unlimited data — no caps",
    "Free router provided",
    "Professional installation",
    "24/7 customer support",
  ];
  if (mbps >= 50) features.push("HD & 4K streaming");
  if (mbps >= 100) features.push("Perfect for gaming & work from home");
  if (mbps >= 200) features.push("Multiple devices, zero slowdown");
  if (mbps >= 250) features.push("Static IP available on request");
  if (parseFloat(String(price)) >= 100) features.push("SLA-backed uptime guarantee");
  return features;
}

export default function PackagesPage() {
  const { data: packages, isLoading } = useListPublicPackages();
  const { data: settings } = useGetPublicSettings();

  const whatsappBase = settings?.whatsappNumber
    ? `https://wa.me/${settings.whatsappNumber.replace(/[^0-9]/g, "")}`
    : "#";

  const popular = packages && packages.length >= 2 ? packages[1]?.id : null;

  return (
    <PublicLayout>
      {/* Hero */}
      <section className="bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 text-white py-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-extrabold mb-4">Internet Packages</h1>
          <p className="text-slate-300 text-lg max-w-xl mx-auto">
            Find the perfect plan. All packages include unlimited data, free router, and 24/7 support.
          </p>
          <div className="flex justify-center gap-6 mt-8 text-sm text-slate-400">
            {["No contracts", "Unlimited data", "Free installation", "Local support"].map((f) => (
              <span key={f} className="flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-green-400" />{f}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-slate-50">
        <div className="container mx-auto px-4 max-w-5xl">
          {isLoading && (
            <div className="flex justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          )}

          {!isLoading && (!packages || packages.length === 0) && (
            <div className="text-center py-20 text-slate-400">
              <p className="text-lg">No packages available at the moment. Please check back soon.</p>
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-6">
            {packages?.map((pkg) => {
              const isPopular = pkg.id === popular;
              const features = getPlanFeatures(pkg.speed, pkg.price);
              return (
                <Card
                  key={pkg.id}
                  className={`relative overflow-hidden transition-all hover:-translate-y-1 hover:shadow-xl ${isPopular ? "border-2 border-primary shadow-lg shadow-primary/10" : "border-0 shadow-md"}`}
                >
                  {isPopular && (
                    <div className="bg-gradient-to-r from-primary to-blue-500 text-white px-6 py-2 flex items-center gap-2">
                      <Star className="w-4 h-4 fill-white" />
                      <span className="text-sm font-semibold">Most Popular Choice</span>
                    </div>
                  )}

                  {pkg.image && (
                    <div className="h-44 overflow-hidden bg-slate-100">
                      <img src={pkg.image} alt={pkg.packageName} className="w-full h-full object-cover" />
                    </div>
                  )}

                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h2 className="text-xl font-bold text-slate-900">{pkg.packageName}</h2>
                        <div className="flex items-center gap-1.5 mt-1.5 bg-blue-50 text-blue-700 text-sm font-semibold px-2.5 py-0.5 rounded-full w-fit">
                          <Zap className="w-3.5 h-3.5" />
                          {pkg.speed}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-3xl font-extrabold text-primary">{TAKA}{pkg.price}</div>
                        <div className="text-xs text-slate-400">per month</div>
                      </div>
                    </div>

                    {pkg.description && (
                      <p className="text-slate-500 text-sm mb-4 leading-relaxed border-l-2 border-primary/30 pl-3">{pkg.description}</p>
                    )}

                    {/* Features */}
                    <ul className="space-y-2 mb-5">
                      {features.map((f) => (
                        <li key={f} className="flex items-center gap-2.5 text-sm text-slate-600">
                          <CheckCircle className="w-4 h-4 text-green-500 shrink-0" />
                          {f}
                        </li>
                      ))}
                    </ul>

                    <div className="flex items-center gap-2 bg-amber-50 border border-amber-100 rounded-lg px-4 py-2 mb-5 text-sm">
                      <span className="text-slate-500">Installation:</span>
                      <span className="font-bold text-slate-800">{TAKA}{pkg.installationCharge}</span>
                      <span className="text-slate-400">(one-time)</span>
                    </div>

                    <div className="flex gap-3">
                      <Button
                        asChild
                        className={`flex-1 gap-2 ${isPopular ? "" : "bg-slate-800 hover:bg-slate-700"}`}
                        variant={isPopular ? "default" : "default"}
                      >
                        <a
                          href={`${whatsappBase}?text=Hello,%20I'm%20interested%20in%20the%20${encodeURIComponent(pkg.packageName)}%20package%20at%20${TAKA}${pkg.price}%2Fmonth.`}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <MessageCircle className="w-4 h-4" />
                          Order via WhatsApp
                        </a>
                      </Button>
                      {settings?.contactNumber && (
                        <Button asChild variant="outline" className="gap-2 shrink-0">
                          <a href={`tel:${settings.contactNumber}`}>
                            <Phone className="w-4 h-4" />
                            Call
                          </a>
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Bottom CTA */}
          <div className="mt-14 bg-gradient-to-br from-blue-600 to-blue-800 rounded-2xl p-8 text-white text-center shadow-xl">
            <h3 className="text-2xl font-bold mb-2">Not Sure Which Plan is Right?</h3>
            <p className="text-blue-100 mb-6">Tell us how many people use the internet and what you use it for — we'll recommend the best fit.</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {settings?.contactNumber && (
                <Button asChild variant="secondary" className="gap-2">
                  <a href={`tel:${settings.contactNumber}`}>
                    <Phone className="w-4 h-4" />
                    Call Us Now
                  </a>
                </Button>
              )}
              {settings?.whatsappNumber && (
                <Button asChild className="bg-[#25D366] hover:bg-[#20bd5a] text-white gap-2">
                  <a href={`${whatsappBase}?text=Hello, I need help choosing an internet plan.`} target="_blank" rel="noopener noreferrer">
                    <MessageCircle className="w-4 h-4" />
                    Chat on WhatsApp
                  </a>
                </Button>
              )}
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
