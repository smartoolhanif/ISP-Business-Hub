import { useListPublicPackages, useGetPublicSettings } from "@workspace/api-client-react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Zap, Phone, MessageCircle, Loader2 } from "lucide-react";

export default function PackagesPage() {
  const { data: packages, isLoading } = useListPublicPackages();
  const { data: settings } = useGetPublicSettings();

  const whatsappBase = settings?.whatsappNumber
    ? `https://wa.me/${settings.whatsappNumber.replace(/[^0-9]/g, "")}`
    : "#";

  return (
    <PublicLayout>
      <section className="bg-gradient-to-br from-slate-900 to-blue-950 text-white py-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-extrabold mb-4">Internet Packages</h1>
          <p className="text-slate-300 text-lg max-w-xl mx-auto">
            Find the perfect plan for your home or business. All plans include free local support and no data caps.
          </p>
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

          <div className="grid md:grid-cols-2 lg:grid-cols-2 gap-6">
            {packages?.map((pkg, i) => (
              <Card key={pkg.id} className="overflow-hidden border-0 shadow-md hover:shadow-xl transition-shadow bg-white">
                {pkg.image && (
                  <div className="h-48 overflow-hidden">
                    <img src={pkg.image} alt={pkg.packageName} className="w-full h-full object-cover" />
                  </div>
                )}
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h2 className="text-xl font-bold text-slate-900">{pkg.packageName}</h2>
                      <div className="flex items-center gap-1.5 mt-1">
                        <Zap className="w-4 h-4 text-blue-500" />
                        <span className="text-sm font-semibold text-blue-600">{pkg.speed}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-3xl font-extrabold text-primary">${pkg.price}</div>
                      <div className="text-xs text-slate-400">per month</div>
                    </div>
                  </div>

                  {pkg.description && (
                    <p className="text-slate-500 text-sm mb-4 leading-relaxed">{pkg.description}</p>
                  )}

                  <div className="flex items-center gap-2 bg-slate-50 rounded-lg px-4 py-2 mb-5 text-sm text-slate-600">
                    <span className="font-medium">Installation charge:</span>
                    <span className="font-bold text-slate-900">${pkg.installationCharge}</span>
                    <span className="text-slate-400">(one-time)</span>
                  </div>

                  <div className="flex gap-3">
                    <Button
                      asChild
                      className="flex-1 bg-[#25D366] hover:bg-[#20bd5a] text-white gap-2"
                    >
                      <a
                        href={`${whatsappBase}?text=Hello,%20I'm%20interested%20in%20the%20${encodeURIComponent(pkg.packageName)}%20package%20at%20%24${pkg.price}%2Fmonth.`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <MessageCircle className="w-4 h-4" />
                        WhatsApp Order
                      </a>
                    </Button>
                    {settings?.contactNumber && (
                      <Button asChild variant="outline" className="gap-2">
                        <a href={`tel:${settings.contactNumber}`}>
                          <Phone className="w-4 h-4" />
                          Call
                        </a>
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="mt-16 bg-blue-600 rounded-2xl p-8 text-white text-center">
            <h3 className="text-2xl font-bold mb-2">Not sure which plan is right for you?</h3>
            <p className="text-blue-100 mb-6">Talk to our team and we'll help you pick the best option for your needs and budget.</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {settings?.contactNumber && (
                <Button asChild variant="secondary" className="gap-2">
                  <a href={`tel:${settings.contactNumber}`}>
                    <Phone className="w-4 h-4" />
                    Call Us
                  </a>
                </Button>
              )}
              {settings?.whatsappNumber && (
                <Button asChild className="bg-[#25D366] hover:bg-[#20bd5a] text-white gap-2">
                  <a href={whatsappBase} target="_blank" rel="noopener noreferrer">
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
