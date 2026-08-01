import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { recordUrlClick } from "@/lib/record";
import { headers } from "next/headers";
import { verifyPassword } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const { shortCode, password } = await request.json();

    if (!shortCode || !password) {
      return NextResponse.json(
        { error: "Short code and password are required" },
        { status: 400 }
      );
    }

    const url = await prisma.url.findUnique({
      where: { shortCode },
    });

    if (!url) {
      return NextResponse.json({ error: "URL not found" }, { status: 404 });
    }

    // Expiration check
    if (url.expiresAt && new Date() > url.expiresAt) {
      return NextResponse.json({ error: "This URL has expired" }, { status: 410 });
    }

    if (!url.password) {
      return NextResponse.json({ error: "This URL is not password-protected" }, { status: 400 });
    }

    // Verify password
    const isPasswordValid = await verifyPassword(password.trim(), url.password);
    if (!isPasswordValid) {
      return NextResponse.json(
        { error: "Incorrect password" },
        { status: 401 }
      );
    }

    // Correct password - record analytics and return destination
    const headersList = await headers();
    await recordUrlClick(url.id, headersList);

    return NextResponse.json({
      message: "Password verified",
      originalUrl: url.originalUrl,
    });
  } catch (error) {
    console.error("Verify Password Error:", error);
    return NextResponse.json(
      { error: "Failed to verify password" },
      { status: 500 }
    );
  }
}
