import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { PublicationStatus } from "@prisma/client";
import {
  handleApiError,
  parseJsonBody,
  requireApiAdmin,
  validationErrorResponse,
} from "@/lib/api/responses";
import { examResultUpdateSchema } from "@/lib/validation/schemas";
import {
  deleteExamResultRecord,
  getExamResultByIdOrSlug,
  updateExamResultRecord,
} from "@/server/services/results";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    const record = await getExamResultByIdOrSlug(id);
    if (!record) {
      return NextResponse.json(
        { success: false, error: "Exam result not found." },
        { status: 404 }
      );
    }

    if (record.status !== PublicationStatus.PUBLISHED) {
      const { response } = await requireApiAdmin();
      if (response) return response;
    }

    return NextResponse.json({ success: true, data: record });
  } catch (error) {
    return handleApiError("Result Detail GET API Error", error);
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

  const parsed = examResultUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return validationErrorResponse(parsed.error);
  }

  try {
    const updated = await updateExamResultRecord(id, parsed.data);
    revalidatePath("/admin");
    revalidatePath("/admin/results");
    revalidatePath("/");

    return NextResponse.json({
      success: true,
      message: "Exam result updated successfully.",
      data: updated,
    });
  } catch (error) {
    return handleApiError("Result PATCH API Error", error);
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
    await deleteExamResultRecord(id);
    revalidatePath("/admin");
    revalidatePath("/admin/results");
    revalidatePath("/");

    return NextResponse.json({
      success: true,
      message: "Exam result deleted successfully.",
    });
  } catch (error) {
    return handleApiError("Result DELETE API Error", error);
  }
}
