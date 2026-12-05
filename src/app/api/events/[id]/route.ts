import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { PublicationStatus } from "@prisma/client";
import {
  handleApiError,
  parseJsonBody,
  requireApiAdmin,
  validationErrorResponse,
} from "@/lib/api/responses";
import { eventUpdateSchema } from "@/lib/validation/schemas";
import {
  deleteEventRecord,
  getEventByIdOrSlug,
  updateEventRecord,
} from "@/server/services/events";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    const event = await getEventByIdOrSlug(id);
    if (!event) {
      return NextResponse.json(
        { success: false, error: "Event not found." },
        { status: 404 }
      );
    }

    if (event.status !== PublicationStatus.PUBLISHED) {
      const { response } = await requireApiAdmin();
      if (response) return response;
    }

    return NextResponse.json({ success: true, data: event });
  } catch (error) {
    return handleApiError("Event Detail GET API Error", error);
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

  const parsed = eventUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return validationErrorResponse(parsed.error);
  }

  try {
    const existing = await getEventByIdOrSlug(id);
    const updated = await updateEventRecord(id, parsed.data);

    revalidatePath("/admin");
    revalidatePath("/admin/events");
    if (existing) revalidatePath(`/events/${existing.slug}`);
    revalidatePath(`/events/${updated.slug}`);
    revalidatePath("/events");
    revalidatePath("/");

    return NextResponse.json({
      success: true,
      message: "Event updated successfully.",
      data: updated,
    });
  } catch (error) {
    return handleApiError("Event PATCH API Error", error);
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
    const deleted = await deleteEventRecord(id);
    revalidatePath("/admin");
    revalidatePath("/admin/events");
    revalidatePath(`/events/${deleted.slug}`);
    revalidatePath("/events");
    revalidatePath("/");

    return NextResponse.json({
      success: true,
      message: "Event deleted successfully.",
    });
  } catch (error) {
    return handleApiError("Event DELETE API Error", error);
  }
}
