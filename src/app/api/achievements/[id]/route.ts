import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import {
  handleApiError,
  parseJsonBody,
  requireApiAdmin,
  validationErrorResponse,
} from "@/lib/api/responses";
import { achievementUpdateSchema } from "@/lib/validation/schemas";
import {
  deleteAchievementRecord,
  getAchievementById,
  updateAchievementRecord,
} from "@/server/services/achievements";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    const item = await getAchievementById(id);
    if (!item) {
      return NextResponse.json(
        { success: false, error: "Achievement not found." },
        { status: 404 }
      );
    }

    if (!item.isPublished) {
      const { response } = await requireApiAdmin();
      if (response) return response;
    }

    return NextResponse.json({ success: true, data: item });
  } catch (error) {
    return handleApiError("Achievement Detail GET API Error", error);
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { response } = await requireApiAdmin();
  if (response) return response;

  const { data: body, response: bodyError } = await parseJsonBody(req);
  if (bodyError) return bodyError;

  const parsed = achievementUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return validationErrorResponse(parsed.error);
  }

  try {
    const updated = await updateAchievementRecord(id, parsed.data);
    revalidatePath("/admin");
    revalidatePath("/admin/gallery");
    revalidatePath("/gallery");

    return NextResponse.json({
      success: true,
      message: "Achievement updated successfully.",
      data: updated,
    });
  } catch (error) {
    return handleApiError("Achievement PATCH API Error", error);
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { response } = await requireApiAdmin();
  if (response) return response;

  try {
    await deleteAchievementRecord(id);
    revalidatePath("/admin");
    revalidatePath("/admin/gallery");
    revalidatePath("/gallery");

    return NextResponse.json({
      success: true,
      message: "Achievement deleted successfully.",
    });
  } catch (error) {
    return handleApiError("Achievement DELETE API Error", error);
  }
}
