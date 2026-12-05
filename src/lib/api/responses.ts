import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import { auth } from "@/lib/auth";

export async function requireApiAdmin() {
  const session = await auth();
  if (!session?.user) {
    return {
      user: null,
      response: NextResponse.json(
        { success: false, error: "Unauthorized. Administrative authentication required." },
        { status: 401 }
      ),
    };
  }
  return { user: session.user, response: null };
}

export async function parseJsonBody(req: NextRequest) {
  try {
    const data = await req.json();
    return { data, response: null };
  } catch {
    return {
      data: null,
      response: NextResponse.json(
        { success: false, error: "Invalid JSON request body." },
        { status: 400 }
      ),
    };
  }
}

export function validationErrorResponse(error: ZodError) {
  const message =
    error.issues.map((issue) => issue.message).filter(Boolean).join(", ") ||
    "Invalid request data.";
  return NextResponse.json({ success: false, error: message }, { status: 400 });
}

export function handleApiError(context: string, error: unknown) {
  if (error instanceof ZodError) {
    return validationErrorResponse(error);
  }
  const message = error instanceof Error ? error.message : "An internal server error occurred.";
  if (message.toLowerCase().includes("not found")) {
    return NextResponse.json({ success: false, error: message }, { status: 404 });
  }
  console.error(`[${context}]`, error);
  return NextResponse.json(
    { success: false, error: "An internal server error occurred." },
    { status: 500 }
  );
}

export function parseBooleanParam(value: string | null): boolean | undefined {
  if (value === "true") return true;
  if (value === "false") return false;
  return undefined;
}
