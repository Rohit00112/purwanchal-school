import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { EmploymentType, VacancyStatus } from "@prisma/client";
import {
  handleApiError,
  parseBooleanParam,
  parseJsonBody,
  requireApiAdmin,
  validationErrorResponse,
} from "@/lib/api/responses";
import { vacancySchema } from "@/lib/validation/schemas";
import { createVacancyRecord, listVacancies } from "@/server/services/vacancies";

const ALLOWED_STATUSES = new Set<string>(["ALL", "DRAFT", "OPEN", "CLOSED", "ARCHIVED"]);
const ALLOWED_EMPLOYMENT_TYPES = new Set<string>([
  "FULL_TIME",
  "PART_TIME",
  "CONTRACT",
  "TEMPORARY",
]);

export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams;
  const rawStatus = (searchParams.get("status") || "OPEN").toUpperCase();

  if (!ALLOWED_STATUSES.has(rawStatus)) {
    return NextResponse.json(
      { success: false, error: "Invalid vacancy status filter." },
      { status: 400 }
    );
  }

  if (rawStatus !== VacancyStatus.OPEN) {
    const { response } = await requireApiAdmin();
    if (response) return response;
  }

  const rawEmploymentType = searchParams.get("employmentType")?.toUpperCase();
  if (rawEmploymentType && !ALLOWED_EMPLOYMENT_TYPES.has(rawEmploymentType)) {
    return NextResponse.json(
      { success: false, error: "Invalid employmentType filter." },
      { status: 400 }
    );
  }

  const department = searchParams.get("department") || undefined;
  const featured = parseBooleanParam(searchParams.get("featured"));
  const activeOnly = parseBooleanParam(searchParams.get("activeOnly"));
  const search = searchParams.get("search") || searchParams.get("q") || undefined;
  const page = searchParams.get("page");
  const limit = searchParams.get("limit");

  try {
    const result = await listVacancies({
      status: rawStatus as VacancyStatus | "ALL",
      department,
      employmentType: rawEmploymentType as EmploymentType | undefined,
      featured,
      activeOnly,
      search,
      page,
      limit,
    });

    return NextResponse.json({
      success: true,
      data: result.items,
      meta: {
        total: result.total,
        page: result.page,
        pageSize: result.pageSize,
        totalPages: result.totalPages,
      },
    });
  } catch (error) {
    return handleApiError("Vacancies GET API Error", error);
  }
}

export async function POST(req: NextRequest) {
  const { user, response } = await requireApiAdmin();
  if (response || !user) return response!;

  const { data: body, response: bodyError } = await parseJsonBody(req);
  if (bodyError) return bodyError;

  const parsed = vacancySchema.safeParse(body);
  if (!parsed.success) {
    return validationErrorResponse(parsed.error);
  }

  try {
    const created = await createVacancyRecord(parsed.data, user.id);
    revalidatePath("/admin");
    revalidatePath("/admin/vacancies");
    revalidatePath("/");

    return NextResponse.json(
      {
        success: true,
        message: "Vacancy created successfully.",
        data: created,
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError("Vacancies POST API Error", error);
  }
}
