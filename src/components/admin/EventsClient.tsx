"use client";

import * as React from "react";
import Image from "next/image";
import {
  Calendar as CalendarIcon,
  Search,
  Plus,
  Edit,
  Trash2,
  X,
  MapPin,
  Star,
  Eye,
  Camera,
  CheckCircle2,
  Clock,
  AlertCircle,
  Sparkles,
} from "lucide-react";
import {
  createEvent,
  updateEvent,
  deleteEvent,
  EventFormData,
} from "@/server/actions/admin";
import { ImageUpload } from "@/components/admin/ImageUpload";
import { DualDatePicker } from "@/components/admin/DualDatePicker";
import { formatDateShort } from "@/lib/utils";
import { adToBs } from "@/lib/utils/nepaliDate";
import { isEventRecent } from "@/lib/utils/events";
import { PublicationStatus } from "@prisma/client";

interface EventPhotoItem {
  id?: string;
  imageUrl: string;
  caption: string | null;
  sortOrder: number;
}

interface EventItem {
  id: string;
  title: string;
  slug: string;
  category: string;
  description: string | null;
  content: string | null;
  recapSummary: string | null;
  highlights: string | null;
  imageUrl: string | null;
  location: string | null;
  startDate: Date | string;
  endDate: Date | string | null;
  isCompleted: boolean;
  isRecentHighlight: boolean;
  status: PublicationStatus;
  isFeatured: boolean;
  photos?: EventPhotoItem[];
  createdAt: Date | string;
}

const EVENT_CATEGORIES = [
  "General",
  "Academic",
  "Sports",
  "Cultural",
  "Co-Curricular",
  "Ceremony",
];

type EventFilterTab = "ALL" | "UPCOMING" | "RECENT" | "DRAFT" | "ARCHIVED";

function toDateInputValue(dateVal: Date | string | null | undefined): string {
  if (!dateVal) return "";
  const d = new Date(dateVal);
  if (isNaN(d.getTime())) return "";
  return d.toISOString().split("T")[0];
}

export function EventsClient({
  initialEvents,
  loadError = false,
}: {
  initialEvents: EventItem[];
  loadError?: boolean;
}) {
  const [events, setEvents] = React.useState<EventItem[]>(initialEvents);
  const [prevInitialEvents, setPrevInitialEvents] = React.useState<EventItem[]>(initialEvents);
  if (initialEvents !== prevInitialEvents) {
    setPrevInitialEvents(initialEvents);
    setEvents(initialEvents);
  }
  const [searchQuery, setSearchQuery] = React.useState("");
  const [selectedTab, setSelectedTab] = React.useState<EventFilterTab>("ALL");
  const [selectedCategory, setSelectedCategory] = React.useState<string>("ALL");
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [editingEvent, setEditingEvent] = React.useState<EventItem | null>(null);

  // Form states
  const [formTitle, setFormTitle] = React.useState("");
  const [formCategory, setFormCategory] = React.useState("General");
  const [formDescription, setFormDescription] = React.useState("");
  const [formContent, setFormContent] = React.useState("");
  const [formRecapSummary, setFormRecapSummary] = React.useState("");
  const [formHighlights, setFormHighlights] = React.useState("");
  const [formLocation, setFormLocation] = React.useState("");
  const [formStartDate, setFormStartDate] = React.useState("");
  const [formEndDate, setFormEndDate] = React.useState("");
  const [formImage, setFormImage] = React.useState("");
  const [formIsCompleted, setFormIsCompleted] = React.useState(false);
  const [formIsRecentHighlight, setFormIsRecentHighlight] = React.useState(false);
  const [formStatus, setFormStatus] = React.useState<PublicationStatus>(
    PublicationStatus.PUBLISHED
  );
  const [formFeatured, setFormFeatured] = React.useState(false);
  const [formPhotos, setFormPhotos] = React.useState<EventPhotoItem[]>([]);
  const [newRecapPhotoUrl, setNewRecapPhotoUrl] = React.useState("");

  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [actionSuccess, setActionSuccess] = React.useState<string | null>(null);
  const [formError, setFormError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!isModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isModalOpen]);

  const tabCounts = React.useMemo(() => {
    return {
      ALL: events.length,
      UPCOMING: events.filter(
        (ev) => ev.status === PublicationStatus.PUBLISHED && !isEventRecent(ev)
      ).length,
      RECENT: events.filter(
        (ev) => ev.status === PublicationStatus.PUBLISHED && isEventRecent(ev)
      ).length,
      DRAFT: events.filter((ev) => ev.status === PublicationStatus.DRAFT).length,
      ARCHIVED: events.filter((ev) => ev.status === PublicationStatus.ARCHIVED).length,
    };
  }, [events]);

  const openCreateModal = (presetRecent = false) => {
    const defaultDate = new Date();
    if (!presetRecent) {
      defaultDate.setDate(defaultDate.getDate() + 1);
    } else {
      defaultDate.setDate(defaultDate.getDate() - 1);
    }

    setEditingEvent(null);
    setFormTitle("");
    setFormCategory("General");
    setFormDescription("");
    setFormContent("");
    setFormRecapSummary("");
    setFormHighlights("");
    setFormLocation("Purwanchal Secondary Boarding School Pathshala College Campus, Tarahara");
    setFormStartDate(defaultDate.toISOString().split("T")[0]);
    setFormEndDate("");
    setFormImage("");
    setFormIsCompleted(presetRecent);
    setFormIsRecentHighlight(presetRecent);
    setFormStatus(PublicationStatus.PUBLISHED);
    setFormFeatured(false);
    setFormPhotos([]);
    setNewRecapPhotoUrl("");
    setFormError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (event: EventItem) => {
    setEditingEvent(event);
    setFormTitle(event.title);
    setFormCategory(event.category || "General");
    setFormDescription(event.description || "");
    setFormContent(event.content || "");
    setFormRecapSummary(event.recapSummary || "");
    setFormHighlights(event.highlights || "");
    setFormLocation(event.location || "");
    setFormStartDate(toDateInputValue(event.startDate));
    setFormEndDate(toDateInputValue(event.endDate));
    setFormImage(event.imageUrl || "");
    setFormIsCompleted(!!event.isCompleted);
    setFormIsRecentHighlight(!!event.isRecentHighlight);
    setFormStatus(event.status);
    setFormFeatured(event.isFeatured);
    setFormPhotos(
      (event.photos || []).map((p, idx) => ({
        id: p.id,
        imageUrl: p.imageUrl,
        caption: p.caption || "",
        sortOrder: p.sortOrder ?? idx,
      }))
    );
    setNewRecapPhotoUrl("");
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleAddRecapPhoto = (url: string) => {
    if (!url.trim()) return;
    setFormPhotos((prev) => [
      ...prev,
      {
        imageUrl: url.trim(),
        caption: "",
        sortOrder: prev.length,
      },
    ]);
    setNewRecapPhotoUrl("");
  };

  const handlePhotoCaptionChange = (index: number, caption: string) => {
    setFormPhotos((prev) =>
      prev.map((photo, idx) => (idx === index ? { ...photo, caption } : photo))
    );
  };

  const handleRemovePhoto = (index: number) => {
    setFormPhotos((prev) =>
      prev
        .filter((_, idx) => idx !== index)
        .map((photo, idx) => ({ ...photo, sortOrder: idx }))
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!formTitle.trim() || !formStartDate) {
      setFormError("Please provide an event title and start date.");
      return;
    }

    setIsSubmitting(true);
    try {
      const payload: EventFormData = {
        title: formTitle,
        category: formCategory,
        description: formDescription || undefined,
        content: formContent || undefined,
        recapSummary: formRecapSummary || undefined,
        highlights: formHighlights || undefined,
        location: formLocation || undefined,
        startDate: formStartDate,
        endDate: formEndDate || undefined,
        imageUrl: formImage || undefined,
        isCompleted: formIsCompleted,
        isRecentHighlight: formIsRecentHighlight,
        status: formStatus,
        isFeatured: formFeatured,
        photos: formPhotos.map((p, idx) => ({
          imageUrl: p.imageUrl,
          caption: p.caption || undefined,
          sortOrder: idx,
        })),
      };

      if (editingEvent) {
        const res = await updateEvent(editingEvent.id, payload);
        setEvents((prev) =>
          prev.map((item) => (item.id === editingEvent.id ? { ...item, ...res.event } : item))
        );
        setActionSuccess("Event updated successfully.");
      } else {
        const res = await createEvent(payload);
        setEvents((prev) => [res.event, ...prev]);
        setActionSuccess(
          formIsCompleted
            ? "Recent event logged successfully."
            : "New event scheduled successfully."
        );
      }

      setIsModalOpen(false);
      setTimeout(() => setActionSuccess(null), 3500);
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : "Failed to save event.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleMarkCompleted = async (event: EventItem) => {
    setIsSubmitting(true);
    try {
      const res = await updateEvent(event.id, { isCompleted: !event.isCompleted });
      setEvents((prev) =>
        prev.map((item) => (item.id === event.id ? { ...item, ...res.event } : item))
      );
      setActionSuccess(
        !event.isCompleted
          ? "Event moved to Recent / Completed events."
          : "Event completion flag cleared."
      );
      setTimeout(() => setActionSuccess(null), 3000);
    } catch {
      alert("Failed to update event status.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to remove this event from the school calendar?")) {
      return;
    }
    setIsSubmitting(true);
    try {
      await deleteEvent(id);
      setEvents((prev) => prev.filter((e) => e.id !== id));
      setActionSuccess("Event deleted.");
      setTimeout(() => setActionSuccess(null), 3000);
    } catch {
      alert("Failed to delete event.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const filtered = React.useMemo(() => {
    return events.filter((ev) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        q === "" ||
        ev.title.toLowerCase().includes(q) ||
        (ev.description && ev.description.toLowerCase().includes(q)) ||
        (ev.recapSummary && ev.recapSummary.toLowerCase().includes(q)) ||
        (ev.location && ev.location.toLowerCase().includes(q));

      const recent = isEventRecent(ev);
      const matchesTab =
        selectedTab === "ALL" ||
        (selectedTab === "UPCOMING" &&
          ev.status === PublicationStatus.PUBLISHED &&
          !recent) ||
        (selectedTab === "RECENT" &&
          ev.status === PublicationStatus.PUBLISHED &&
          recent) ||
        (selectedTab === "DRAFT" && ev.status === PublicationStatus.DRAFT) ||
        (selectedTab === "ARCHIVED" && ev.status === PublicationStatus.ARCHIVED);

      const matchesCategory =
        selectedCategory === "ALL" ||
        (ev.category || "General").toLowerCase() === selectedCategory.toLowerCase();

      return matchesSearch && matchesTab && matchesCategory;
    });
  }, [events, searchQuery, selectedTab, selectedCategory]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 rounded-2xl border border-line bg-white p-6 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded bg-sun-50 px-2 py-0.5 text-xs font-bold text-sun-600">
              Academic Calendar &amp; Recaps
            </span>
            <span className="text-slate-300">·</span>
            <span className="text-xs text-slate-500">Upcoming &amp; Recent Events</span>
          </div>
          <h1 className="mt-2 font-serif text-2xl sm:text-3xl font-bold text-ink">
            Events &amp; Recent Activities
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-500">
            Schedule upcoming campus events and maintain recent event recaps, highlights, and photo galleries.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {actionSuccess && (
            <span
              role="status"
              className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg"
            >
              ✓ {actionSuccess}
            </span>
          )}
          <button
            type="button"
            onClick={() => openCreateModal(true)}
            className="btn btn-outline !min-h-10 !text-xs !font-semibold inline-flex items-center gap-2"
          >
            <Camera className="size-4" aria-hidden="true" />
            <span>Log Recent Event</span>
          </button>
          <button
            type="button"
            onClick={() => openCreateModal(false)}
            className="btn btn-primary !min-h-10 !text-xs !font-semibold inline-flex items-center gap-2"
          >
            <Plus className="size-4" aria-hidden="true" />
            <span>Schedule New Event</span>
          </button>
        </div>
      </div>

      {loadError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-700 flex items-center gap-2"
        >
          <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
          <span>Database connection unavailable right now. Events could not be loaded.</span>
        </div>
      )}

      {/* Filter Bar */}
      <div className="rounded-xl border border-line bg-white p-4 space-y-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-2 border-b border-line pb-3">
          {(
            [
              { key: "ALL", label: "All Events" },
              { key: "UPCOMING", label: "Upcoming" },
              { key: "RECENT", label: "Recent / Past" },
              { key: "DRAFT", label: "Drafts" },
              { key: "ARCHIVED", label: "Archived" },
            ] as const
          ).map((tab) => {
            const active = selectedTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setSelectedTab(tab.key)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  active
                    ? "bg-brand-900 text-white shadow-xs"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded px-1.5 py-0.2 text-[10px] font-bold ${
                    active ? "bg-white/20 text-white" : "bg-white text-slate-700"
                  }`}
                >
                  {tabCounts[tab.key]}
                </span>
              </button>
            );
          })}
        </div>

        <div className="grid gap-3 sm:grid-cols-12">
          <div className="sm:col-span-8 relative">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              placeholder="Search events by title, description, recap summary, or venue..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-lg border border-line bg-slate-50/50 pl-9 pr-4 py-2 text-xs font-medium text-ink placeholder:text-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-brand-700"
            />
          </div>

          <div className="sm:col-span-4">
            <select
              aria-label="Filter by event category"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full rounded-lg border border-line bg-slate-50/50 px-3 py-2 text-xs font-medium text-ink focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-brand-700"
            >
              <option value="ALL">All Categories</option>
              {EVENT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Events Table */}
      <div className="rounded-xl border border-line bg-white shadow-xs overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-12 text-center">
            <CalendarIcon className="size-10 text-slate-300 mx-auto mb-3" aria-hidden="true" />
            <h3 className="font-serif text-base font-bold text-ink">No school events found</h3>
            <p className="mt-1 text-xs text-slate-500 max-w-sm mx-auto">
              Schedule upcoming milestones or record recaps and photos for recent campus events.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => openCreateModal(false)}
                className="btn btn-outline !min-h-9 !text-xs"
              >
                + Schedule Upcoming Event
              </button>
              <button
                type="button"
                onClick={() => openCreateModal(true)}
                className="btn btn-outline !min-h-9 !text-xs"
              >
                + Log Recent Event
              </button>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-line bg-slate-50/80 font-bold text-slate-500 uppercase tracking-wider text-[11px]">
                  <th className="py-3 px-4">Event &amp; Category</th>
                  <th className="py-3 px-4">Date &amp; Schedule</th>
                  <th className="py-3 px-4">Phase &amp; Recap</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtered.map((item) => {
                  const recent = isEventRecent(item);
                  const photoCount = item.photos?.length || 0;
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-4 max-w-md">
                        <div className="flex items-center gap-2">
                          <span className="font-serif text-sm font-bold text-ink line-clamp-1">
                            {item.title}
                          </span>
                          {item.isFeatured && (
                            <Star
                              className="size-3.5 fill-sun-500 text-sun-500 shrink-0"
                              aria-label="Featured event"
                            />
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-2 mt-1">
                          <span className="rounded bg-brand-50 px-2 py-0.5 text-[10px] font-bold text-brand-700">
                            {item.category || "General"}
                          </span>
                          <span className="inline-flex items-center gap-1 text-slate-500 text-[11px]">
                            <MapPin className="size-3 text-slate-400 shrink-0" aria-hidden="true" />
                            <span className="truncate max-w-[220px]">
                              {item.location || "Tarahara Campus"}
                            </span>
                          </span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="font-semibold text-slate-800">
                          {adToBs(item.startDate).formattedNepali}
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono">
                          AD: {formatDateShort(item.startDate)}
                        </div>
                        {item.endDate && (
                          <div className="text-[10px] text-slate-400 mt-0.5">
                            to {adToBs(item.endDate).formattedNepali}
                          </div>
                        )}
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="flex flex-col gap-1">
                          {recent ? (
                            <span className="inline-flex w-fit items-center gap-1 rounded bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700 border border-slate-200">
                              <CheckCircle2 className="size-3 text-emerald-700" aria-hidden="true" />
                              <span>Recent / Past</span>
                            </span>
                          ) : (
                            <span className="inline-flex w-fit items-center gap-1 rounded bg-brand-50 px-2 py-0.5 text-[11px] font-bold text-brand-700 border border-brand-200">
                              <Clock className="size-3" aria-hidden="true" />
                              <span>Upcoming</span>
                            </span>
                          )}

                          <div className="flex items-center gap-2 text-[11px] text-slate-500">
                            {item.recapSummary && (
                              <span className="text-emerald-700 font-semibold">Recap added</span>
                            )}
                            {photoCount > 0 && (
                              <span className="inline-flex items-center gap-1 font-medium">
                                <Camera className="size-3" aria-hidden="true" />
                                {photoCount} {photoCount === 1 ? "photo" : "photos"}
                              </span>
                            )}
                            {item.isRecentHighlight && (
                              <span className="inline-flex items-center gap-0.5 text-sun-600 font-semibold">
                                <Sparkles className="size-3" aria-hidden="true" />
                                Highlight
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {item.status === PublicationStatus.PUBLISHED ? (
                          <span className="rounded bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700 border border-emerald-200">
                            Published
                          </span>
                        ) : item.status === PublicationStatus.ARCHIVED ? (
                          <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600 border border-slate-200">
                            Archived
                          </span>
                        ) : (
                          <span className="rounded bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-700 border border-amber-200">
                            Draft
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            disabled={isSubmitting}
                            onClick={() => handleMarkCompleted(item)}
                            className="rounded border border-line bg-white px-2 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
                            title={
                              item.isCompleted
                                ? "Clear completed status"
                                : "Mark event as completed / recent"
                            }
                          >
                            {item.isCompleted ? "Unmark Recent" : "Mark Recent"}
                          </button>

                          {item.status === PublicationStatus.PUBLISHED && (
                            <a
                              href={`/events/${item.slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1.5 rounded text-slate-400 hover:text-brand-700 hover:bg-slate-100 transition-colors"
                              title="Preview on live website"
                              aria-label={`Preview ${item.title}`}
                            >
                              <Eye className="size-3.5" aria-hidden="true" />
                            </a>
                          )}

                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            className="rounded border border-line bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-50 transition-colors inline-flex items-center gap-1"
                          >
                            <Edit className="size-3" aria-hidden="true" />
                            <span>Edit</span>
                          </button>

                          <button
                            type="button"
                            disabled={isSubmitting}
                            onClick={() => handleDelete(item.id)}
                            className="p-1.5 rounded text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                            title="Delete event"
                            aria-label={`Delete ${item.title}`}
                          >
                            <Trash2 className="size-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="event-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60"
        >
          <div className="relative w-full max-w-3xl rounded-2xl border border-line bg-white p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-line pb-4">
              <div>
                <span className="rounded bg-sun-50 px-2 py-0.5 text-xs font-bold text-sun-600">
                  {editingEvent
                    ? "Update Event"
                    : formIsCompleted
                    ? "Log Recent Event"
                    : "Schedule New Event"}
                </span>
                <h2
                  id="event-modal-title"
                  className="mt-2 font-serif text-2xl font-bold text-ink"
                >
                  {editingEvent
                    ? "Edit Event & Recap Details"
                    : formIsCompleted
                    ? "Record Recent / Completed Event"
                    : "Create Calendar Entry"}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Close modal"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-5 text-xs">
              {formError && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 p-3 text-red-700 font-medium flex items-center gap-2"
                >
                  <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-12">
                <div className="sm:col-span-8">
                  <label htmlFor="event-title" className="font-bold text-slate-700 block mb-1">
                    Event Title *
                  </label>
                  <input
                    id="event-title"
                    type="text"
                    required
                    placeholder="e.g., Annual Sports Week & Athletic Meet 2081"
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    className="w-full rounded-lg border border-line p-2.5 text-xs text-ink placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-brand-700"
                  />
                </div>

                <div className="sm:col-span-4">
                  <label htmlFor="event-category" className="font-bold text-slate-700 block mb-1">
                    Category *
                  </label>
                  <select
                    id="event-category"
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full rounded-lg border border-line p-2.5 text-xs text-ink focus:outline-hidden focus:ring-2 focus:ring-brand-700"
                  >
                    {EVENT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <DualDatePicker
                  value={formStartDate}
                  onChange={setFormStartDate}
                  label="Event Start Date (BS & AD)"
                  required
                  align="left"
                />

                <div className="space-y-1">
                  <DualDatePicker
                    value={formEndDate}
                    onChange={setFormEndDate}
                    label="Event End Date (BS & AD - Optional)"
                    align="right"
                  />
                  {formEndDate && (
                    <button
                      type="button"
                      onClick={() => setFormEndDate("")}
                      className="text-[11px] font-semibold text-slate-500 hover:text-brand-700"
                    >
                      Clear end date (single-day event)
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="event-location" className="font-bold text-slate-700 block mb-1">
                  Venue / Location
                </label>
                <input
                  id="event-location"
                  type="text"
                  placeholder="e.g., Main School Sports Arena, Tarahara"
                  value={formLocation}
                  onChange={(e) => setFormLocation(e.target.value)}
                  className="w-full rounded-lg border border-line p-2.5 text-xs text-ink placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-brand-700"
                />
              </div>

              <div>
                <label htmlFor="event-description" className="font-bold text-slate-700 block mb-1">
                  Brief Overview / Description
                </label>
                <textarea
                  id="event-description"
                  rows={2}
                  placeholder="Summary for calendar cards..."
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  className="w-full rounded-lg border border-line p-2.5 text-xs text-ink placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-brand-700"
                />
              </div>

              <div>
                <label htmlFor="event-content" className="font-bold text-slate-700 block mb-1">
                  Full Event Details &amp; Guidelines (Optional)
                </label>
                <textarea
                  id="event-content"
                  rows={3}
                  placeholder="Full schedule, participating grades, equipment guidelines..."
                  value={formContent}
                  onChange={(e) => setFormContent(e.target.value)}
                  className="w-full rounded-lg border border-line p-3 text-xs text-ink placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-brand-700"
                />
              </div>

              <ImageUpload
                value={formImage}
                onChange={setFormImage}
                label="Event Cover / Promotional Banner (Optional)"
                description="Upload an event poster, exhibition cover, or celebration banner from your computer."
              />

              {/* Recent / Post-Event Recap Section */}
              <div className="rounded-xl border border-line bg-slate-50/70 p-4 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-line pb-3">
                  <div>
                    <h3 className="font-serif text-sm font-bold text-ink">
                      Recent Event Recap &amp; Highlights
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Record outcomes, winners, and photos after the event takes place.
                    </p>
                  </div>

                  <label className="inline-flex items-center gap-2 font-semibold text-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formIsCompleted}
                      onChange={(e) => setFormIsCompleted(e.target.checked)}
                      className="rounded border-line text-brand-700 focus:ring-brand-700 size-4"
                    />
                    <span>Completed / Recent Event</span>
                  </label>
                </div>

                <div>
                  <label htmlFor="event-recap" className="font-bold text-slate-700 block mb-1">
                    Post-Event Recap Summary
                  </label>
                  <textarea
                    id="event-recap"
                    rows={2}
                    placeholder="Summary of attendance, guest speakers, and event outcomes..."
                    value={formRecapSummary}
                    onChange={(e) => setFormRecapSummary(e.target.value)}
                    className="w-full rounded-lg border border-line bg-white p-2.5 text-xs text-ink placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-brand-700"
                  />
                </div>

                <div>
                  <label htmlFor="event-highlights" className="font-bold text-slate-700 block mb-1">
                    Key Highlights (One per line)
                  </label>
                  <textarea
                    id="event-highlights"
                    rows={3}
                    placeholder={"Merit award distribution\nInter-house relay final\nCultural dance presentation"}
                    value={formHighlights}
                    onChange={(e) => setFormHighlights(e.target.value)}
                    className="w-full rounded-lg border border-line bg-white p-2.5 text-xs text-ink placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-brand-700"
                  />
                </div>

                {/* Multi-photo Event Recap Gallery */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-700">
                      Event Recap Photos ({formPhotos.length})
                    </span>
                    <span className="text-[11px] text-slate-500">
                      Photos appear in the Recent Events API and gallery
                    </span>
                  </div>

                  {formPhotos.length > 0 && (
                    <div className="grid gap-3 sm:grid-cols-2">
                      {formPhotos.map((photo, index) => (
                        <div
                          key={`${photo.imageUrl}-${index}`}
                          className="rounded-lg border border-line bg-white p-2.5 space-y-2"
                        >
                          <div className="relative aspect-video w-full rounded overflow-hidden bg-slate-100">
                            <Image
                              src={photo.imageUrl}
                              alt={photo.caption || `Event recap photo ${index + 1}`}
                              fill
                              sizes="(max-width: 640px) 100vw, 280px"
                              className="object-cover"
                              unoptimized={photo.imageUrl.startsWith("http")}
                            />
                            <button
                              type="button"
                              onClick={() => handleRemovePhoto(index)}
                              aria-label={`Remove photo ${index + 1}`}
                              className="absolute top-1.5 right-1.5 rounded bg-black/70 p-1 text-white hover:bg-red-600 transition-colors"
                            >
                              <X className="size-3.5" aria-hidden="true" />
                            </button>
                          </div>

                          <input
                            type="text"
                            placeholder="Photo caption (optional)"
                            value={photo.caption || ""}
                            onChange={(e) => handlePhotoCaptionChange(index, e.target.value)}
                            className="w-full rounded border border-line px-2 py-1 text-[11px] text-ink placeholder:text-slate-400 focus:outline-hidden focus:ring-1 focus:ring-brand-700"
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  <ImageUpload
                    value={newRecapPhotoUrl}
                    onChange={(url) => {
                      if (url) handleAddRecapPhoto(url);
                    }}
                    label="Add Event Recap Photo"
                    description="Upload event photos one by one to build the post-event recap gallery."
                  />
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="checkbox"
                    id="recentHighlightToggle"
                    checked={formIsRecentHighlight}
                    onChange={(e) => setFormIsRecentHighlight(e.target.checked)}
                    className="rounded border-line text-brand-700 focus:ring-brand-700 size-4"
                  />
                  <label
                    htmlFor="recentHighlightToggle"
                    className="font-semibold text-slate-700 cursor-pointer"
                  >
                    Pin this event as a Recent Events highlight
                  </label>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 items-center">
                <div>
                  <label htmlFor="event-status" className="font-bold text-slate-700 block mb-1">
                    Publication Status
                  </label>
                  <select
                    id="event-status"
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as PublicationStatus)}
                    className="w-full rounded-lg border border-line p-2.5 text-xs text-ink focus:outline-hidden focus:ring-2 focus:ring-brand-700"
                  >
                    <option value={PublicationStatus.PUBLISHED}>Published (Visible on site &amp; API)</option>
                    <option value={PublicationStatus.DRAFT}>Draft (Internal preparation)</option>
                    <option value={PublicationStatus.ARCHIVED}>Archived</option>
                  </select>
                </div>

                <div className="flex items-center gap-2 pt-4">
                  <input
                    type="checkbox"
                    id="featuredEventToggle"
                    checked={formFeatured}
                    onChange={(e) => setFormFeatured(e.target.checked)}
                    className="rounded border-line text-brand-700 focus:ring-brand-700 size-4"
                  />
                  <label
                    htmlFor="featuredEventToggle"
                    className="font-semibold text-slate-700 cursor-pointer"
                  >
                    Feature prominently on the website homepage
                  </label>
                </div>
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
                  {isSubmitting
                    ? "Saving..."
                    : editingEvent
                    ? "Save Changes"
                    : formIsCompleted
                    ? "Save Recent Event"
                    : "Create Event"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
