import { useState } from "react";
import {
  useListPackages,
  useCreatePackage,
  useUpdatePackage,
  useDeletePackage,
  getListPackagesQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { Plus, Pencil, Trash2, Loader2, PackageSearch, Zap } from "lucide-react";

type PackageForm = {
  packageName: string;
  speed: string;
  price: string;
  installationCharge: string;
  description: string;
  image: string;
};

const emptyForm: PackageForm = {
  packageName: "",
  speed: "",
  price: "",
  installationCharge: "",
  description: "",
  image: "",
};

export default function AdminPackagesPage() {
  const { data: packages, isLoading } = useListPackages();
  const createMutation = useCreatePackage();
  const updateMutation = useUpdatePackage();
  const deleteMutation = useDeletePackage();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<PackageForm>(emptyForm);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const refresh = () => queryClient.invalidateQueries({ queryKey: getListPackagesQueryKey() });

  const openAdd = () => {
    setEditingId(null);
    setForm(emptyForm);
    setDialogOpen(true);
  };

  const openEdit = (pkg: any) => {
    setEditingId(pkg.id);
    setForm({
      packageName: pkg.packageName,
      speed: pkg.speed,
      price: String(pkg.price),
      installationCharge: String(pkg.installationCharge),
      description: pkg.description || "",
      image: pkg.image || "",
    });
    setDialogOpen(true);
  };

  const handleSave = () => {
    if (!form.packageName || !form.speed || !form.price || !form.installationCharge) {
      toast({ title: "Please fill in all required fields", variant: "destructive" });
      return;
    }
    const data = {
      packageName: form.packageName,
      speed: form.speed,
      price: parseFloat(form.price),
      installationCharge: parseFloat(form.installationCharge),
      description: form.description || null,
      image: form.image || null,
    };

    if (editingId) {
      updateMutation.mutate(
        { id: editingId, data },
        {
          onSuccess: () => {
            toast({ title: "Package updated" });
            setDialogOpen(false);
            refresh();
          },
          onError: () => toast({ title: "Failed to update package", variant: "destructive" }),
        }
      );
    } else {
      createMutation.mutate(
        { data },
        {
          onSuccess: () => {
            toast({ title: "Package created" });
            setDialogOpen(false);
            refresh();
          },
          onError: () => toast({ title: "Failed to create package", variant: "destructive" }),
        }
      );
    }
  };

  const handleDelete = () => {
    if (!deleteId) return;
    deleteMutation.mutate(
      { id: deleteId },
      {
        onSuccess: () => {
          toast({ title: "Package deleted" });
          setDeleteId(null);
          refresh();
        },
        onError: () => toast({ title: "Failed to delete package", variant: "destructive" }),
      }
    );
  };

  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Packages</h1>
          <p className="text-slate-500 text-sm mt-1">Manage your internet service packages</p>
        </div>
        <Button onClick={openAdd} className="gap-2">
          <Plus className="w-4 h-4" />
          Add Package
        </Button>
      </div>

      {isLoading && (
        <div className="flex justify-center py-20">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      )}

      {!isLoading && (!packages || packages.length === 0) && (
        <Card className="border-0 shadow-sm bg-white">
          <CardContent className="py-16 text-center text-slate-400">
            <PackageSearch className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="font-medium">No packages yet</p>
            <p className="text-sm mt-1">Click "Add Package" to create your first package.</p>
          </CardContent>
        </Card>
      )}

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {packages?.map((pkg) => (
          <Card key={pkg.id} className="border-0 shadow-sm bg-white hover:shadow-md transition-shadow overflow-hidden">
            {pkg.image && (
              <div className="h-40 overflow-hidden bg-slate-100">
                <img src={pkg.image} alt={pkg.packageName} className="w-full h-full object-cover" />
              </div>
            )}
            <CardContent className="p-5">
              <div className="flex items-start justify-between mb-2">
                <h3 className="font-bold text-slate-900">{pkg.packageName}</h3>
                <span className="text-xl font-extrabold text-primary">${pkg.price}</span>
              </div>
              <div className="flex items-center gap-1.5 mb-2">
                <Zap className="w-3.5 h-3.5 text-blue-500" />
                <span className="text-sm text-blue-600 font-medium">{pkg.speed}</span>
              </div>
              {pkg.description && (
                <p className="text-sm text-slate-500 mb-3 line-clamp-2">{pkg.description}</p>
              )}
              <p className="text-xs text-slate-400 mb-4">Install: ${pkg.installationCharge}</p>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1 gap-1.5"
                  onClick={() => openEdit(pkg)}
                >
                  <Pencil className="w-3.5 h-3.5" />
                  Edit
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="text-red-500 hover:text-red-600 hover:bg-red-50 gap-1.5"
                  onClick={() => setDeleteId(pkg.id)}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit Package" : "Add Package"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2 space-y-1.5">
                <Label>Package Name *</Label>
                <Input placeholder="e.g. Premium 100Mbps" value={form.packageName} onChange={(e) => setForm({ ...form, packageName: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label>Speed *</Label>
                <Input placeholder="e.g. 100 Mbps" value={form.speed} onChange={(e) => setForm({ ...form, speed: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label>Monthly Price ($) *</Label>
                <Input type="number" placeholder="49.99" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label>Installation Charge ($) *</Label>
                <Input type="number" placeholder="50.00" value={form.installationCharge} onChange={(e) => setForm({ ...form, installationCharge: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label>Image URL</Label>
                <Input placeholder="https://..." value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} />
              </div>
              <div className="col-span-2 space-y-1.5">
                <Label>Description</Label>
                <Textarea placeholder="Package details..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {editingId ? "Save Changes" : "Create Package"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Package?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. The package will be permanently removed.
            </AlertDialogDescription>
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
