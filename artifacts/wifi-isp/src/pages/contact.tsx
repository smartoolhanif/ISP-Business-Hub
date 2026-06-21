import { useGetPublicSettings } from "@workspace/api-client-react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Phone, MessageCircle, Mail, MapPin, Facebook, Clock, Headphones } from "lucide-react";

export default function ContactPage() {
  const { data: settings } = useGetPublicSettings();

  const whatsappUrl = settings?.whatsappNumber
    ? `https://wa.me/${settings.whatsappNumber.replace(/[^0-9]/g, "")}?text=Hello,%20I%20have%20a%20question.`
    : "#";

  const contactCards = [
    ...(settings?.contactNumber ? [{
      icon: Phone,
      title: "Phone",
      subtitle: settings.contactNumber,
      action: `tel:${settings.contactNumber}`,
      btnLabel: "Call Now",
      btnClass: "bg-primary hover:bg-primary/90 text-white",
      iconBg: "bg-blue-100",
      iconColor: "text-primary",
    }] : []),
    ...(settings?.whatsappNumber ? [{
      icon: MessageCircle,
      title: "WhatsApp",
      subtitle: settings.whatsappNumber,
      action: whatsappUrl,
      btnLabel: "Open WhatsApp",
      btnClass: "bg-[#25D366] hover:bg-[#20bd5a] text-white",
      iconBg: "bg-green-100",
      iconColor: "text-green-600",
      external: true,
    }] : []),
    ...(settings?.email ? [{
      icon: Mail,
      title: "Email",
      subtitle: settings.email,
      action: `mailto:${settings.email}`,
      btnLabel: "Send Email",
      btnClass: "bg-purple-600 hover:bg-purple-700 text-white",
      iconBg: "bg-purple-100",
      iconColor: "text-purple-600",
    }] : []),
    ...(settings?.facebookLink ? [{
      icon: Facebook,
      title: "Facebook",
      subtitle: "Message us on Facebook",
      action: settings.facebookLink,
      btnLabel: "Open Facebook",
      btnClass: "bg-blue-600 hover:bg-blue-700 text-white",
      iconBg: "bg-blue-100",
      iconColor: "text-blue-600",
      external: true,
    }] : []),
  ];

  return (
    <PublicLayout>
      <section className="bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 text-white py-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-extrabold mb-4">Contact Us</h1>
          <p className="text-slate-300 text-lg max-w-xl mx-auto">
            We're here to help. Reach out any time — our local team responds fast.
          </p>
        </div>
      </section>

      {/* Support hours banner */}
      <div className="bg-primary text-white py-3">
        <div className="container mx-auto px-4 flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-10 text-sm">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4" />
            <span>Support Hours: Mon–Sat 8am–8pm</span>
          </div>
          <div className="flex items-center gap-2">
            <Headphones className="w-4 h-4" />
            <span>Emergency line available 24/7</span>
          </div>
        </div>
      </div>

      <section className="py-16 bg-slate-50">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="grid md:grid-cols-2 gap-8">
            {/* Contact channels */}
            <div>
              <h2 className="text-2xl font-bold text-slate-900 mb-6">How to Reach Us</h2>
              <div className="space-y-4">
                {contactCards.map((c) => {
                  const Icon = c.icon;
                  return (
                    <Card key={c.title} className="border-0 shadow-sm hover:shadow-md transition-shadow bg-white">
                      <CardContent className="p-5 flex items-center gap-4">
                        <div className={`w-14 h-14 ${c.iconBg} rounded-2xl flex items-center justify-center shrink-0`}>
                          <Icon className={`w-7 h-7 ${c.iconColor}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-0.5">{c.title}</div>
                          <p className="font-semibold text-slate-900 truncate">{c.subtitle}</p>
                        </div>
                        <Button
                          asChild
                          size="sm"
                          className={`shrink-0 ${c.btnClass}`}
                        >
                          <a
                            href={c.action}
                            {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                          >
                            {c.btnLabel}
                          </a>
                        </Button>
                      </CardContent>
                    </Card>
                  );
                })}

                <Card className="border-0 shadow-sm bg-white">
                  <CardContent className="p-5 flex items-center gap-4">
                    <div className="w-14 h-14 bg-orange-100 rounded-2xl flex items-center justify-center shrink-0">
                      <MapPin className="w-7 h-7 text-orange-600" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-0.5">Service Area</div>
                      <p className="font-semibold text-slate-900">Local Support Center</p>
                      <p className="text-sm text-slate-500 mt-0.5">Contact us to check coverage at your address.</p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Map */}
            <div>
              <h2 className="text-2xl font-bold text-slate-900 mb-6">Find Us</h2>
              {settings?.googleMap ? (
                <div
                  className="w-full rounded-2xl overflow-hidden shadow-md border border-slate-200"
                  style={{ height: "420px" }}
                  dangerouslySetInnerHTML={{ __html: settings.googleMap }}
                />
              ) : (
                <div className="w-full rounded-2xl bg-gradient-to-br from-slate-100 to-blue-50 border border-slate-200 flex flex-col items-center justify-center gap-4" style={{ height: "420px" }}>
                  <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow">
                    <MapPin className="w-10 h-10 text-slate-300" />
                  </div>
                  <div className="text-center">
                    <p className="font-semibold text-slate-500">Map not configured yet</p>
                    <p className="text-sm text-slate-400 mt-1">Add a Google Maps embed in Admin → Settings</p>
                  </div>
                  {settings?.whatsappNumber && (
                    <Button asChild className="bg-[#25D366] hover:bg-[#20bd5a] text-white gap-2 mt-2">
                      <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                        <MessageCircle className="w-4 h-4" />
                        Ask for Directions
                      </a>
                    </Button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
