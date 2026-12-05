"use client";

import * as React from "react";
import {
  Briefcase,
  Search,
  Plus,
  Edit,
  Trash2,
  X,
  Star,
  ExternalLink,
  AlertCircle,
  Clock,
} from "lucide-react";
import {
  createVacancy,
  updateVacancy,
  deleteVacancy,
  VacancyFormData,
} from "@/server/actions/admin";
import { FileUpload } from "@/components/admin/FileUpload";
import { DualDatePicker } from "@/components/admin/DualDatePicker";
import { formatDateShort } from "@/lib/utils";
import { adToBs } from "@/lib/utils/nepaliDate";
import { isVacancyDeadlinePassed } from "@/lib/utils/events";
import { EmploymentType, VacancyStatus } from "@prisma/client";

interface VacancyItem {
  id: string;
  title: string;
  slug: string;
  department: string;
  employmentType: EmploymentType;
  openings: number;
  qualification: string;
  experience: string | null;
  salaryRange: string | null;
  description: string;
  applicationInstructions: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  attachmentUrl: string | null;
  publishedDate: Date | string;
  deadline: Date | string | null;
  status: VacancyStatus;
  isFeatured: boolean;
  createdAt: Date | string;
}

const EMPLOYMENT_LABELS: Record<EmploymentType, string> = {
  FULL_TIME: "Full Time",
  PART_TIME: "Part Time",
  CONTRACT: "Contract",
  TEMPORARY: "Temporary",
};

const DEPARTMENT_SUGGESTIONS = [
  "Pre-Primary / ECD Wing",
  "Primary Wing (Grades 1 to 5)",
  "Lower Secondary Wing",
  "Science & Mathematics",
  "English & Languages",
  "Information Technology & Computer Science",
  "Management & BBA (TU)",
  "Hotel Management & Hospitality (+2)",
  "Administration & Accounts",
  "Support & Transportation",
];

function toDateInputValue(dateVal: Date | string | null | undefined): string {
  if (!dateVal) return "";
  const parsed = new Date(dateVal);
  if (isNaN(parsed.getTime())) return "";
  return parsed.toISOString().split("T")[0];
}

export function VacanciesClient({
  initialVacancies,
  loadError = false,
}: {
  initialVacancies: VacancyItem[];
  loadError?: boolean;
}) {
  const [vacancies, setVacancies] = React.useState<VacancyItem[]>(initialVacancies);
  const [prevInitialVacancies, setPrevInitialVacancies] =
    React.useState<VacancyItem[]>(initialVacancies);
  if (initialVacancies !== prevInitialVacancies) {
    setPrevInitialVacancies(initialVacancies);
    setVacancies(initialVacancies);
  }
  const [searchQuery, setSearchQuery] = React.useState("");
  const [selectedStatus, setSelectedStatus] = React.useState<string>("ALL");
  const [selectedType, setSelectedType] = React.useState<string>("ALL");
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [editingItem, setEditingItem] = React.useState<VacancyItem | null>(null);

  // Form states
  const [formTitle, setFormTitle] = React.useState("");
  const [formDepartment, setFormDepartment] = React.useState("");
  const [formEmploymentType, setFormEmploymentType] = React.useState<EmploymentType>(
    EmploymentType.FULL_TIME
  );
  const [formOpenings, setFormOpenings] = React.useState(1);
  const [formQualification, setFormQualification] = React.useState("");
  const [formExperience, setFormExperience] = React.useState("");
  const [formSalaryRange, setFormSalaryRange] = React.useState("");
  const [formDescription, setFormDescription] = React.useState("");
  const [formInstructions, setFormInstructions] = React.useState("");
  const [formContactEmail, setFormContactEmail] = React.useState("info@purwanchalschool.edu.np");
  const [formContactPhone, setFormContactPhone] = React.useState("+977-25-475403");
  const [formAttachmentUrl, setFormAttachmentUrl] = React.useState("");
  const [formPublishedDate, setFormPublishedDate] = React.useState("");
  const [formDeadline, setFormDeadline] = React.useState("");
  const [formStatus, setFormStatus] = React.useState<VacancyStatus>(VacancyStatus.OPEN);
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
      ALL: vacancies.length,
      OPEN: vacancies.filter((v) => v.status === VacancyStatus.OPEN).length,
      CLOSED: vacancies.filter((v) => v.status === VacancyStatus.CLOSED).length,
      DRAFT: vacancies.filter((v) => v.status === VacancyStatus.DRAFT).length,
      ARCHIVED: vacancies.filter((v) => v.status === VacancyStatus.ARCHIVED).length,
    };
  }, [vacancies]);

  const openCreateModal = () => {
    const today = new Date();
    const twoWeeksLater = new Date();
    twoWeeksLater.setDate(today.getDate() + 14);

    setEditingItem(null);
    setFormTitle("");
    setFormDepartment("");
    setFormEmploymentType(EmploymentType.FULL_TIME);
    setFormOpenings(1);
    setFormQualification("");
    setFormExperience("");
    setFormSalaryRange("");
    setFormDescription("");
    setFormInstructions(
      "Submit your updated CV, cover letter, and copies of academic credentials at the school administration office (Sunday to Friday, 9:00 AM to 4:00 PM) or via email."
    );
    setFormContactEmail("info@purwanchalschool.edu.np");
    setFormContactPhone("+977-25-475403");
    setFormAttachmentUrl("");
    setFormPublishedDate(today.toISOString().split("T")[0]);
    setFormDeadline(twoWeeksLater.toISOString().split("T")[0]);
    setFormStatus(VacancyStatus.OPEN);
    setFormFeatured(false);
    setFormError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (item: VacancyItem) => {
    setEditingItem(item);
    setFormTitle(item.title);
    setFormDepartment(item.department);
    setFormEmploymentType(item.employmentType);
    setFormOpenings(item.openings);
    setFormQualification(item.qualification);
    setFormExperience(item.experience || "");
    setFormSalaryRange(item.salaryRange || "");
    setFormDescription(item.description);
    setFormInstructions(item.applicationInstructions || "");
    setFormContactEmail(item.contactEmail || "");
    setFormContactPhone(item.contactPhone || "");
    setFormAttachmentUrl(item.attachmentUrl || "");
    setFormPublishedDate(toDateInputValue(item.publishedDate) || new Date().toISOString().split("T")[0]);
    setFormDeadline(toDateInputValue(item.deadline));
    setFormStatus(item.status);
    setFormFeatured(item.isFeatured);
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (
      !formTitle.trim() ||
      !formDepartment.trim() ||
      !formQualification.trim() ||
      !formDescription.trim()
    ) {
      setFormError("Please fill in position title, department, qualification, and description.");
      return;
    }

    setIsSubmitting(true);
    try {
      const payload: VacancyFormData = {
        title: formTitle,
        department: formDepartment,
        employmentType: formEmploymentType,
        openings: Math.max(1, Number(formOpenings) || 1),
        qualification: formQualification,
        experience: formExperience || undefined,
        salaryRange: formSalaryRange || undefined,
        description: formDescription,
        applicationInstructions: formInstructions || undefined,
        contactEmail: formContactEmail || undefined,
        contactPhone: formContactPhone || undefined,
        attachmentUrl: formAttachmentUrl || undefined,
        publishedDate: formPublishedDate || undefined,
        deadline: formDeadline || undefined,
        status: formStatus,
        isFeatured: formFeatured,
      };

      if (editingItem) {
        const res = await updateVacancy(editingItem.id, payload);
        setVacancies((prev) =>
          prev.map((item) => (item.id === editingItem.id ? { ...item, ...res.vacancy } : item))
        );
        setActionSuccess("Vacancy updated successfully.");
      } else {
        const res = await createVacancy(payload);
        setVacancies((prev) => [res.vacancy, ...prev]);
        setActionSuccess("New vacancy posted successfully.");
      }

      setIsModalOpen(false);
      setTimeout(() => setActionSuccess(null), 3500);
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : "Failed to save vacancy.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickStatusChange = async (id: string, nextStatus: VacancyStatus) => {
    setIsSubmitting(true);
    try {
      const res = await updateVacancy(id, { status: nextStatus });
      setVacancies((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...res.vacancy } : item))
      );
      setActionSuccess("Vacancy status updated.");
      setTimeout(() => setActionSuccess(null), 3000);
    } catch {
      alert("Failed to update vacancy status.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to permanently remove this vacancy posting?")) {
      return;
    }
    setIsSubmitting(true);
    try {
      await deleteVacancy(id);
      setVacancies((prev) => prev.filter((item) => item.id !== id));
      setActionSuccess("Vacancy deleted.");
      setTimeout(() => setActionSuccess(null), 3000);
    } catch {
      alert("Failed to delete vacancy.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const filtered = React.useMemo(() => {
    return vacancies.filter((item) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        q === "" ||
        item.title.toLowerCase().includes(q) ||
        item.department.toLowerCase().includes(q) ||
        item.qualification.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q);

      const matchesStatus = selectedStatus === "ALL" || item.status === selectedStatus;
      const matchesType = selectedType === "ALL" || item.employmentType === selectedType;

      return matchesSearch && matchesStatus && matchesType;
    });
  }, [vacancies, searchQuery, selectedStatus, selectedType]);

  const getStatusBadge = (status: VacancyStatus) => {
    switch (status) {
      case VacancyStatus.OPEN:
        return (
          <span className="rounded bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700 border border-emerald-200">
            Open
          </span>
        );
      case VacancyStatus.CLOSED:
        return (
          <span className="rounded bg-red-50 px-2 py-0.5 text-[11px] font-bold text-red-700 border border-red-200">
            Closed
          </span>
        );
      case VacancyStatus.ARCHIVED:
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
            <span className="rounded bg-sun-50 px-2 py-0.5 text-xs font-bold text-sun-600">
              Human Resources
            </span>
            <span className="text-slate-300">·</span>
            <span className="text-xs text-slate-500">Faculty &amp; Staff Recruitment</span>
          </div>
          <h1 className="mt-2 font-serif text-2xl sm:text-3xl font-bold text-ink">
            Career &amp; Staff Vacancies
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-500">
            Publish teaching and administrative job openings, set application deadlines, and track hiring status.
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
            <span>Post New Vacancy</span>
          </button>
        </div>
      </div>

      {loadError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-700 flex items-center gap-2"
        >
          <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
          <span>Database connection unavailable right now. Vacancies could not be loaded.</span>
        </div>
      )}

      {/* Filter Bar */}
      <div className="rounded-xl border border-line bg-white p-4 space-y-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-2 border-b border-line pb-3">
          {(["ALL", "OPEN", "CLOSED", "DRAFT", "ARCHIVED"] as const).map((st) => {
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
                <span>{st === "ALL" ? "All Vacancies" : st}</span>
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
              placeholder="Search vacancies by position title, department, or qualification..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-lg border border-line bg-slate-50/50 pl-9 pr-4 py-2 text-xs font-medium text-ink placeholder:text-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-brand-700"
            />
          </div>

          <div className="sm:col-span-4">
            <select
              aria-label="Filter by employment type"
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full rounded-lg border border-line bg-slate-50/50 px-3 py-2 text-xs font-medium text-ink focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-brand-700"
            >
              <option value="ALL">All Employment Types</option>
              {Object.entries(EMPLOYMENT_LABELS).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Vacancies Table */}
      <div className="rounded-xl border border-line bg-white shadow-xs overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-12 text-center">
            <Briefcase className="size-10 text-slate-300 mx-auto mb-3" aria-hidden="true" />
            <h3 className="font-serif text-base font-bold text-ink">No vacancies found</h3>
            <p className="mt-1 text-xs text-slate-500 max-w-sm mx-auto">
              Create a job posting when the school has open faculty, laboratory, or staff positions.
            </p>
            <button
              type="button"
              onClick={openCreateModal}
              className="btn btn-outline !min-h-9 !text-xs mt-4"
            >
              + Post First Vacancy
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-line bg-slate-50/80 font-bold text-slate-500 uppercase tracking-wider text-[11px]">
                  <th className="py-3 px-4">Position &amp; Department</th>
                  <th className="py-3 px-4">Type &amp; Openings</th>
                  <th className="py-3 px-4">Deadline</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtered.map((item) => {
                  const deadlinePassed = isVacancyDeadlinePassed(item.deadline);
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
                              aria-label="Featured vacancy"
                            />
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-2 mt-1">
                          <span className="rounded bg-brand-50 px-2 py-0.5 text-[10px] font-bold text-brand-700">
                            {item.department}
                          </span>
                          <span className="text-[11px] text-slate-500 line-clamp-1">
                            {item.qualification}
                          </span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="font-semibold text-slate-800">
                          {EMPLOYMENT_LABELS[item.employmentType]}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {item.openings} {item.openings === 1 ? "opening" : "openings"}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {item.deadline ? (
                          <div>
                            <div className="font-semibold text-slate-800">
                              {adToBs(item.deadline).formattedNepali}
                            </div>
                            <div className="flex items-center gap-1.5 text-[11px] text-slate-400 font-mono">
                              <span>AD: {formatDateShort(item.deadline)}</span>
                              {deadlinePassed && (
                                <span className="rounded bg-red-50 px-1.5 py-0.2 text-[10px] font-sans font-bold text-red-700">
                                  Passed
                                </span>
                              )}
                            </div>
                          </div>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                            <Clock className="size-3" aria-hidden="true" />
                            <span>Open until filled</span>
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {getStatusBadge(item.status)}
                      </td>

                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <select
                            aria-label={`Change status for ${item.title}`}
                            disabled={isSubmitting}
                            value={item.status}
                            onChange={(e) =>
                              handleQuickStatusChange(item.id, e.target.value as VacancyStatus)
                            }
                            className="rounded border border-line bg-white px-2 py-1 text-[11px] font-medium text-slate-700 focus:outline-hidden focus:ring-1 focus:ring-brand-700"
                          >
                            <option value={VacancyStatus.OPEN}>Open</option>
                            <option value={VacancyStatus.CLOSED}>Closed</option>
                            <option value={VacancyStatus.DRAFT}>Draft</option>
                            <option value={VacancyStatus.ARCHIVED}>Archived</option>
                          </select>

                          {item.attachmentUrl && (
                            <a
                              href={item.attachmentUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1.5 rounded text-slate-400 hover:text-brand-700 hover:bg-slate-100 transition-colors"
                              title="Open vacancy attachment"
                              aria-label={`Open attachment for ${item.title}`}
                            >
                              <ExternalLink className="size-3.5" aria-hidden="true" />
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
                            title="Delete vacancy"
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
          aria-labelledby="vacancy-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60"
        >
          <div className="relative w-full max-w-2xl rounded-2xl border border-line bg-white p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-line pb-4">
              <div>
                <span className="rounded bg-sun-50 px-2 py-0.5 text-xs font-bold text-sun-600">
                  {editingItem ? "Update Vacancy" : "New Career Opening"}
                </span>
                <h2
                  id="vacancy-modal-title"
                  className="mt-2 font-serif text-2xl font-bold text-ink"
                >
                  {editingItem ? "Edit Vacancy Details" : "Post Job Vacancy"}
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
                <label htmlFor="vacancy-title" className="font-bold text-slate-700 block mb-1">
                  Position Title *
                </label>
                <input
                  id="vacancy-title"
                  type="text"
                  required
                  placeholder="e.g., Secondary Level Mathematics Teacher"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="w-full rounded-lg border border-line p-2.5 text-xs text-ink placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-brand-700"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-12">
                <div className="sm:col-span-6">
                  <label htmlFor="vacancy-dept" className="font-bold text-slate-700 block mb-1">
                    Department / Wing *
                  </label>
                  <input
                    id="vacancy-dept"
                    type="text"
                    required
                    list="department-options"
                    placeholder="e.g., Science & Mathematics"
                    value={formDepartment}
                    onChange={(e) => setFormDepartment(e.target.value)}
                    className="w-full rounded-lg border border-line p-2.5 text-xs text-ink placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-brand-700"
                  />
                  <datalist id="department-options">
                    {DEPARTMENT_SUGGESTIONS.map((dept) => (
                      <option key={dept} value={dept} />
                    ))}
                  </datalist>
                </div>

                <div className="sm:col-span-4">
                  <label htmlFor="vacancy-type" className="font-bold text-slate-700 block mb-1">
                    Employment Type *
                  </label>
                  <select
                    id="vacancy-type"
                    value={formEmploymentType}
                    onChange={(e) => setFormEmploymentType(e.target.value as EmploymentType)}
                    className="w-full rounded-lg border border-line p-2.5 text-xs text-ink focus:outline-hidden focus:ring-2 focus:ring-brand-700"
                  >
                    {Object.entries(EMPLOYMENT_LABELS).map(([key, label]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="vacancy-openings" className="font-bold text-slate-700 block mb-1">
                    Openings *
                  </label>
                  <input
                    id="vacancy-openings"
                    type="number"
                    min={1}
                    max={100}
                    required
                    value={formOpenings}
                    onChange={(e) => setFormOpenings(Number.parseInt(e.target.value, 10) || 1)}
                    className="w-full rounded-lg border border-line p-2.5 text-xs text-ink focus:outline-hidden focus:ring-2 focus:ring-brand-700"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="vacancy-qualification" className="font-bold text-slate-700 block mb-1">
                  Required Academic Qualification *
                </label>
                <input
                  id="vacancy-qualification"
                  type="text"
                  required
                  placeholder="e.g., B.Sc. / M.Sc. or B.Ed. in Mathematics with valid teaching license"
                  value={formQualification}
                  onChange={(e) => setFormQualification(e.target.value)}
                  className="w-full rounded-lg border border-line p-2.5 text-xs text-ink placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-brand-700"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="vacancy-experience" className="font-bold text-slate-700 block mb-1">
                    Preferred Experience (Optional)
                  </label>
                  <input
                    id="vacancy-experience"
                    type="text"
                    placeholder="e.g., Minimum 2 years teaching at SEE level"
                    value={formExperience}
                    onChange={(e) => setFormExperience(e.target.value)}
                    className="w-full rounded-lg border border-line p-2.5 text-xs text-ink placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-brand-700"
                  />
                </div>

                <div>
                  <label htmlFor="vacancy-salary" className="font-bold text-slate-700 block mb-1">
                    Salary / Remuneration (Optional)
                  </label>
                  <input
                    id="vacancy-salary"
                    type="text"
                    placeholder="e.g., As per school scale / Negotiable"
                    value={formSalaryRange}
                    onChange={(e) => setFormSalaryRange(e.target.value)}
                    className="w-full rounded-lg border border-line p-2.5 text-xs text-ink placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-brand-700"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <DualDatePicker
                  value={formPublishedDate}
                  onChange={setFormPublishedDate}
                  label="Published Date (BS & AD)"
                  required
                  align="left"
                />

                <div className="space-y-1">
                  <DualDatePicker
                    value={formDeadline}
                    onChange={setFormDeadline}
                    label="Application Deadline (BS & AD - Optional)"
                    align="right"
                  />
                  {formDeadline && (
                    <button
                      type="button"
                      onClick={() => setFormDeadline("")}
                      className="text-[11px] font-semibold text-slate-500 hover:text-brand-700"
                    >
                      Clear deadline (open until filled)
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="vacancy-description" className="font-bold text-slate-700 block mb-1">
                  Role Overview &amp; Responsibilities *
                </label>
                <textarea
                  id="vacancy-description"
                  rows={4}
                  required
                  placeholder="Describe teaching subjects, grade levels, duties, and expectations..."
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  className="w-full rounded-lg border border-line p-3 text-xs text-ink placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-brand-700"
                />
              </div>

              <div>
                <label htmlFor="vacancy-instructions" className="font-bold text-slate-700 block mb-1">
                  How to Apply / Application Instructions (Optional)
                </label>
                <textarea
                  id="vacancy-instructions"
                  rows={3}
                  placeholder="Instructions on submitting CV, documents, and interview schedule..."
                  value={formInstructions}
                  onChange={(e) => setFormInstructions(e.target.value)}
                  className="w-full rounded-lg border border-line p-2.5 text-xs text-ink placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-brand-700"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="vacancy-email" className="font-bold text-slate-700 block mb-1">
                    Contact Email (Optional)
                  </label>
                  <input
                    id="vacancy-email"
                    type="email"
                    value={formContactEmail}
                    onChange={(e) => setFormContactEmail(e.target.value)}
                    placeholder="info@purwanchalschool.edu.np"
                    className="w-full rounded-lg border border-line p-2.5 text-xs text-ink focus:outline-hidden focus:ring-2 focus:ring-brand-700"
                  />
                </div>

                <div>
                  <label htmlFor="vacancy-phone" className="font-bold text-slate-700 block mb-1">
                    Contact Phone (Optional)
                  </label>
                  <input
                    id="vacancy-phone"
                    type="text"
                    value={formContactPhone}
                    onChange={(e) => setFormContactPhone(e.target.value)}
                    placeholder="+977-25-475403"
                    className="w-full rounded-lg border border-line p-2.5 text-xs text-ink focus:outline-hidden focus:ring-2 focus:ring-brand-700"
                  />
                </div>
              </div>

              <FileUpload
                value={formAttachmentUrl}
                onChange={(uploaded) => setFormAttachmentUrl(uploaded.url)}
                label="Official Vacancy Notice PDF or Banner (Optional)"
                description="Upload a printable PDF circular or recruitment poster (PDF up to 15MB, image up to 8MB)."
              />

              <div className="grid gap-4 sm:grid-cols-2 items-center pt-1">
                <div>
                  <label htmlFor="vacancy-status" className="font-bold text-slate-700 block mb-1">
                    Vacancy Status
                  </label>
                  <select
                    id="vacancy-status"
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as VacancyStatus)}
                    className="w-full rounded-lg border border-line p-2.5 text-xs text-ink focus:outline-hidden focus:ring-2 focus:ring-brand-700"
                  >
                    <option value={VacancyStatus.OPEN}>Open (Accepting applications)</option>
                    <option value={VacancyStatus.DRAFT}>Draft (Internal preparation)</option>
                    <option value={VacancyStatus.CLOSED}>Closed (Position filled / deadline ended)</option>
                    <option value={VacancyStatus.ARCHIVED}>Archived</option>
                  </select>
                </div>

                <div className="flex items-center gap-2 pt-4">
                  <input
                    type="checkbox"
                    id="featuredVacancyToggle"
                    checked={formFeatured}
                    onChange={(e) => setFormFeatured(e.target.checked)}
                    className="rounded border-line text-brand-700 focus:ring-brand-700 size-4"
                  />
                  <label
                    htmlFor="featuredVacancyToggle"
                    className="font-semibold text-slate-700 cursor-pointer"
                  >
                    Feature as priority hiring opening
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
                    : editingItem
                    ? "Save Vacancy Changes"
                    : "Post Vacancy"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
