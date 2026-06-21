import { useGetPublicSettings } from "@workspace/api-client-react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Phone, MessageCircle, Mail, MapPin, Facebook } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ContactPage() {
  const { data: settings } = useGetPublicSettings();

  const whatsappUrl = settings?.whatsappNumber
    ? `https://wa.me/${settings.whatsappNumber.replace(/[^0-9]/g, "")}?text=Hello,%20I%20have%20a%20question.`
    : "#";

  return (
    <PublicLayout>
      <section className="bg-gradient-to-br from-slate-900 to-blue-950 text-white py-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-extrabold mb-4">Contact Us</h1>
          <p className="text-slate-300 text-lg max-w-xl mx-auto">
            We're here to help. Reach out anytime — our local team is always ready to assist.
          </p>
        </div>
      </section>

      <section className="py-16 bg-slate-50">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="grid md:grid-cols-2 gap-8">
            {/* Contact Info */}
            <div className="space-y-4">
              <h2 className="text-2xl font-bold text-slate-900 mb-6">Get in Touch</h2>

              {settings?.contactNumber && (
                <Card className="border-0 shadow-sm hover:shadow-md transition-shadow bg-white">
                  <CardContent className="p-5 flex items-start gap-4">
                    <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center shrink-0">
                      <Phone className="w-6 h-6 text-primary" />
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-medium text-slate-500 mb-0.5">Phone</div>
                      <a href={`tel:${settings.contactNumber}`} className="font-semibold text-slate-900 hover:text-primary transition-colors">
                        {settings.contactNumber}
                      </a>
                      <Button asChild size="sm" className="mt-3 w-full gap-2">
                        <a href={`tel:${settings.contactNumber}`}>
                          <Phone className="w-4 h-4" />
                          Call Now
                        </a>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}

              {settings?.whatsappNumber && (
                <Card className="border-0 shadow-sm hover:shadow-md transition-shadow bg-white">
                  <CardContent className="p-5 flex items-start gap-4">
                    <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center shrink-0">
                      <MessageCircle className="w-6 h-6 text-green-600" />
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-medium text-slate-500 mb-0.5">WhatsApp</div>
                      <p className="font-semibold text-slate-900">{settings.whatsappNumber}</p>
                      <Button asChild size="sm" className="mt-3 w-full bg-[#25D366] hover:bg-[#20bd5a] text-white gap-2">
                        <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                          <MessageCircle className="w-4 h-4" />
                          Chat on WhatsApp
                        </a>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}

              {settings?.email && (
                <Card className="border-0 shadow-sm hover:shadow-md transition-shadow bg-white">
                  <CardContent className="p-5 flex items-start gap-4">
                    <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center shrink-0">
                      <Mail className="w-6 h-6 text-purple-600" />
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-medium text-slate-500 mb-0.5">Email</div>
                      <a href={`mailto:${settings.email}`} className="font-semibold text-slate-900 hover:text-primary transition-colors break-all">
                        {settings.email}
                      </a>
                    </div>
                  </CardContent>
                </Card>
              )}

              {settings?.facebookLink && (
                <Card className="border-0 shadow-sm hover:shadow-md transition-shadow bg-white">
                  <CardContent className="p-5 flex items-start gap-4">
                    <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center shrink-0">
                      <Facebook className="w-6 h-6 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-medium text-slate-500 mb-0.5">Facebook</div>
                      <a href={settings.facebookLink} target="_blank" rel="noopener noreferrer" className="font-semibold text-slate-900 hover:text-primary transition-colors break-all">
                        {settings.facebookLink.replace("https://", "").replace("http://", "")}
                      </a>
                    </div>
                  </CardContent>
                </Card>
              )}

              <Card className="border-0 shadow-sm bg-white">
                <CardContent className="p-5 flex items-start gap-4">
                  <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center shrink-0">
                    <MapPin className="w-6 h-6 text-orange-600" />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-slate-500 mb-0.5">Service Area</div>
                    <p className="font-semibold text-slate-900">Local Support Center</p>
                    <p className="text-sm text-slate-500">We serve homes and businesses in the area. Contact us to check coverage at your address.</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Map */}
            <div>
              <h2 className="text-2xl font-bold text-slate-900 mb-6">Find Us</h2>
              {settings?.googleMap ? (
                <div
                  className="w-full rounded-2xl overflow-hidden shadow-md border"
                  style={{ height: "420px" }}
                  dangerouslySetInnerHTML={{ __html: settings.googleMap }}
                />
              ) : (
                <div className="w-full rounded-2xl bg-slate-200 flex items-center justify-center border" style={{ height: "420px" }}>
                  <div className="text-center text-slate-400">
                    <MapPin className="w-12 h-12 mx-auto mb-2" />
                    <p className="font-medium">Map not configured</p>
                    <p className="text-sm">Contact us directly for directions</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
