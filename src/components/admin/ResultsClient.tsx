"use client";

import * as React from "react";
import {
  GraduationCap,
  Search,
  Plus,
  Edit,
  Trash2,
  X,
  FileText,
  Image as ImageIcon,
  Star,
  ExternalLink,
  AlertCircle,
} from "lucide-react";
import {
  createExamResult,
  updateExamResult,
  deleteExamResult,
  ExamResultFormData,
} from "@/server/actions/admin";
import { FileUpload } from "@/components/admin/FileUpload";
import { DualDatePicker } from "@/components/admin/DualDatePicker";
import { formatDateShort } from "@/lib/utils";
import { adToBs } from "@/lib/utils/nepaliDate";
import { PublicationStatus } from "@prisma/client";

interface ExamResultItem {
  id: string;
  title: string;
  slug: string;
  examType: string;
  academicYear: string;
  gradeLevel: string;
  stream: string | null;
  summary: string | null;
  resultFileUrl: string | null;
  resultFileType: string | null;
  resultFileName: string | null;
  publishedDate: Date | string;
  publishedAt: Date | string | null;
  status: PublicationStatus;
  isFeatured: boolean;
  createdAt: Date | string;
}

const EXAM_TYPE_OPTIONS = [
  "First Terminal",
  "Second Terminal",
  "Final Terminal",
  "Pre-Board",
  "SEE Board",
  "NEB +2 Board",
  "Entrance Exam",
  "Unit Assessment",
  "Other",
];

const GRADE_LEVEL_OPTIONS = [
  "Nursery to Grade 10",
  "ECD / Pre-Primary (Nursery to UKG)",
  "Primary (Grades 1 to 5)",
  "Lower Secondary (Grades 6 to 8)",
  "Secondary (Grades 9 to 10)",
  "Grade 10 (SEE)",
  "Grade 11 & 12 (+2)",
  "Grade 11 (+2)",
  "Grade 12 (+2)",
  "BBS (TU)",
  "All Grades (Nursery to Grade 12)",
];

function toDateInputValue(dateVal: Date | string | null | undefined): string {
  if (!dateVal) return new Date().toISOString().split("T")[0];
  const parsed = new Date(dateVal);
  if (isNaN(parsed.getTime())) return new Date().toISOString().split("T")[0];
  return parsed.toISOString().split("T")[0];
}

export function ResultsClient({
  initialResults,
  loadError = false,
}: {
  initialResults: ExamResultItem[];
  loadError?: boolean;
}) {
  const [results, setResults] = React.useState<ExamResultItem[]>(initialResults);
  const [prevInitialResults, setPrevInitialResults] =
    React.useState<ExamResultItem[]>(initialResults);
  if (initialResults !== prevInitialResults) {
    setPrevInitialResults(initialResults);
    setResults(initialResults);
  }
  const [searchQuery, setSearchQuery] = React.useState("");
  const [selectedStatus, setSelectedStatus] = React.useState<string>("ALL");
  const [selectedYear, setSelectedYear] = React.useState<string>("ALL");
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [editingItem, setEditingItem] = React.useState<ExamResultItem | null>(null);

  // Form states
  const [formTitle, setFormTitle] = React.useState("");
  const [formExamType, setFormExamType] = React.useState("First Terminal");
  const [formAcademicYear, setFormAcademicYear] = React.useState("2081/2082");
  const [formGradeLevel, setFormGradeLevel] = React.useState("Nursery to Grade 10");
  const [formStream, setFormStream] = React.useState("");
  const [formSummary, setFormSummary] = React.useState("");
  const [formFileUrl, setFormFileUrl] = React.useState("");
  const [formFileType, setFormFileType] = React.useState<"pdf" | "image" | null>(null);
  const [formFileName, setFormFileName] = React.useState("");
  const [formPublishedDate, setFormPublishedDate] = React.useState("");
  const [formStatus, setFormStatus] = React.useState<PublicationStatus>(
    PublicationStatus.PUBLISHED
  );
  const [formFeatured, setFormFeatured] = React.useState(false);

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

  const statusCounts = React.useMemo(() => {
    return {
      ALL: results.length,
      PUBLISHED: results.filter((r) => r.status === PublicationStatus.PUBLISHED).length,
      DRAFT: results.filter((r) => r.status === PublicationStatus.DRAFT).length,
      ARCHIVED: results.filter((r) => r.status === PublicationStatus.ARCHIVED).length,
    };
  }, [results]);

  const academicYears = React.useMemo(() => {
    return Array.from(new Set(results.map((r) => r.academicYear))).sort().reverse();
  }, [results]);

  const openCreateModal = () => {
    setEditingItem(null);
    setFormTitle("");
    setFormExamType("First Terminal");
    setFormAcademicYear("2081/2082");
    setFormGradeLevel("Nursery to Grade 10");
    setFormStream("");
    setFormSummary("");
    setFormFileUrl("");
    setFormFileType(null);
    setFormFileName("");
    setFormPublishedDate(new Date().toISOString().split("T")[0]);
    setFormStatus(PublicationStatus.PUBLISHED);
    setFormFeatured(false);
    setFormError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (item: ExamResultItem) => {
    setEditingItem(item);
    setFormTitle(item.title);
    setFormExamType(item.examType);
    setFormAcademicYear(item.academicYear);
    setFormGradeLevel(item.gradeLevel);
    setFormStream(item.stream || "");
    setFormSummary(item.summary || "");
    setFormFileUrl(item.resultFileUrl || "");
    setFormFileType(
      item.resultFileType === "pdf" || item.resultFileType === "image"
        ? item.resultFileType
        : null
    );
    setFormFileName(item.resultFileName || "");
    setFormPublishedDate(toDateInputValue(item.publishedDate));
    setFormStatus(item.status);
    setFormFeatured(item.isFeatured);
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!formTitle.trim() || !formAcademicYear.trim() || !formGradeLevel.trim() || !formPublishedDate) {
      setFormError("Please complete the result title, academic year, grade level, and date.");
      return;
    }

    setIsSubmitting(true);
    try {
      const payload: ExamResultFormData = {
        title: formTitle,
        examType: formExamType,
        academicYear: formAcademicYear,
        gradeLevel: formGradeLevel,
        stream: formStream || undefined,
        summary: formSummary || undefined,
        resultFileUrl: formFileUrl || undefined,
        resultFileType: formFileUrl ? formFileType : null,
        resultFileName: formFileUrl ? formFileName || undefined : undefined,
        publishedDate: formPublishedDate,
        status: formStatus,
        isFeatured: formFeatured,
      };

      if (editingItem) {
        const res = await updateExamResult(editingItem.id, payload);
        setResults((prev) =>
          prev.map((item) => (item.id === editingItem.id ? { ...item, ...res.result } : item))
        );
        setActionSuccess("Exam result updated successfully.");
      } else {
        const res = await createExamResult(payload);
        setResults((prev) => [res.result, ...prev]);
        setActionSuccess("New exam result published successfully.");
      }

      setIsModalOpen(false);
      setTimeout(() => setActionSuccess(null), 3500);
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : "Failed to save exam result.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this published exam result?")) {
      return;
    }
    setIsSubmitting(true);
    try {
      await deleteExamResult(id);
      setResults((prev) => prev.filter((item) => item.id !== id));
      setActionSuccess("Exam result deleted.");
      setTimeout(() => setActionSuccess(null), 3000);
    } catch {
      alert("Failed to delete exam result.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const filtered = React.useMemo(() => {
    return results.filter((item) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        q === "" ||
        item.title.toLowerCase().includes(q) ||
        item.gradeLevel.toLowerCase().includes(q) ||
        item.examType.toLowerCase().includes(q) ||
        item.academicYear.toLowerCase().includes(q) ||
        (item.stream && item.stream.toLowerCase().includes(q));

      const matchesStatus = selectedStatus === "ALL" || item.status === selectedStatus;
      const matchesYear = selectedYear === "ALL" || item.academicYear === selectedYear;

      return matchesSearch && matchesStatus && matchesYear;
    });
  }, [results, searchQuery, selectedStatus, selectedYear]);

  const getStatusBadge = (status: PublicationStatus) => {
    switch (status) {
      case PublicationStatus.PUBLISHED:
        return (
          <span className="rounded bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700 border border-emerald-200">
            Published
          </span>
        );
      case PublicationStatus.ARCHIVED:
        return (
          <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600 border border-slate-200">
            Archived
          </span>
        );
      default:
        return (
          <span className="rounded bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-700 border border-amber-200">
            Draft
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-2xl border border-line bg-white p-6 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded bg-brand-50 px-2 py-0.5 text-xs font-bold text-brand-700">
              Examination Office
            </span>
            <span className="text-slate-300">·</span>
            <span className="text-xs text-slate-500">Academic Evaluations</span>
          </div>
          <h1 className="mt-2 font-serif text-2xl sm:text-3xl font-bold text-ink">
            Exam Results &amp; Marksheet Sheets
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-500">
            Publish terminal, pre-board, SEE, +2, and entrance exam results with downloadable PDF or image sheets.
          </p>
        </div>

        <div className="flex items-center gap-3">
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
            onClick={openCreateModal}
            className="btn btn-primary !min-h-10 !text-xs !font-semibold inline-flex items-center gap-2"
          >
            <Plus className="size-4" aria-hidden="true" />
            <span>Publish New Result</span>
          </button>
        </div>
      </div>

      {loadError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-700 flex items-center gap-2"
        >
          <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
          <span>
            Database connection unavailable right now. Result records could not be loaded.
          </span>
        </div>
      )}

      {/* Filter Bar */}
      <div className="rounded-xl border border-line bg-white p-4 space-y-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-2 border-b border-line pb-3">
          {(["ALL", "PUBLISHED", "DRAFT", "ARCHIVED"] as const).map((st) => {
            const active = selectedStatus === st;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setSelectedStatus(st)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  active
                    ? "bg-brand-900 text-white shadow-xs"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                <span>{st === "ALL" ? "All Results" : st}</span>
                <span
                  className={`rounded px-1.5 py-0.2 text-[10px] font-bold ${
                    active ? "bg-white/20 text-white" : "bg-white text-slate-700"
                  }`}
                >
                  {statusCounts[st]}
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
              placeholder="Search results by exam title, grade, stream, or academic year..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-lg border border-line bg-slate-50/50 pl-9 pr-4 py-2 text-xs font-medium text-ink placeholder:text-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-brand-700"
            />
          </div>

          <div className="sm:col-span-4">
            <select
              aria-label="Filter by academic year"
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="w-full rounded-lg border border-line bg-slate-50/50 px-3 py-2 text-xs font-medium text-ink focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-brand-700"
            >
              <option value="ALL">All Academic Years</option>
              {academicYears.map((yr) => (
                <option key={yr} value={yr}>
                  Session {yr}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Results Table */}
      <div className="rounded-xl border border-line bg-white shadow-xs overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-12 text-center">
            <GraduationCap className="size-10 text-slate-300 mx-auto mb-3" aria-hidden="true" />
            <h3 className="font-serif text-base font-bold text-ink">No exam results found</h3>
            <p className="mt-1 text-xs text-slate-500 max-w-sm mx-auto">
              Publish terminal, pre-board, or board exam result sheets for students and parents.
            </p>
            <button
              type="button"
              onClick={openCreateModal}
              className="btn btn-outline !min-h-9 !text-xs mt-4"
            >
              + Publish First Result
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-line bg-slate-50/80 font-bold text-slate-500 uppercase tracking-wider text-[11px]">
                  <th className="py-3 px-4">Result Title &amp; Exam Type</th>
                  <th className="py-3 px-4">Grade &amp; Year</th>
                  <th className="py-3 px-4">Published Date</th>
                  <th className="py-3 px-4">Attachment</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4 max-w-md">
                      <div className="flex items-center gap-2">
                        <span className="font-serif text-sm font-bold text-ink line-clamp-1">
                          {item.title}
                        </span>
                        {item.isFeatured && (
                          <Star
                            className="size-3.5 fill-sun-500 text-sun-500 shrink-0"
                            aria-label="Featured result"
                          />
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-2 mt-1">
                        <span className="rounded bg-brand-50 px-2 py-0.5 text-[10px] font-bold text-brand-700">
                          {item.examType}
                        </span>
                        {item.stream && (
                          <span className="text-[11px] text-slate-500">{item.stream}</span>
                        )}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="font-semibold text-slate-800">{item.gradeLevel}</div>
                      <div className="text-[11px] text-slate-500 font-mono">
                        {item.academicYear}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="font-semibold text-slate-800">
                        {adToBs(item.publishedDate).formattedNepali}
                      </div>
                      <div className="text-[11px] text-slate-400 font-mono">
                        AD: {formatDateShort(item.publishedDate)}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {item.resultFileUrl ? (
                        <a
                          href={item.resultFileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded border border-brand-200 bg-brand-50 px-2.5 py-1 text-[11px] font-bold text-brand-700 hover:bg-brand-100 transition-colors"
                        >
                          {item.resultFileType === "pdf" ? (
                            <FileText className="size-3" aria-hidden="true" />
                          ) : (
                            <ImageIcon className="size-3" aria-hidden="true" />
                          )}
                          <span>{item.resultFileType === "pdf" ? "PDF Sheet" : "Image Sheet"}</span>
                          <ExternalLink className="size-3" aria-hidden="true" />
                        </a>
                      ) : (
                        <span className="text-[11px] text-slate-400">Summary only</span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {getStatusBadge(item.status)}
                    </td>

                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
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
                          title="Delete result"
                          aria-label={`Delete ${item.title}`}
                        >
                          <Trash2 className="size-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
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
          aria-labelledby="result-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60"
        >
          <div className="relative w-full max-w-2xl rounded-2xl border border-line bg-white p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-line pb-4">
              <div>
                <span className="rounded bg-brand-50 px-2 py-0.5 text-xs font-bold text-brand-700">
                  {editingItem ? "Update Result" : "New Result Publication"}
                </span>
                <h2
                  id="result-modal-title"
                  className="mt-2 font-serif text-2xl font-bold text-ink"
                >
                  {editingItem ? "Edit Exam Result Details" : "Publish Examination Result"}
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

            <form onSubmit={handleSubmit} className="mt-6 space-y-4 text-xs">
              {formError && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 p-3 text-red-700 font-medium flex items-center gap-2"
                >
                  <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
                  <span>{formError}</span>
                </div>
              )}

              <div>
                <label htmlFor="result-title" className="font-bold text-slate-700 block mb-1">
                  Result Title *
                </label>
                <input
                  id="result-title"
                  type="text"
                  required
                  placeholder="e.g., Second Terminal Examination Result 2081 (Nursery to Grade 10)"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="w-full rounded-lg border border-line p-2.5 text-xs text-ink placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-brand-700"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="result-exam-type" className="font-bold text-slate-700 block mb-1">
                    Examination Type *
                  </label>
                  <input
                    id="result-exam-type"
                    type="text"
                    required
                    list="exam-type-options"
                    value={formExamType}
                    onChange={(e) => setFormExamType(e.target.value)}
                    placeholder="e.g., First Terminal, Pre-Board, SEE"
                    className="w-full rounded-lg border border-line p-2.5 text-xs text-ink focus:outline-hidden focus:ring-2 focus:ring-brand-700"
                  />
                  <datalist id="exam-type-options">
                    {EXAM_TYPE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt} />
                    ))}
                  </datalist>
                </div>

                <div>
                  <label htmlFor="result-academic-year" className="font-bold text-slate-700 block mb-1">
                    Academic Year (BS / AD) *
                  </label>
                  <input
                    id="result-academic-year"
                    type="text"
                    required
                    value={formAcademicYear}
                    onChange={(e) => setFormAcademicYear(e.target.value)}
                    placeholder="e.g., 2081/2082"
                    className="w-full rounded-lg border border-line p-2.5 text-xs text-ink focus:outline-hidden focus:ring-2 focus:ring-brand-700"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="result-grade-level" className="font-bold text-slate-700 block mb-1">
                    Grade / Academic Level *
                  </label>
                  <input
                    id="result-grade-level"
                    type="text"
                    required
                    list="grade-level-options"
                    value={formGradeLevel}
                    onChange={(e) => setFormGradeLevel(e.target.value)}
                    placeholder="e.g., Nursery to Grade 10 or Grade 11 & 12 (+2)"
                    className="w-full rounded-lg border border-line p-2.5 text-xs text-ink focus:outline-hidden focus:ring-2 focus:ring-brand-700"
                  />
                  <datalist id="grade-level-options">
                    {GRADE_LEVEL_OPTIONS.map((opt) => (
                      <option key={opt} value={opt} />
                    ))}
                  </datalist>
                </div>

                <div>
                  <label htmlFor="result-stream" className="font-bold text-slate-700 block mb-1">
                    Stream / Faculty (Optional)
                  </label>
                  <input
                    id="result-stream"
                    type="text"
                    value={formStream}
                    onChange={(e) => setFormStream(e.target.value)}
                    placeholder="e.g., Management, Science, Hotel Management, BBS (TU)"
                    className="w-full rounded-lg border border-line p-2.5 text-xs text-ink placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-brand-700"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <DualDatePicker
                  value={formPublishedDate}
                  onChange={setFormPublishedDate}
                  label="Result Publication Date (BS & AD)"
                  required
                  align="left"
                />

                <div>
                  <label htmlFor="result-status" className="font-bold text-slate-700 block mb-1.5">
                    Publication Status
                  </label>
                  <select
                    id="result-status"
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as PublicationStatus)}
                    className="w-full rounded-lg border border-line p-2.5 text-xs text-ink focus:outline-hidden focus:ring-2 focus:ring-brand-700"
                  >
                    <option value={PublicationStatus.PUBLISHED}>Published (Visible via API &amp; Portal)</option>
                    <option value={PublicationStatus.DRAFT}>Draft (Internal preparation)</option>
                    <option value={PublicationStatus.ARCHIVED}>Archived (Past archive)</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="result-summary" className="font-bold text-slate-700 block mb-1">
                  Summary &amp; Collection Instructions (Optional)
                </label>
                <textarea
                  id="result-summary"
                  rows={3}
                  placeholder="Instructions for guardians on collecting report cards, pass highlights, or re-totaling dates..."
                  value={formSummary}
                  onChange={(e) => setFormSummary(e.target.value)}
                  className="w-full rounded-lg border border-line p-2.5 text-xs text-ink placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-brand-700"
                />
              </div>

              <FileUpload
                value={formFileUrl}
                fileType={formFileType}
                fileName={formFileName}
                onChange={(uploaded) => {
                  setFormFileUrl(uploaded.url);
                  setFormFileType(uploaded.fileType);
                  setFormFileName(uploaded.fileName);
                }}
                label="Result Sheet / Marksheet Ledger (PDF or Image - Optional)"
                description="Upload the official result PDF (up to 15MB) or scanned marksheet image (up to 8MB)."
              />

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="featuredResultToggle"
                  checked={formFeatured}
                  onChange={(e) => setFormFeatured(e.target.checked)}
                  className="rounded border-line text-brand-700 focus:ring-brand-700 size-4"
                />
                <label
                  htmlFor="featuredResultToggle"
                  className="font-semibold text-slate-700 cursor-pointer"
                >
                  Highlight this result prominently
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
                  {isSubmitting
                    ? "Saving..."
                    : editingItem
                    ? "Save Result Changes"
                    : "Publish Result"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
