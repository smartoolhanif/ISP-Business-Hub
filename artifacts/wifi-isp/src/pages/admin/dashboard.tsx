import { useGetDashboardStats, useGetRecentActivity } from "@workspace/api-client-react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PackageSearch, Users, ShieldAlert, Clock, Activity, TrendingUp, Wifi } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

const ACTION_COLORS: Record<string, string> = {
  "Login": "bg-green-100 text-green-700",
  "Created": "bg-blue-100 text-blue-700",
  "Updated": "bg-amber-100 text-amber-700",
  "Deleted": "bg-red-100 text-red-700",
  "Logout": "bg-slate-100 text-slate-600",
};

function getActionColor(action: string) {
  for (const [key, val] of Object.entries(ACTION_COLORS)) {
    if (action.toLowerCase().includes(key.toLowerCase())) return val;
  }
  return "bg-slate-100 text-slate-600";
}

export default function DashboardPage() {
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats();
  const { data: activity, isLoading: activityLoading } = useGetRecentActivity();

  const statCards = stats
    ? [
        {
          label: "Total Packages",
          value: stats.totalPackages,
          icon: PackageSearch,
          iconBg: "bg-blue-100",
          iconColor: "text-blue-600",
          trend: "Published on website",
        },
        {
          label: "Team Members",
          value: stats.totalTeamMembers,
          icon: Users,
          iconBg: "bg-emerald-100",
          iconColor: "text-emerald-600",
          trend: "Active on team page",
        },
        {
          label: "Admin Users",
          value: stats.totalAdmins,
          icon: ShieldAlert,
          iconBg: "bg-purple-100",
          iconColor: "text-purple-600",
          trend: "With panel access",
        },
        {
          label: "Last Login",
          value: stats.currentAdmin.lastLogin
            ? formatDistanceToNow(new Date(stats.currentAdmin.lastLogin), { addSuffix: true })
            : "First login",
          icon: Clock,
          iconBg: "bg-orange-100",
          iconColor: "text-orange-600",
          trend: "Your previous session",
          small: true,
        },
      ]
    : [];

  return (
    <AdminLayout>
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
            <Wifi className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
            <p className="text-slate-500 text-sm">
              Welcome back, <span className="font-semibold text-slate-700">{stats?.currentAdmin.fullName ?? "Admin"}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statsLoading
          ? Array.from({ length: 4 }).map((_, i) => (
              <Card key={i} className="border-0 shadow-sm">
                <CardContent className="p-6">
                  <div className="h-10 w-10 bg-slate-100 rounded-xl animate-pulse mb-4" />
                  <div className="h-7 bg-slate-100 rounded animate-pulse mb-2 w-12" />
                  <div className="h-3 bg-slate-50 rounded animate-pulse" />
                </CardContent>
              </Card>
            ))
          : statCards.map((s) => {
              const Icon = s.icon;
              return (
                <Card key={s.label} className="border-0 shadow-sm bg-white hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${s.iconBg}`}>
                      <Icon className={`w-5 h-5 ${s.iconColor}`} />
                    </div>
                    <div className={`font-bold text-slate-900 mb-1 ${s.small ? "text-base leading-tight" : "text-3xl"}`}>
                      {s.value}
                    </div>
                    <div className="text-sm text-slate-500">{s.label}</div>
                    <div className="text-xs text-slate-400 mt-1">{s.trend}</div>
                  </CardContent>
                </Card>
              );
            })}
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
        {[
          { href: "/admin/packages", label: "Manage Packages", icon: PackageSearch, color: "text-blue-600 bg-blue-50 hover:bg-blue-100" },
          { href: "/admin/team", label: "Manage Team", icon: Users, color: "text-emerald-600 bg-emerald-50 hover:bg-emerald-100" },
          { href: "/admin/settings", label: "Site Settings", icon: TrendingUp, color: "text-orange-600 bg-orange-50 hover:bg-orange-100" },
          { href: "/admin/admins", label: "Admin Users", icon: ShieldAlert, color: "text-purple-600 bg-purple-50 hover:bg-purple-100" },
        ].map((q) => {
          const Icon = q.icon;
          return (
            <a key={q.href} href={q.href} className={`flex flex-col items-center gap-2 p-4 rounded-xl text-center transition-colors ${q.color}`}>
              <Icon className="w-6 h-6" />
              <span className="text-xs font-semibold leading-tight">{q.label}</span>
            </a>
          );
        })}
      </div>

      {/* Recent Activity */}
      <Card className="border-0 shadow-sm bg-white">
        <CardHeader className="border-b border-slate-100 pb-4">
          <CardTitle className="text-base font-semibold text-slate-900 flex items-center gap-2">
            <Activity className="w-5 h-5 text-primary" />
            Recent Activity
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {activityLoading && (
            <div className="divide-y divide-slate-50">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="px-6 py-4 flex items-center gap-3">
                  <div className="w-16 h-5 bg-slate-100 rounded animate-pulse" />
                  <div className="flex-1 h-4 bg-slate-100 rounded animate-pulse" />
                  <div className="w-20 h-3 bg-slate-50 rounded animate-pulse" />
                </div>
              ))}
            </div>
          )}
          {!activityLoading && activity && activity.length === 0 && (
            <div className="py-12 text-center text-slate-400">
              <Activity className="w-8 h-8 mx-auto mb-2 opacity-40" />
              <p>No activity recorded yet.</p>
            </div>
          )}
          {!activityLoading && activity && activity.length > 0 && (
            <div className="divide-y divide-slate-50">
              {activity.map((log) => (
                <div key={log.id} className="px-6 py-3.5 hover:bg-slate-50 transition-colors flex items-center gap-3">
                  <Badge className={`text-xs shrink-0 ${getActionColor(log.action)}`} variant="secondary">
                    {log.action.split(" ")[0]}
                  </Badge>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-slate-700 truncate">{log.action}</p>
                    <p className="text-xs text-slate-400">by {log.adminName}</p>
                  </div>
                  <div className="text-xs text-slate-400 whitespace-nowrap shrink-0">
                    {formatDistanceToNow(new Date(log.createdAt), { addSuffix: true })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </AdminLayout>
  );
}
