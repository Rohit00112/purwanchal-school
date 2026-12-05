import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import sharp from "sharp";

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
]);

const MAX_IMAGE_FILE_SIZE = 8 * 1024 * 1024; // 8MB
const MAX_PDF_FILE_SIZE = 15 * 1024 * 1024; // 15MB

export async function POST(req: NextRequest) {
  try {
    // 1. Verify Authentication
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized. Please sign in to upload files." },
        { status: 401 }
      );
    }

    // 2. Parse Form Data
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const requestedKind = String(formData.get("kind") || "").toLowerCase();

    if (!file) {
      return NextResponse.json(
        { success: false, error: "No file was uploaded." },
        { status: 400 }
      );
    }

    const mimeType = (file.type || "").toLowerCase();
    const isPdfFile =
      mimeType === "application/pdf" ||
      (mimeType === "" && file.name.toLowerCase().endsWith(".pdf"));
    const isImageFile = ALLOWED_IMAGE_MIME_TYPES.has(mimeType);

    if (requestedKind === "image" && !isImageFile) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid file type. Only JPG, PNG, WebP, GIF, and AVIF images are permitted.",
        },
        { status: 400 }
      );
    }

    // 3. Validate File Type
    if (!isImageFile && !isPdfFile) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Invalid file type. Only PDF documents and JPG, PNG, WebP, GIF, or AVIF images are permitted.",
        },
        { status: 400 }
      );
    }

    // 4. Validate Size
    const maxAllowedSize = isPdfFile ? MAX_PDF_FILE_SIZE : MAX_IMAGE_FILE_SIZE;
    if (file.size > maxAllowedSize) {
      return NextResponse.json(
        {
          success: false,
          error: isPdfFile
            ? "PDF file size exceeds the 15MB limit."
            : "File size exceeds 8MB limit. Please upload a smaller image.",
        },
        { status: 400 }
      );
    }

    // 5. Ensure Upload Directory Exists
    const uploadDir = path.join(process.cwd(), "public", "uploads");
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    // 6. Read Buffer & Process File Safely
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const uniqueId = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}`;

    if (isPdfFile) {
      // Verify PDF magic signature (%PDF-) to avoid disguised non-PDF uploads
      if (buffer.subarray(0, 5).toString("ascii") !== "%PDF-") {
        return NextResponse.json(
          {
            success: false,
            error: "The uploaded file is not a valid PDF document.",
          },
          { status: 400 }
        );
      }

      const finalFilename = `${uniqueId}.pdf`;
      const finalPath = path.join(uploadDir, finalFilename);
      await fs.promises.writeFile(finalPath, buffer);

      return NextResponse.json({
        success: true,
        url: `/uploads/${finalFilename}`,
        filename: finalFilename,
        originalName: file.name,
        mimeType: "application/pdf",
        fileType: "pdf",
        size: file.size,
      });
    }

    let finalFilename = `${uniqueId}.webp`;
    let finalPath = path.join(uploadDir, finalFilename);
    let outputMimeType = "image/webp";

    try {
      if (mimeType === "image/gif") {
        // Keep GIF animated without WebP conversion
        finalFilename = `${uniqueId}.gif`;
        finalPath = path.join(uploadDir, finalFilename);
        outputMimeType = "image/gif";
        await fs.promises.writeFile(finalPath, buffer);
      } else {
        // Optimize to high-quality responsive WebP
        await sharp(buffer)
          .rotate() // auto-orient EXIF
          .resize({ width: 1920, height: 1920, fit: "inside", withoutEnlargement: true })
          .webp({ quality: 82, effort: 4 })
          .toFile(finalPath);
      }
    } catch (sharpError) {
      console.warn("[Upload Sharp Warning, writing raw file]", sharpError);
      const rawExt = path.extname(file.name).toLowerCase();
      const safeExt = [".jpg", ".jpeg", ".png", ".webp", ".avif"].includes(rawExt) ? rawExt : ".jpg";
      finalFilename = `${uniqueId}${safeExt}`;
      finalPath = path.join(uploadDir, finalFilename);
      outputMimeType = mimeType || "image/jpeg";
      await fs.promises.writeFile(finalPath, buffer);
    }

    const publicUrl = `/uploads/${finalFilename}`;

    return NextResponse.json({
      success: true,
      url: publicUrl,
      filename: finalFilename,
      originalName: file.name,
      mimeType: outputMimeType,
      fileType: "image",
      size: file.size,
    });
  } catch (error: unknown) {
    console.error("[Upload API Error]", error);
    const errorMessage =
      error instanceof Error
        ? error.message
        : "An unexpected error occurred while processing the upload.";
    return NextResponse.json(
      {
        success: false,
        error: errorMessage,
      },
      { status: 500 }
    );
  }
}
