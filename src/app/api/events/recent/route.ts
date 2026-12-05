import { NextRequest, NextResponse } from "next/server";
import { PublicationStatus } from "@prisma/client";
import {
  handleApiError,
  parseBooleanParam,
  requireApiAdmin,
} from "@/lib/api/responses";
import { listEvents } from "@/server/services/events";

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

  const category = searchParams.get("category") || undefined;
  const featured = parseBooleanParam(searchParams.get("featured"));
  const recentHighlight = parseBooleanParam(searchParams.get("recentHighlight"));
  const search = searchParams.get("search") || searchParams.get("q") || undefined;
  const page = searchParams.get("page");
  const limit = searchParams.get("limit");

  try {
    const result = await listEvents({
      type: "recent",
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
    return handleApiError("Recent Events GET API Error", error);
  }
}
