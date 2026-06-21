import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { Headphones, Plus, Pencil, Trash2, Loader2, Users } from "lucide-react";

type ChatAgent = {
  id: number;
  fullName: string;
  username: string;
  isActive: boolean;
  createdAt: string;
};

const BASE = "/api/admin-chat";

export default function AdminChatAgentsPage() {
  const [agents, setAgents] = useState<ChatAgent[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const { toast } = useToast();

  const [form, setForm] = useState({ fullName: "", username: "", password: "", isActive: true });

  const loadAgents = async () => {
    setLoading(true);
    try {
      const res = await fetch(BASE + "/agents", { credentials: "include" });
      if (res.ok) setAgents(await res.json());
    } catch (_) {}
    setLoading(false);
  };

  useEffect(() => { loadAgents(); }, []);

  const openAdd = () => {
    setEditingId(null);
    setForm({ fullName: "", username: "", password: "", isActive: true });
    setDialogOpen(true);
  };

  const openEdit = (a: ChatAgent) => {
    setEditingId(a.id);
    setForm({ fullName: a.fullName, username: a.username, password: "", isActive: a.isActive });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.fullName || !form.username || (!editingId && !form.password)) {
      toast({ title: "Please fill all required fields", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      const body: any = { fullName: form.fullName, username: form.username, isActive: form.isActive };
      if (form.password) body.password = form.password;

      const res = await fetch(
        editingId ? `${BASE}/agents/${editingId}` : `${BASE}/agents`,
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(body),
        }
      );

      if (!res.ok) {
        const err = await res.json();
        toast({ title: err.error || "Failed to save", variant: "destructive" });
      } else {
        toast({ title: editingId ? "Agent updated" : "Agent created" });
        setDialogOpen(false);
        loadAgents();
      }
    } catch (_) {
      toast({ title: "Network error", variant: "destructive" });
    }
    setSaving(false);
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      const res = await fetch(`${BASE}/agents/${deleteId}`, { method: "DELETE", credentials: "include" });
      if (res.ok) {
        toast({ title: "Agent deleted" });
        setDeleteId(null);
        loadAgents();
      } else {
        toast({ title: "Failed to delete", variant: "destructive" });
      }
    } catch (_) {}
    setDeleting(false);
  };

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Headphones className="w-6 h-6 text-primary" />
            Chat Agents
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Manage helpline staff who handle customer chats.
            <br />
            <span className="text-blue-600 font-medium">Agent login: </span>
            <a href="/chat-agent/login" target="_blank" className="text-blue-600 underline text-xs">/chat-agent/login</a>
          </p>
        </div>
        <Button onClick={openAdd} className="gap-2">
          <Plus className="w-4 h-4" />
          Add Agent
        </Button>
      </div>

      {loading && (
        <div className="flex justify-center py-20">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      )}

      {!loading && agents.length === 0 && (
        <Card className="border-0 shadow-sm">
          <CardContent className="py-16 text-center text-slate-400">
            <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="font-medium">No chat agents yet</p>
            <p className="text-sm mt-1">Add an agent to start handling customer chats.</p>
          </CardContent>
        </Card>
      )}

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {agents.map((agent) => (
          <Card key={agent.id} className="border-0 shadow-sm bg-white hover:shadow-md transition-all">
            <CardContent className="p-5">
              <div className="flex items-start justify-between mb-3">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600 font-bold text-lg">
                  {agent.fullName.charAt(0)}
                </div>
                <Badge variant={agent.isActive ? "default" : "secondary"} className="text-xs">
                  {agent.isActive ? "Active" : "Inactive"}
                </Badge>
              </div>
              <h3 className="font-bold text-slate-900">{agent.fullName}</h3>
              <p className="text-sm text-slate-500 mb-1">@{agent.username}</p>
              <p className="text-xs text-slate-400 mb-4">
                Created {new Date(agent.createdAt).toLocaleDateString()}
              </p>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" className="flex-1 gap-1.5 text-xs" onClick={() => openEdit(agent)}>
                  <Pencil className="w-3.5 h-3.5" /> Edit
                </Button>
                <Button size="sm" variant="outline" className="text-red-500 hover:text-red-600 hover:bg-red-50 px-3" onClick={() => setDeleteId(agent.id)}>
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit Chat Agent" : "Add Chat Agent"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label>Full Name *</Label>
              <Input placeholder="e.g. Rahim Uddin" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>Username *</Label>
              <Input placeholder="e.g. rahim" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>Password {editingId ? "(leave blank to keep)" : "*"}</Label>
              <Input type="password" placeholder={editingId ? "New password..." : "Password..."} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </div>
            {editingId && (
              <div className="flex items-center gap-3">
                <input type="checkbox" id="isActive" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} className="w-4 h-4" />
                <Label htmlFor="isActive">Account is Active</Label>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {editingId ? "Save Changes" : "Create Agent"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Agent?</AlertDialogTitle>
            <AlertDialogDescription>This will permanently remove this chat agent's account.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction className="bg-red-500 hover:bg-red-600" onClick={handleDelete}>
              {deleting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminLayout>
  );
}
