import { useListPublicTeam } from "@workspace/api-client-react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Phone, MessageCircle, Loader2, User, Mail } from "lucide-react";

export default function TeamPage() {
  const { data: team, isLoading } = useListPublicTeam();

  return (
    <PublicLayout>
      <section className="bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 text-white py-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-extrabold mb-4">Meet Our Team</h1>
          <p className="text-slate-300 text-lg max-w-xl mx-auto">
            The dedicated professionals behind SwiftNet WiFi — keeping you connected every day.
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

          {!isLoading && (!team || team.length === 0) && (
            <div className="text-center py-20 text-slate-400">
              <p className="text-lg">Team information coming soon.</p>
            </div>
          )}

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {team?.map((member) => (
              <Card key={member.id} className="border-0 shadow-md hover:shadow-xl transition-all hover:-translate-y-1 bg-white overflow-hidden group">
                <div className="h-56 bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center overflow-hidden relative">
                  {member.photo ? (
                    <img
                      src={member.photo}
                      alt={member.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-28 h-28 bg-white rounded-full flex items-center justify-center shadow-inner">
                      <User className="w-14 h-14 text-blue-400" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>

                <CardContent className="p-6">
                  <h3 className="font-bold text-lg text-slate-900">{member.name}</h3>
                  <p className="text-primary text-sm font-semibold mb-3">{member.designation}</p>

                  {member.description && (
                    <p className="text-slate-500 text-sm leading-relaxed mb-4 line-clamp-3">{member.description}</p>
                  )}

                  <div className="border-t border-slate-100 pt-4 space-y-2">
                    <a href={`tel:${member.phone}`} className="flex items-center gap-2 text-sm text-slate-600 hover:text-primary transition-colors">
                      <Phone className="w-4 h-4 shrink-0" />
                      <span>{member.phone}</span>
                    </a>
                    <a
                      href={`https://wa.me/${member.whatsapp.replace(/[^0-9]/g, "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-sm text-slate-600 hover:text-[#25D366] transition-colors"
                    >
                      <MessageCircle className="w-4 h-4 shrink-0" />
                      <span>WhatsApp</span>
                    </a>
                  </div>

                  <div className="flex gap-2 mt-4">
                    <Button asChild size="sm" variant="outline" className="flex-1 gap-1.5">
                      <a href={`tel:${member.phone}`}>
                        <Phone className="w-3.5 h-3.5" />
                        Call
                      </a>
                    </Button>
                    <Button
                      asChild
                      size="sm"
                      className="flex-1 bg-[#25D366] hover:bg-[#20bd5a] text-white gap-1.5"
                    >
                      <a
                        href={`https://wa.me/${member.whatsapp.replace(/[^0-9]/g, "")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        WhatsApp
                      </a>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
