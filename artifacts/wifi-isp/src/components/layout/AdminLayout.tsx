import { ReactNode, useState } from "react";
import { Link, useLocation } from "wouter";
import { useGetMe, useAdminLogout } from "@workspace/api-client-react";
import {
  LayoutDashboard, PackageSearch, Users, Settings, ShieldAlert,
  LogOut, Wifi, Menu, X, MessageCircle, Headphones,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

export function AdminLayout({ children }: { children: ReactNode }) {
  const [location, setLocation] = useLocation();
  const { data: me, isPending, isError } = useGetMe();
  const logoutMutation = useAdminLogout();
  const { toast } = useToast();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const isSuperAdmin = me?.role === "super_admin";

  const navItems = [
    { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
    { label: "Packages", href: "/admin/packages", icon: PackageSearch },
    { label: "Team", href: "/admin/team", icon: Users },
    { label: "Live Chat", href: "/admin/chat", icon: MessageCircle },
    { label: "Chat Agents", href: "/admin/chat-agents", icon: Headphones },
    { label: "Settings", href: "/admin/settings", icon: Settings },
    ...(isSuperAdmin ? [{ label: "Admins", href: "/admin/admins", icon: ShieldAlert }] : []),
  ];

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        toast({ title: "Logged out successfully" });
        setLocation("/admin/login");
      },
    });
  };

  if (isPending && !isError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <span className="text-sm text-slate-500">Loading...</span>
        </div>
      </div>
    );
  }

  if (!me || isError) {
    setLocation("/admin/login");
    return null;
  }

  const NavLink = ({ item, onClick }: { item: typeof navItems[0]; onClick?: () => void }) => {
    const Icon = item.icon;
    const isActive = location === item.href || location.startsWith(`${item.href}/`);
    return (
      <Link
        href={item.href}
        onClick={onClick}
        className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
          isActive
            ? "bg-primary text-white"
            : "text-slate-300 hover:bg-slate-800 hover:text-white"
        }`}
      >
        <Icon className="w-5 h-5 shrink-0" />
        <span className="font-medium">{item.label}</span>
      </Link>
    );
  };

  return (
    <div className="min-h-[100dvh] flex bg-gray-100">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-slate-900 text-white border-r border-slate-800 shrink-0">
        <div className="h-16 flex items-center px-6 border-b border-slate-800 shrink-0 bg-slate-950">
          <Link href="/admin/dashboard" className="flex items-center gap-2 font-bold text-xl text-white">
            <Wifi className="w-6 h-6 text-primary" />
            <span>Admin Panel</span>
          </Link>
        </div>

        <div className="flex-1 py-5 px-3 space-y-0.5 overflow-y-auto">
          {/* Main nav */}
          <div className="mb-2">
            <div className="text-[10px] font-semibold uppercase tracking-widest text-slate-500 px-3 mb-2">Management</div>
            {navItems.slice(0, 3).map((item) => (
              <NavLink key={item.href} item={item} />
            ))}
          </div>
          <div className="mb-2">
            <div className="text-[10px] font-semibold uppercase tracking-widest text-slate-500 px-3 mb-2 mt-4">Live Chat</div>
            {navItems.slice(3, 5).map((item) => (
              <NavLink key={item.href} item={item} />
            ))}
          </div>
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-widest text-slate-500 px-3 mb-2 mt-4">System</div>
            {navItems.slice(5).map((item) => (
              <NavLink key={item.href} item={item} />
            ))}
          </div>
        </div>

        <div className="p-4 border-t border-slate-800 bg-slate-950">
          <div className="mb-3 px-3">
            <div className="text-sm font-semibold text-white">{me.fullName}</div>
            <div className="text-xs text-slate-400 capitalize">{me.role.replace("_", " ")}</div>
          </div>
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 px-3 py-2 text-slate-300 hover:bg-red-500/10 hover:text-red-400 rounded-lg transition-colors"
          >
            <LogOut className="w-5 h-5" />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile Header */}
        <header className="md:hidden h-16 bg-white border-b flex items-center justify-between px-4 sticky top-0 z-30 shadow-sm">
          <Link href="/admin/dashboard" className="flex items-center gap-2 font-bold text-lg text-slate-900">
            <Wifi className="w-5 h-5 text-primary" />
            <span>Admin Panel</span>
          </Link>
          <Button variant="ghost" size="icon" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </Button>
        </header>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden fixed inset-0 z-40 bg-slate-900 text-white flex flex-col pt-16">
            <div className="absolute top-4 right-4">
              <Button variant="ghost" size="icon" onClick={() => setIsMobileMenuOpen(false)} className="text-white hover:bg-slate-800">
                <X className="w-6 h-6" />
              </Button>
            </div>
            <div className="flex-1 p-4 space-y-1 overflow-y-auto">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
                      isActive ? "bg-primary text-white" : "text-slate-300 hover:bg-slate-800"
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="font-medium text-base">{item.label}</span>
                  </Link>
                );
              })}
            </div>
            <div className="p-5 border-t border-slate-800">
              <button
                onClick={() => { setIsMobileMenuOpen(false); handleLogout(); }}
                className="flex w-full justify-center items-center gap-2 px-4 py-3 bg-slate-800 text-white rounded-xl"
              >
                <LogOut className="w-5 h-5" />
                <span className="font-medium">Logout</span>
              </button>
            </div>
          </div>
        )}

        <main className="flex-1 p-4 md:p-8 overflow-y-auto bg-gray-50">
          <div className="max-w-6xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
