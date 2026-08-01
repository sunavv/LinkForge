import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import bcrypt from "bcryptjs";

// Helper to check ownership of the URL
async function checkOwnership(urlId: string, userId: string) {
  const url = await prisma.url.findUnique({
    where: { id: urlId },
  });

  if (!url) return null;
  if (url.userId !== userId) return "unauthorized";
  return url;
}

// GET: Fetch individual URL details
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const url = await checkOwnership(id, user.id);

    if (!url) {
      return NextResponse.json({ error: "URL not found" }, { status: 404 });
    }
    if (url === "unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    return NextResponse.json({ url });
  } catch (error) {
    console.error("Get URL Error:", error);
    return NextResponse.json({ error: "Failed to fetch URL" }, { status: 500 });
  }
}

// PATCH: Update URL
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const url = await checkOwnership(id, user.id);

    if (!url) {
      return NextResponse.json({ error: "URL not found" }, { status: 404 });
    }
    if (url === "unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const { originalUrl, password, expiresAt, clearPassword, clearExpiresAt } = await request.json();
    const updateData: any = {};

    // Validate and update originalUrl
    if (originalUrl) {
      let urlString = originalUrl.trim();
      if (!/^https?:\/\//i.test(urlString)) {
        urlString = "https://" + urlString;
      }
      try {
        new URL(urlString);
        updateData.originalUrl = urlString;
      } catch (e) {
        return NextResponse.json(
          { error: "Please enter a valid URL" },
          { status: 400 }
        );
      }
    }

    // Handle password
    if (clearPassword) {
      updateData.password = null;
    } else if (password && password.trim().length > 0) {
      updateData.password = await bcrypt.hash(password.trim(), 10);
    }

    // Handle expiration date
    if (clearExpiresAt) {
      updateData.expiresAt = null;
    } else if (expiresAt) {
      const parsedDate = new Date(expiresAt);
      if (isNaN(parsedDate.getTime())) {
        return NextResponse.json(
          { error: "Invalid expiration date" },
          { status: 400 }
        );
      }
      if (parsedDate < new Date()) {
        return NextResponse.json(
          { error: "Expiration date must be in the future" },
          { status: 400 }
        );
      }
      updateData.expiresAt = parsedDate;
    }

    const updated = await prisma.url.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({
      message: "URL updated successfully",
      url: {
        id: updated.id,
        originalUrl: updated.originalUrl,
        shortCode: updated.shortCode,
        clicks: updated.clicks,
        expiresAt: updated.expiresAt,
        passwordProtected: !!updated.password,
        updatedAt: updated.updatedAt,
      },
    });
  } catch (error) {
    console.error("Update URL Error:", error);
    return NextResponse.json({ error: "Failed to update URL" }, { status: 500 });
  }
}

// DELETE: Remove URL
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const url = await checkOwnership(id, user.id);

    if (!url) {
      return NextResponse.json({ error: "URL not found" }, { status: 404 });
    }
    if (url === "unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    await prisma.url.delete({
      where: { id },
    });

    return NextResponse.json({ message: "URL deleted successfully" });
  } catch (error) {
    console.error("Delete URL Error:", error);
    return NextResponse.json({ error: "Failed to delete URL" }, { status: 500 });
  }
}
