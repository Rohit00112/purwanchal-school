import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { VacancyStatus } from "@prisma/client";
import {
  handleApiError,
  parseJsonBody,
  requireApiAdmin,
  validationErrorResponse,
} from "@/lib/api/responses";
import { vacancyUpdateSchema } from "@/lib/validation/schemas";
import {
  deleteVacancyRecord,
  getVacancyByIdOrSlug,
  updateVacancyRecord,
} from "@/server/services/vacancies";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    const record = await getVacancyByIdOrSlug(id);
    if (!record) {
      return NextResponse.json(
        { success: false, error: "Vacancy not found." },
        { status: 404 }
      );
    }

    if (record.status !== VacancyStatus.OPEN) {
      const { response } = await requireApiAdmin();
      if (response) return response;
    }

    return NextResponse.json({ success: true, data: record });
  } catch (error) {
    return handleApiError("Vacancy Detail GET API Error", error);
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

  const parsed = vacancyUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return validationErrorResponse(parsed.error);
  }

  try {
    const updated = await updateVacancyRecord(id, parsed.data);
    revalidatePath("/admin");
    revalidatePath("/admin/vacancies");
    revalidatePath("/");

    return NextResponse.json({
      success: true,
      message: "Vacancy updated successfully.",
      data: updated,
    });
  } catch (error) {
    return handleApiError("Vacancy PATCH API Error", error);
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
    await deleteVacancyRecord(id);
    revalidatePath("/admin");
    revalidatePath("/admin/vacancies");
    revalidatePath("/");

    return NextResponse.json({
      success: true,
      message: "Vacancy deleted successfully.",
    });
  } catch (error) {
    return handleApiError("Vacancy DELETE API Error", error);
  }
}
