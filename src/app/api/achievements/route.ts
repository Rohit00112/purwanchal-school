import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import {
  handleApiError,
  parseBooleanParam,
  parseJsonBody,
  requireApiAdmin,
  validationErrorResponse,
} from "@/lib/api/responses";
import { achievementSchema } from "@/lib/validation/schemas";
import { createAchievementRecord, listAchievements } from "@/server/services/achievements";

export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams;
  const includeUnpublished = parseBooleanParam(searchParams.get("all"));
  const category = searchParams.get("category") || undefined;

  if (includeUnpublished) {
    const { response } = await requireApiAdmin();
    if (response) return response;
  }

  try {
    const items = await listAchievements({
      category,
      publishedOnly: !includeUnpublished,
    });

    return NextResponse.json({
      success: true,
      data: items,
      meta: { total: items.length },
    });
  } catch (error) {
    return handleApiError("Achievements GET API Error", error);
  }
}

export async function POST(req: NextRequest) {
  const { response } = await requireApiAdmin();
  if (response) return response;

  const { data: body, response: bodyError } = await parseJsonBody(req);
  if (bodyError) return bodyError;

  const parsed = achievementSchema.safeParse(body);
  if (!parsed.success) {
    return validationErrorResponse(parsed.error);
  }

  try {
    const created = await createAchievementRecord(parsed.data);
    revalidatePath("/admin");
    revalidatePath("/admin/gallery");
    revalidatePath("/gallery");

    return NextResponse.json(
      {
        success: true,
        message: "Achievement created successfully.",
        data: created,
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError("Achievements POST API Error", error);
  }
}
