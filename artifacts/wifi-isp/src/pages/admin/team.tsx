import { useState } from "react";
import {
  useListTeamMembers,
  useCreateTeamMember,
  useUpdateTeamMember,
  useDeleteTeamMember,
  getListTeamMembersQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import { useToast } from "@/hooks/use-toast";
import { Plus, Pencil, Trash2, Loader2, Users, User } from "lucide-react";

type TeamForm = {
  name: string;
  designation: string;
  phone: string;
  whatsapp: string;
  description: string;
  photo: string;
};

const emptyForm: TeamForm = { name: "", designation: "", phone: "", whatsapp: "", description: "", photo: "" };

export default function AdminTeamPage() {
  const { data: team, isLoading } = useListTeamMembers();
  const createMutation = useCreateTeamMember();
  const updateMutation = useUpdateTeamMember();
  const deleteMutation = useDeleteTeamMember();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<TeamForm>(emptyForm);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const refresh = () => queryClient.invalidateQueries({ queryKey: getListTeamMembersQueryKey() });

  const openAdd = () => { setEditingId(null); setForm(emptyForm); setDialogOpen(true); };

  const openEdit = (m: any) => {
    setEditingId(m.id);
    setForm({ name: m.name, designation: m.designation, phone: m.phone, whatsapp: m.whatsapp, description: m.description || "", photo: m.photo || "" });
    setDialogOpen(true);
  };

  const handleSave = () => {
    if (!form.name || !form.designation || !form.phone || !form.whatsapp) {
      toast({ title: "Please fill in all required fields", variant: "destructive" });
      return;
    }
    const data = { name: form.name, designation: form.designation, phone: form.phone, whatsapp: form.whatsapp, description: form.description || null, photo: form.photo || null };

    if (editingId) {
      updateMutation.mutate({ id: editingId, data }, {
        onSuccess: () => { toast({ title: "Team member updated" }); setDialogOpen(false); refresh(); },
        onError: () => toast({ title: "Failed to update", variant: "destructive" }),
      });
    } else {
      createMutation.mutate({ data }, {
        onSuccess: () => { toast({ title: "Team member added" }); setDialogOpen(false); refresh(); },
        onError: () => toast({ title: "Failed to add member", variant: "destructive" }),
      });
    }
  };

  const handleDelete = () => {
    if (!deleteId) return;
    deleteMutation.mutate({ id: deleteId }, {
      onSuccess: () => { toast({ title: "Team member deleted" }); setDeleteId(null); refresh(); },
      onError: () => toast({ title: "Failed to delete", variant: "destructive" }),
    });
  };

  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Team Members</h1>
          <p className="text-slate-500 text-sm mt-1">Manage staff shown on the public team page</p>
        </div>
        <Button onClick={openAdd} className="gap-2">
          <Plus className="w-4 h-4" />
          Add Member
        </Button>
      </div>

      {isLoading && <div className="flex justify-center py-20"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>}

      {!isLoading && (!team || team.length === 0) && (
        <Card className="border-0 shadow-sm bg-white">
          <CardContent className="py-16 text-center text-slate-400">
            <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="font-medium">No team members yet</p>
            <p className="text-sm mt-1">Click "Add Member" to add your first team member.</p>
          </CardContent>
        </Card>
      )}

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {team?.map((m) => (
          <Card key={m.id} className="border-0 shadow-sm bg-white hover:shadow-md transition-shadow overflow-hidden">
            <div className="h-40 bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center overflow-hidden">
              {m.photo ? (
                <img src={m.photo} alt={m.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-inner">
                  <User className="w-10 h-10 text-blue-400" />
                </div>
              )}
            </div>
            <CardContent className="p-5">
              <h3 className="font-bold text-slate-900">{m.name}</h3>
              <p className="text-primary text-sm font-medium mb-2">{m.designation}</p>
              <p className="text-xs text-slate-500 mb-1">{m.phone}</p>
              {m.description && <p className="text-sm text-slate-400 line-clamp-2 mb-3">{m.description}</p>}
              <div className="flex gap-2">
                <Button size="sm" variant="outline" className="flex-1 gap-1.5" onClick={() => openEdit(m)}>
                  <Pencil className="w-3.5 h-3.5" />
                  Edit
                </Button>
                <Button size="sm" variant="outline" className="text-red-500 hover:text-red-600 hover:bg-red-50" onClick={() => setDeleteId(m.id)}>
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit Team Member" : "Add Team Member"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2 space-y-1.5">
                <Label>Full Name *</Label>
                <Input placeholder="John Smith" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="col-span-2 space-y-1.5">
                <Label>Designation *</Label>
                <Input placeholder="Network Engineer" value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label>Phone *</Label>
                <Input placeholder="+1-555-0100" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label>WhatsApp *</Label>
                <Input placeholder="+15550100" value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} />
              </div>
              <div className="col-span-2 space-y-1.5">
                <Label>Photo URL</Label>
                <Input placeholder="https://..." value={form.photo} onChange={(e) => setForm({ ...form, photo: e.target.value })} />
              </div>
              <div className="col-span-2 space-y-1.5">
                <Label>Description</Label>
                <Textarea placeholder="Brief bio..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {editingId ? "Save Changes" : "Add Member"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Team Member?</AlertDialogTitle>
            <AlertDialogDescription>This will permanently remove the team member from the public page.</AlertDialogDescription>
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
