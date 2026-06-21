import { useGetDashboardStats, useGetRecentActivity } from "@workspace/api-client-react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PackageSearch, Users, ShieldAlert, Clock, Activity } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export default function DashboardPage() {
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats();
  const { data: activity, isLoading: activityLoading } = useGetRecentActivity();

  const statCards = stats
    ? [
        { label: "Total Packages", value: stats.totalPackages, icon: PackageSearch, color: "bg-blue-100 text-blue-600" },
        { label: "Team Members", value: stats.totalTeamMembers, icon: Users, color: "bg-green-100 text-green-600" },
        { label: "Admin Users", value: stats.totalAdmins, icon: ShieldAlert, color: "bg-purple-100 text-purple-600" },
        {
          label: "Last Login",
          value: stats.currentAdmin.lastLogin
            ? formatDistanceToNow(new Date(stats.currentAdmin.lastLogin), { addSuffix: true })
            : "First login",
          icon: Clock,
          color: "bg-orange-100 text-orange-600",
        },
      ]
    : [];

  return (
    <AdminLayout>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-500 mt-1">
          Welcome back,{" "}
          <span className="font-semibold text-slate-700">{stats?.currentAdmin.fullName ?? "Admin"}</span>
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statsLoading
          ? Array.from({ length: 4 }).map((_, i) => (
              <Card key={i} className="border-0 shadow-sm">
                <CardContent className="p-6">
                  <div className="h-12 bg-slate-100 rounded-lg animate-pulse mb-3" />
                  <div className="h-4 bg-slate-100 rounded animate-pulse" />
                </CardContent>
              </Card>
            ))
          : statCards.map((s) => {
              const Icon = s.icon;
              return (
                <Card key={s.label} className="border-0 shadow-sm bg-white hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${s.color}`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <div className="text-2xl font-bold text-slate-900">{s.value}</div>
                    <div className="text-sm text-slate-500 mt-1">{s.label}</div>
                  </CardContent>
                </Card>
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
            <div className="divide-y divide-slate-100">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="px-6 py-4">
                  <div className="h-4 bg-slate-100 rounded animate-pulse mb-2 w-3/4" />
                  <div className="h-3 bg-slate-50 rounded animate-pulse w-1/3" />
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
            <div className="divide-y divide-slate-100">
              {activity.map((log) => (
                <div key={log.id} className="px-6 py-4 hover:bg-slate-50 transition-colors">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm font-medium text-slate-900">{log.action}</p>
                      <p className="text-xs text-slate-400 mt-0.5">by {log.adminName}</p>
                    </div>
                    <div className="text-xs text-slate-400 whitespace-nowrap">
                      {formatDistanceToNow(new Date(log.createdAt), { addSuffix: true })}
                    </div>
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
