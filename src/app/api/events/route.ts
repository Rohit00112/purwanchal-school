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
import { eventSchema } from "@/lib/validation/schemas";
import {
  createEventRecord,
  EventTimeFilter,
  listEvents,
} from "@/server/services/events";

const ALLOWED_STATUSES = new Set<string>(["ALL", "DRAFT", "PUBLISHED", "ARCHIVED"]);
const ALLOWED_TYPES = new Set<string>(["all", "upcoming", "recent"]);

export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams;
  const rawStatus = (searchParams.get("status") || "PUBLISHED").toUpperCase();
  const rawType = (searchParams.get("type") || "all").toLowerCase();

  if (!ALLOWED_STATUSES.has(rawStatus)) {
    return NextResponse.json(
      { success: false, error: "Invalid status filter." },
      { status: 400 }
    );
  }

  if (!ALLOWED_TYPES.has(rawType)) {
    return NextResponse.json(
      { success: false, error: "Invalid event type filter. Use all, upcoming, or recent." },
      { status: 400 }
    );
  }

  if (rawStatus !== PublicationStatus.PUBLISHED) {
    const { response } = await requireApiAdmin();
    if (response) return response;
  }

  const category = searchParams.get("category") || undefined;
  const featured = parseBooleanParam(searchParams.get("featured"));
  const recentHighlight = parseBooleanParam(searchParams.get("recentHighlight"));
  const search = searchParams.get("search") || searchParams.get("q") || undefined;
  const page = searchParams.get("page");
  const limit = searchParams.get("limit");

  try {
    const result = await listEvents({
      type: rawType as EventTimeFilter,
      status: rawStatus as PublicationStatus | "ALL",
      category,
      featured,
      recentHighlight,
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
    return handleApiError("Events GET API Error", error);
  }
}

export async function POST(req: NextRequest) {
  const { user, response } = await requireApiAdmin();
  if (response || !user) return response!;

  const { data: body, response: bodyError } = await parseJsonBody(req);
  if (bodyError) return bodyError;

  const parsed = eventSchema.safeParse(body);
  if (!parsed.success) {
    return validationErrorResponse(parsed.error);
  }

  try {
    const created = await createEventRecord(parsed.data, user.id);
    revalidatePath("/admin");
    revalidatePath("/admin/events");
    revalidatePath("/events");
    revalidatePath("/");

    return NextResponse.json(
      {
        success: true,
        message: "Event created successfully.",
        data: created,
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError("Events POST API Error", error);
  }
}
