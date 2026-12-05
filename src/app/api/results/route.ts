import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { PublicationStatus } from "@prisma/client";
import {
  handleApiError,
  parseBooleanParam,
  parseJsonBody,
  requireApiAdmin,
  validationErrorResponse,
} from "@/lib/api/responses";
import { examResultSchema } from "@/lib/validation/schemas";
import { createExamResultRecord, listExamResults } from "@/server/services/results";

const ALLOWED_STATUSES = new Set<string>(["ALL", "DRAFT", "PUBLISHED", "ARCHIVED"]);

export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams;
  const rawStatus = (searchParams.get("status") || "PUBLISHED").toUpperCase();

  if (!ALLOWED_STATUSES.has(rawStatus)) {
    return NextResponse.json(
      { success: false, error: "Invalid status filter." },
      { status: 400 }
    );
  }

  if (rawStatus !== PublicationStatus.PUBLISHED) {
    const { response } = await requireApiAdmin();
    if (response) return response;
  }

  const academicYear = searchParams.get("academicYear") || undefined;
  const gradeLevel = searchParams.get("gradeLevel") || undefined;
  const examType = searchParams.get("examType") || undefined;
  const featured = parseBooleanParam(searchParams.get("featured"));
  const search = searchParams.get("search") || searchParams.get("q") || undefined;
  const page = searchParams.get("page");
  const limit = searchParams.get("limit");

  try {
    const result = await listExamResults({
      status: rawStatus as PublicationStatus | "ALL",
      academicYear,
      gradeLevel,
      examType,
      featured,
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
    return handleApiError("Results GET API Error", error);
  }
}

export async function POST(req: NextRequest) {
  const { user, response } = await requireApiAdmin();
  if (response || !user) return response!;

  const { data: body, response: bodyError } = await parseJsonBody(req);
  if (bodyError) return bodyError;

  const parsed = examResultSchema.safeParse(body);
  if (!parsed.success) {
    return validationErrorResponse(parsed.error);
  }

  try {
    const created = await createExamResultRecord(parsed.data, user.id);
    revalidatePath("/admin");
    revalidatePath("/admin/results");
    revalidatePath("/");

    return NextResponse.json(
      {
        success: true,
        message: "Exam result created successfully.",
        data: created,
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError("Results POST API Error", error);
  }
}
