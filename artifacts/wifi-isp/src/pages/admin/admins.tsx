import { useState } from "react";
import {
  useListAdmins,
  useCreateAdmin,
  useUpdateAdmin,
  useDeleteAdmin,
  useGetMe,
  getListAdminsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Plus, Pencil, Trash2, Loader2, ShieldAlert, ShieldCheck } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

type AdminForm = {
  fullName: string;
  username: string;
  password: string;
  role: "super_admin" | "admin";
  status: "active" | "inactive";
};

const emptyForm: AdminForm = { fullName: "", username: "", password: "", role: "admin", status: "active" };

export default function AdminAdminsPage() {
  const { data: me } = useGetMe();
  const { data: admins, isLoading } = useListAdmins();
  const createMutation = useCreateAdmin();
  const updateMutation = useUpdateAdmin();
  const deleteMutation = useDeleteAdmin();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<AdminForm>(emptyForm);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const refresh = () => queryClient.invalidateQueries({ queryKey: getListAdminsQueryKey() });

  const openAdd = () => { setEditingId(null); setForm(emptyForm); setDialogOpen(true); };

  const openEdit = (a: any) => {
    setEditingId(a.id);
    setForm({ fullName: a.fullName, username: a.username, password: "", role: a.role, status: a.status });
    setDialogOpen(true);
  };

  const handleSave = () => {
    if (!form.fullName || !form.username) {
      toast({ title: "Full name and username are required", variant: "destructive" });
      return;
    }
    if (!editingId && !form.password) {
      toast({ title: "Password is required for new admins", variant: "destructive" });
      return;
    }

    if (editingId) {
      const data: any = { fullName: form.fullName, username: form.username, role: form.role, status: form.status };
      if (form.password) data.password = form.password;
      updateMutation.mutate({ id: editingId, data }, {
        onSuccess: () => { toast({ title: "Admin updated" }); setDialogOpen(false); refresh(); },
        onError: (e: any) => toast({ title: e?.data?.error || "Failed to update admin", variant: "destructive" }),
      });
    } else {
      createMutation.mutate({ data: { fullName: form.fullName, username: form.username, password: form.password, role: form.role } }, {
        onSuccess: () => { toast({ title: "Admin created" }); setDialogOpen(false); refresh(); },
        onError: (e: any) => toast({ title: e?.data?.error || "Failed to create admin", variant: "destructive" }),
      });
    }
  };

  const handleDelete = () => {
    if (!deleteId) return;
    deleteMutation.mutate({ id: deleteId }, {
      onSuccess: () => { toast({ title: "Admin deleted" }); setDeleteId(null); refresh(); },
      onError: (e: any) => toast({ title: e?.data?.error || "Failed to delete admin", variant: "destructive" }),
    });
  };

  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Admin Users</h1>
          <p className="text-slate-500 text-sm mt-1">Manage admin accounts and permissions</p>
        </div>
        <Button onClick={openAdd} className="gap-2">
          <Plus className="w-4 h-4" />
          Add Admin
        </Button>
      </div>

      {isLoading && <div className="flex justify-center py-20"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>}

      <div className="space-y-3">
        {admins?.map((a) => (
          <Card key={a.id} className="border-0 shadow-sm bg-white hover:shadow-md transition-shadow">
            <CardContent className="p-5 flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
                {a.role === "super_admin" ? (
                  <ShieldAlert className="w-5 h-5 text-blue-600" />
                ) : (
                  <ShieldCheck className="w-5 h-5 text-blue-400" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold text-slate-900">{a.fullName}</span>
                  {a.id === me?.id && (
                    <Badge variant="secondary" className="text-xs">You</Badge>
                  )}
                  <Badge className={a.role === "super_admin" ? "bg-blue-600 text-white text-xs" : "bg-slate-200 text-slate-700 text-xs"}>
                    {a.role === "super_admin" ? "Super Admin" : "Admin"}
                  </Badge>
                  <Badge variant={a.status === "active" ? "default" : "secondary"} className="text-xs">
                    {a.status}
                  </Badge>
                </div>
                <div className="text-sm text-slate-500 mt-0.5">@{a.username}</div>
                <div className="text-xs text-slate-400 mt-0.5">
                  Last login: {a.lastLogin ? formatDistanceToNow(new Date(a.lastLogin), { addSuffix: true }) : "Never"}
                </div>
              </div>
              <div className="flex gap-2 shrink-0">
                <Button size="sm" variant="outline" className="gap-1.5" onClick={() => openEdit(a)}>
                  <Pencil className="w-3.5 h-3.5" />
                  Edit
                </Button>
                {a.id !== me?.id && (
                  <Button size="sm" variant="outline" className="text-red-500 hover:text-red-600 hover:bg-red-50" onClick={() => setDeleteId(a.id)}>
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit Admin" : "Add Admin"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label>Full Name *</Label>
              <Input placeholder="John Smith" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>Username *</Label>
              <Input placeholder="johnsmith" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>{editingId ? "New Password (leave blank to keep current)" : "Password *"}</Label>
              <Input type="password" placeholder="••••••••" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Role</Label>
                <Select value={form.role} onValueChange={(v: any) => setForm({ ...form, role: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="admin">Admin</SelectItem>
                    <SelectItem value="super_admin">Super Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {editingId && (
                <div className="space-y-1.5">
                  <Label>Status</Label>
                  <Select value={form.status} onValueChange={(v: any) => setForm({ ...form, status: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {editingId ? "Save Changes" : "Create Admin"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Admin?</AlertDialogTitle>
            <AlertDialogDescription>This will permanently remove the admin account.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction className="bg-red-500 hover:bg-red-600" onClick={handleDelete}>
              {deleteMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminLayout>
  );
}
