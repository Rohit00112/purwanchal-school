"use client";

import * as React from "react";
import Image from "next/image";
import { Award, CheckCircle2, Edit3, Eye, EyeOff, Plus, Trash2, X } from "lucide-react";
import {
  createAchievement,
  deleteAchievement,
  updateAchievement,
  type AchievementFormData,
} from "@/server/actions/admin";
import { ImageUpload } from "@/components/admin/ImageUpload";

export interface AdminAchievementItem {
  id: string;
  title: string;
  description: string | null;
  category: string | null;
  year: number | null;
  imageUrl: string | null;
  isPublished: boolean;
  sortOrder: number;
}

const ACHIEVEMENT_CATEGORIES = [
  "Academic",
  "Sports",
  "Co-Curricular",
  "Institutional",
  "Alumni",
];

export function AchievementsManager({
  initialAchievements,
}: {
  initialAchievements: AdminAchievementItem[];
}) {
  const [items, setItems] = React.useState<AdminAchievementItem[]>(initialAchievements);
  const [selectedCategory, setSelectedCategory] = React.useState("ALL");
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [editingItem, setEditingItem] = React.useState<AdminAchievementItem | null>(null);

  const [formTitle, setFormTitle] = React.useState("");
  const [formCategory, setFormCategory] = React.useState("Academic");
  const [formYear, setFormYear] = React.useState(String(new Date().getFullYear()));
  const [formDescription, setFormDescription] = React.useState("");
  const [formImageUrl, setFormImageUrl] = React.useState("");
  const [formSortOrder, setFormSortOrder] = React.useState("0");
  const [formPublished, setFormPublished] = React.useState(true);

  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [statusMessage, setStatusMessage] = React.useState<string | null>(null);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  const showToast = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(null), 3500);
  };

  const openAddModal = () => {
    setEditingItem(null);
    setFormTitle("");
    setFormCategory("Academic");
    setFormYear(String(new Date().getFullYear()));
    setFormDescription("");
    setFormImageUrl("");
    setFormSortOrder("0");
    setFormPublished(true);
    setErrorMessage(null);
    setIsModalOpen(true);
  };

  const openEditModal = (item: AdminAchievementItem) => {
    setEditingItem(item);
    setFormTitle(item.title);
    setFormCategory(item.category || "Academic");
    setFormYear(item.year ? String(item.year) : "");
    setFormDescription(item.description || "");
    setFormImageUrl(item.imageUrl || "");
    setFormSortOrder(String(item.sortOrder ?? 0));
    setFormPublished(item.isPublished);
    setErrorMessage(null);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (formTitle.trim().length < 3) {
      setErrorMessage("Please enter a title of at least 3 characters.");
      return;
    }

    const parsedYear = formYear.trim() ? Number.parseInt(formYear.trim(), 10) : null;
    if (formYear.trim() && (Number.isNaN(parsedYear) || (parsedYear as number) < 1990 || (parsedYear as number) > 2100)) {
      setErrorMessage("Year must be a valid year between 1990 and 2100.");
      return;
    }

    const parsedSort = Math.max(0, Number.parseInt(formSortOrder || "0", 10) || 0);

    const payload: AchievementFormData = {
      title: formTitle.trim(),
      category: formCategory.trim() || "Academic",
      year: parsedYear,
      description: formDescription.trim() || undefined,
      imageUrl: formImageUrl.trim() || undefined,
      sortOrder: parsedSort,
      isPublished: formPublished,
    };

    setIsSubmitting(true);
    try {
      if (editingItem) {
        const res = await updateAchievement(editingItem.id, payload);
        setItems((prev) => prev.map((it) => (it.id === editingItem.id ? res.achievement : it)));
        showToast("Achievement updated.");
      } else {
        const res = await createAchievement(payload);
        setItems((prev) => [res.achievement, ...prev]);
        showToast("Achievement added to gallery showcase.");
      }
      setIsModalOpen(false);
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : "Failed to save achievement.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTogglePublished = async (item: AdminAchievementItem) => {
    setIsSubmitting(true);
    try {
      const res = await updateAchievement(item.id, { isPublished: !item.isPublished });
      setItems((prev) => prev.map((it) => (it.id === item.id ? res.achievement : it)));
      showToast(res.achievement.isPublished ? "Achievement published to gallery." : "Moved to draft.");
    } catch {
      alert("Failed to update publication status.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Remove this achievement from the school archive?")) return;
    setIsSubmitting(true);
    try {
      await deleteAchievement(id);
      setItems((prev) => prev.filter((it) => it.id !== id));
      showToast("Achievement deleted.");
    } catch {
      alert("Failed to delete achievement.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const categoriesInUse = Array.from(
    new Set([
      ...ACHIEVEMENT_CATEGORIES,
      ...items.map((it) => it.category).filter((c): c is string => Boolean(c)),
    ])
  );

  const filtered = React.useMemo(() => {
    if (selectedCategory === "ALL") return items;
    return items.filter((it) => (it.category || "Academic") === selectedCategory);
  }, [items, selectedCategory]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-xl border border-line bg-white p-5 shadow-xs">
        <div>
          <h2 className="font-serif text-lg font-bold text-ink">
            Gallery Achievements Showcase
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Publish verified student honors, board recognitions, sports trophies, and school milestones shown in the Gallery Achievements section.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {statusMessage && (
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg inline-flex items-center gap-1.5">
              <CheckCircle2 className="size-3.5" aria-hidden="true" />
              {statusMessage}
            </span>
          )}
          <button
            type="button"
            onClick={openAddModal}
            className="btn btn-primary !min-h-10 !text-xs !font-semibold inline-flex items-center gap-2"
          >
            <Plus className="size-4" aria-hidden="true" />
            <span>Add Achievement</span>
          </button>
        </div>
      </div>

      {/* Category Filter */}
      <div className="rounded-xl border border-line bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory("ALL")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
              selectedCategory === "ALL"
                ? "bg-brand-900 text-white shadow-xs"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            <span>All</span>
            <span className={`rounded px-1.5 py-0.2 text-[10px] font-bold ${
              selectedCategory === "ALL" ? "bg-white/20 text-white" : "bg-white text-slate-700"
            }`}>
              {items.length}
            </span>
          </button>

          {categoriesInUse.map((cat) => {
            const count = items.filter((it) => (it.category || "Academic") === cat).length;
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  active
                    ? "bg-brand-900 text-white shadow-xs"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                <span>{cat}</span>
                <span className={`rounded px-1.5 py-0.2 text-[10px] font-bold ${
                  active ? "bg-white/20 text-white" : "bg-white text-slate-700"
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-line bg-white p-12 text-center shadow-xs">
          <Award className="size-10 text-slate-300 mx-auto mb-3" aria-hidden="true" />
          <h3 className="font-serif text-base font-bold text-ink">
            No custom achievements added yet
          </h3>
          <p className="mt-1 text-xs text-slate-500 max-w-md mx-auto">
            Until custom awards or milestones are published here, the public Gallery Achievements section displays Purwanchal&apos;s verified institutional milestones.
          </p>
          <button
            type="button"
            onClick={openAddModal}
            className="btn btn-outline !min-h-9 !text-xs mt-4"
          >
            + Add First Achievement
          </button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-line bg-white overflow-hidden shadow-xs flex flex-col justify-between"
            >
              <div>
                <div className="relative aspect-video w-full bg-slate-100 overflow-hidden flex items-center justify-center">
                  {item.imageUrl ? (
                    <Image
                      src={item.imageUrl}
                      alt={item.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover"
                      unoptimized={item.imageUrl.startsWith("http")}
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-brand-700/50 gap-1">
                      <Award className="size-8" aria-hidden="true" />
                      <span className="text-[11px] font-semibold">No Photo Attached</span>
                    </div>
                  )}

                  <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                    {item.year && (
                      <span className="rounded bg-brand-950/90 text-sun-300 px-2 py-0.5 text-[10px] font-bold">
                        {item.year}
                      </span>
                    )}
                    <span className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                      item.isPublished ? "bg-emerald-600 text-white" : "bg-amber-100 text-amber-800"
                    }`}>
                      {item.isPublished ? "Published" : "Draft"}
                    </span>
                  </div>
                </div>

                <div className="p-4">
                  <span className="rounded bg-brand-50 px-2 py-0.5 text-[10px] font-bold text-brand-700">
                    {item.category || "Academic"}
                  </span>
                  <h3 className="mt-2 font-serif text-sm font-bold text-ink line-clamp-2">
                    {item.title}
                  </h3>
                  {item.description && (
                    <p className="mt-1 text-xs text-slate-500 line-clamp-3">
                      {item.description}
                    </p>
                  )}
                </div>
              </div>

              <div className="border-t border-line p-3 bg-slate-50/50 flex items-center justify-between gap-2">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => handleTogglePublished(item)}
                  className="text-[11px] font-bold text-brand-700 hover:underline inline-flex items-center gap-1"
                >
                  {item.isPublished ? (
                    <>
                      <EyeOff className="size-3.5" aria-hidden="true" />
                      <span>Unpublish</span>
                    </>
                  ) : (
                    <>
                      <Eye className="size-3.5" aria-hidden="true" />
                      <span>Publish</span>
                    </>
                  )}
                </button>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => openEditModal(item)}
                    className="p-1.5 rounded text-slate-500 hover:text-brand-700 hover:bg-brand-50 transition-colors"
                    title="Edit Achievement"
                  >
                    <Edit3 className="size-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => handleDelete(item.id)}
                    className="p-1.5 rounded text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                    title="Delete Achievement"
                  >
                    <Trash2 className="size-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-line bg-white p-6 sm:p-8 shadow-2xl">
            <div className="flex items-start justify-between border-b border-line pb-4">
              <div>
                <span className="rounded bg-brand-50 px-2 py-0.5 text-xs font-bold text-brand-700">
                  Gallery Showcase
                </span>
                <h2 className="mt-2 font-serif text-2xl font-bold text-ink">
                  {editingItem ? "Edit Achievement" : "Add Achievement"}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                aria-label="Close modal"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4 text-xs">
              {errorMessage && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-red-700 font-semibold">
                  {errorMessage}
                </div>
              )}

              <div>
                <label htmlFor="ach-title" className="font-bold text-slate-700 block mb-1">
                  Achievement Title *
                </label>
                <input
                  id="ach-title"
                  type="text"
                  required
                  placeholder="e.g., District-Level Inter-School Science Exhibition Winner"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="w-full rounded-lg border border-line p-2.5 text-xs text-ink placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-brand-700"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label htmlFor="ach-category" className="font-bold text-slate-700 block mb-1">
                    Category
                  </label>
                  <select
                    id="ach-category"
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full rounded-lg border border-line p-2.5 text-xs text-ink focus:outline-hidden focus:ring-2 focus:ring-brand-700"
                  >
                    {ACHIEVEMENT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="ach-year" className="font-bold text-slate-700 block mb-1">
                    Year (AD)
                  </label>
                  <input
                    id="ach-year"
                    type="number"
                    min={1990}
                    max={2100}
                    placeholder="2026"
                    value={formYear}
                    onChange={(e) => setFormYear(e.target.value)}
                    className="w-full rounded-lg border border-line p-2.5 text-xs text-ink focus:outline-hidden focus:ring-2 focus:ring-brand-700"
                  />
                </div>

                <div>
                  <label htmlFor="ach-order" className="font-bold text-slate-700 block mb-1">
                    Display Order
                  </label>
                  <input
                    id="ach-order"
                    type="number"
                    min={0}
                    value={formSortOrder}
                    onChange={(e) => setFormSortOrder(e.target.value)}
                    className="w-full rounded-lg border border-line p-2.5 text-xs text-ink focus:outline-hidden focus:ring-2 focus:ring-brand-700"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="ach-desc" className="font-bold text-slate-700 block mb-1">
                  Description / Details
                </label>
                <textarea
                  id="ach-desc"
                  rows={3}
                  placeholder="Include recipient name, level/grade, event context, or recognition summary..."
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  className="w-full rounded-lg border border-line p-2.5 text-xs text-ink placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-brand-700"
                />
              </div>

              <ImageUpload
                value={formImageUrl}
                onChange={setFormImageUrl}
                label="Achievement Photograph (Optional)"
                description="Upload an award ceremony, certificate, trophy, or event photograph."
              />

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="achPublishedToggle"
                  checked={formPublished}
                  onChange={(e) => setFormPublished(e.target.checked)}
                  className="rounded border-line text-brand-700 focus:ring-brand-700 size-4"
                />
                <label htmlFor="achPublishedToggle" className="font-semibold text-slate-700 cursor-pointer">
                  Publish immediately on public Gallery Achievements section
                </label>
              </div>

              <div className="border-t border-line pt-4 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="btn btn-ghost !min-h-9 !text-xs text-slate-500"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn btn-primary !min-h-9 !text-xs font-semibold"
                >
                  {isSubmitting ? "Saving..." : editingItem ? "Save Changes" : "Save Achievement"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
