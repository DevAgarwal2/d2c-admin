"use client";

import { useCallback, useMemo, useState } from "react";
import { IKContext, IKUpload } from "imagekitio-react";
import {
  Check,
  Folder,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { toast } from "sonner";
import AdminShell from "@/components/AdminShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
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
import { deleteCategory, saveCategory, updateCategoryDetails } from "@/app/actions";

type Category = {
  id: string;
  name: string;
  description: string | null;
  icon: string | null;
};

const textareaClass =
  "flex min-h-[72px] w-full rounded-[2px] border border-ink/20 bg-cream-soft px-3 py-2 text-sm text-ink placeholder:text-ink/40 focus-visible:border-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass/35";

function imagePreview(value: string) {
  if (!value) return "";
  if (value.includes("ik.imagekit.io") && !value.includes("?")) return `${value}?tr=w-500,q-78`;
  return value;
}

function CategoryImagePicker({
  id,
  value,
  onChange,
  aspect = "aspect-[4/3]",
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  aspect?: string;
}) {
  const [uploading, setUploading] = useState(false);
  const inputId = `ik-cat-${id}`;
  const src = imagePreview(value);
  const authenticator = useCallback(async () => {
    const res = await fetch("/api/imagekit/auth");
    if (!res.ok) throw new Error("Auth failed");
    return res.json();
  }, []);

  return (
    <div className="space-y-2.5">
      <Label className="text-xs font-semibold uppercase tracking-[0.12em] text-ink/60">Collection photo</Label>
      <div className={`relative w-full overflow-hidden border border-ink/15 bg-sand/40 ${aspect}`}>
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-ink/45">No image</div>
        )}
      </div>
      <IKUpload
        fileName={`collection-${id}`}
        useUniqueFileName
        isPrivateFile={false}
        folder="/categories"
        accept="image/*"
        className="hidden"
        id={inputId}
        onUploadStart={() => setUploading(true)}
        onError={() => {
          setUploading(false);
          toast.error("Upload failed. Try a smaller file or paste a URL.");
        }}
        onSuccess={(response: any) => {
          setUploading(false);
          if (response?.url) {
            onChange(response.url);
            toast.success("Photo uploaded — remember to save.");
          }
        }}
      />
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => document.getElementById(inputId)?.click()}
          disabled={uploading}
        >
          {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
          {uploading ? "Uploading…" : "Upload photo"}
        </Button>
      </div>
      <Input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Or paste an image URL"
        className="text-xs"
      />
    </div>
  );
}

export default function CategoriesClient({
  initialCategories,
  initialImages,
  productCounts,
}: {
  initialCategories: Category[];
  initialImages: Record<string, string>;
  productCounts: Record<string, number>;
}) {
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [images, setImages] = useState<Record<string, string>>(initialImages);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editImage, setEditImage] = useState("");
  const [savingId, setSavingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [showNew, setShowNew] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newImage, setNewImage] = useState("");
  const [creating, setCreating] = useState(false);

  const authenticator = useCallback(async () => {
    const res = await fetch("/api/imagekit/auth");
    if (!res.ok) throw new Error("Auth failed");
    return res.json();
  }, []);

  const startEdit = (category: Category) => {
    setEditingId(category.id);
    setEditName(category.name);
    setEditDescription(category.description || "");
    setEditImage(images[category.id] || "");
  };

  const cancelEdit = () => {
    setEditingId(null);
  };

  const saveEdit = async (id: string) => {
    if (!editName.trim()) {
      toast.error("Collection name cannot be empty");
      return;
    }
    setSavingId(id);
    try {
      const formData = new FormData();
      formData.append("id", id);
      formData.append("name", editName.trim());
      formData.append("description", editDescription.trim());
      formData.append("image", editImage.trim());
      const result = await updateCategoryDetails(formData);
      if (result && (result as any).error) {
        toast.error((result as any).error);
        return;
      }
      setCategories((prev) =>
        prev.map((c) =>
          c.id === id ? { ...c, name: editName.trim(), description: editDescription.trim() } : c
        )
      );
      setImages((prev) => ({ ...prev, [id]: editImage.trim() }));
      setEditingId(null);
      toast.success("Collection updated — live on the storefront.");
    } catch (error) {
      console.error(error);
      toast.error("Failed to update collection");
    } finally {
      setSavingId(null);
    }
  };

  const removeCategory = async (id: string) => {
    setSavingId(id);
    try {
      const formData = new FormData();
      formData.append("id", id);
      const result = await deleteCategory(formData);
      if (result && (result as any).success) {
        setCategories((prev) => prev.filter((c) => c.id !== id));
        toast.success("Collection deleted");
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to delete collection");
    } finally {
      setSavingId(null);
      setDeleteId(null);
    }
  };

  const createCategory = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!newName.trim()) {
      toast.error("Enter a collection name");
      return;
    }
    setCreating(true);
    try {
      const formData = new FormData();
      formData.append("name", newName.trim());
      formData.append("description", newDescription.trim());
      formData.append("image", newImage.trim());
      const result = await saveCategory(formData);
      if (result && (result as any).error === "missing_name") {
        toast.error("Enter a collection name");
        return;
      }
      if (result && (result as any).error === "duplicate_id") {
        toast.error("A collection with a similar name already exists");
        return;
      }
      if (result && (result as any).error) {
        toast.error((result as any).error);
        return;
      }
      const id = (result as any).id as string;
      const created: Category = {
        id,
        name: newName.trim(),
        description: newDescription.trim(),
        icon: "",
      };
      setCategories((prev) => [...prev, created]);
      setImages((prev) => ({ ...prev, [id]: newImage.trim() }));
      setNewName("");
      setNewDescription("");
      setNewImage("");
      setShowNew(false);
      toast.success("Collection added — it now appears on the storefront.");
    } catch (error) {
      console.error(error);
      toast.error("Failed to create collection");
    } finally {
      setCreating(false);
    }
  };

  const sortedCategories = useMemo(
    () => [...categories].sort((a, b) => (productCounts[b.id] || 0) - (productCounts[a.id] || 0)),
    [categories, productCounts]
  );

  return (
    <IKContext
      publicKey={process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY!}
      urlEndpoint={process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT!}
      authenticator={authenticator}
      transformationPosition="path"
    >
      <AdminShell
        title="Collections"
        subtitle="Edit collection names, taglines and photos. These cards appear on the homepage, menus and shop filters."
        actions={
          <Button size="sm" onClick={() => setShowNew((v) => !v)}>
            {showNew ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {showNew ? "Close" : "Add collection"}
          </Button>
        }
      >
        {showNew && (
          <Card className="mb-6">
            <CardContent className="pt-5">
              <form onSubmit={createCategory} className="grid gap-5 md:grid-cols-[minmax(0,220px)_1fr]">
                <CategoryImagePicker id="new" value={newImage} onChange={setNewImage} aspect="aspect-[4/5]" />
                <div className="space-y-4">
                  <div>
                    <h2 className="font-display text-2xl leading-none">New collection</h2>
                    <p className="mt-1.5 text-sm text-ink/60">
                      Give it a short name and a one-line tagline. Products can be assigned to it when editing a product.
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="newName" className="text-sm font-semibold">Collection name</Label>
                    <Input
                      id="newName"
                      value={newName}
                      onChange={(event) => setNewName(event.target.value)}
                      placeholder="e.g. Temple Decor"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="newDescription" className="text-sm font-semibold">One-line tagline</Label>
                    <textarea
                      id="newDescription"
                      className={textareaClass}
                      value={newDescription}
                      onChange={(event) => setNewDescription(event.target.value)}
                      placeholder="Shown under the collection card on the homepage"
                    />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button type="button" variant="outline" onClick={() => setShowNew(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" disabled={creating}>
                      {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                      {creating ? "Creating…" : "Create collection"}
                    </Button>
                  </div>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {sortedCategories.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-14 text-center">
              <Folder className="mb-3 h-10 w-10 text-ink/25" />
              <p className="text-ink/60">No collections yet.</p>
              <Button className="mt-4" onClick={() => setShowNew(true)}>
                <Plus className="h-4 w-4" /> Add your first collection
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {sortedCategories.map((category) => {
              const editing = editingId === category.id;
              const image = editing ? editImage : images[category.id] || "";
              const count = productCounts[category.id] || 0;
              return (
                <Card key={category.id} className="overflow-hidden">
                  {editing ? (
                    <CardContent className="space-y-4 pt-5">
                      <div className="flex items-center justify-between gap-2">
                        <h2 className="font-display text-2xl leading-none">Edit collection</h2>
                        <span className="font-mono text-[0.68rem] text-ink/40">{category.id}</span>
                      </div>
                      <CategoryImagePicker id={category.id} value={editImage} onChange={setEditImage} aspect="aspect-[4/3]" />
                      <div className="space-y-2">
                        <Label htmlFor={`name-${category.id}`} className="text-sm font-semibold">Name</Label>
                        <Input
                          id={`name-${category.id}`}
                          value={editName}
                          onChange={(event) => setEditName(event.target.value)}
                          autoFocus
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor={`desc-${category.id}`} className="text-sm font-semibold">Tagline</Label>
                        <textarea
                          id={`desc-${category.id}`}
                          className={textareaClass}
                          value={editDescription}
                          onChange={(event) => setEditDescription(event.target.value)}
                          placeholder="A short line shown under this collection card"
                        />
                      </div>
                      <div className="flex flex-wrap gap-2 pt-1">
                        <Button type="button" variant="outline" size="sm" onClick={cancelEdit}>
                          Cancel
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => saveEdit(category.id)}
                          disabled={savingId === category.id}
                        >
                          {savingId === category.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                          Save collection
                        </Button>
                      </div>
                    </CardContent>
                  ) : (
                    <>
                      <div className="grid grid-cols-2 border-b border-ink/10">
                        <div className="relative aspect-[4/3] bg-sand/50">
                          {image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={imagePreview(image)} alt={category.name} className="h-full w-full object-cover" />
                          ) : (
                            <div className="flex h-full items-center justify-center text-xs text-ink/40">No photo</div>
                          )}
                        </div>
                        <div className="flex flex-col justify-between p-4">
                          <div>
                            <p className="text-[0.6rem] font-bold uppercase tracking-[0.16em] text-brass-deep">
                              {count} {count === 1 ? "piece" : "pieces"}
                            </p>
                            <h2 className="mt-1.5 font-display text-[1.65rem] leading-[0.98]">{category.name}</h2>
                            <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-ink/60">
                              {category.description || "No tagline yet."}
                            </p>
                          </div>
                          <p className="mt-2 truncate font-mono text-[0.65rem] text-ink/35">{category.id}</p>
                        </div>
                      </div>
                      <CardContent className="flex items-center justify-between gap-2 py-4">
                        <Button variant="outline" size="sm" onClick={() => startEdit(category)}>
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setDeleteId(category.id)}
                          className="text-ink/45 hover:bg-terracotta/10 hover:text-terracotta"
                          aria-label={`Delete ${category.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </CardContent>
                    </>
                  )}
                </Card>
              );
            })}
          </div>
        )}

        <AlertDialog open={deleteId !== null} onOpenChange={(open) => !open && setDeleteId(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle className="font-display text-2xl">Delete this collection?</AlertDialogTitle>
              <AlertDialogDescription>
                Products in this collection will need to be reassigned. This cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setDeleteId(null)}>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => deleteId && removeCategory(deleteId)}
                className="bg-terracotta text-cream hover:bg-terracotta-deep"
              >
                Delete collection
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </AdminShell>
    </IKContext>
  );
}
