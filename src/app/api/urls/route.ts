import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { generateUniqueShortCode } from "@/lib/shortcode";
import bcrypt from "bcryptjs";

// GET: Fetch all shortened URLs for the logged-in user
export async function GET(request: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || "";

    const urls = await prisma.url.findMany({
      where: {
        userId: user.id,
        OR: [
          { originalUrl: { contains: search } },
          { shortCode: { contains: search } },
        ],
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ urls });
  } catch (error) {
    console.error("Fetch URLs Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch URLs" },
      { status: 500 }
    );
  }
}

// POST: Create a shortened URL
export async function POST(request: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { originalUrl, customAlias, password, expiresAt } = await request.json();

    if (!originalUrl) {
      return NextResponse.json(
        { error: "Original URL is required" },
        { status: 400 }
      );
    }

    // URL validation
    let urlString = originalUrl.trim();
    if (!/^https?:\/\//i.test(urlString)) {
      urlString = "https://" + urlString;
    }

    try {
      new URL(urlString);
    } catch (e) {
      return NextResponse.json(
        { error: "Please enter a valid URL (e.g., https://example.com)" },
        { status: 400 }
      );
    }

    let shortCode = "";

    // Handle Custom Alias
    if (customAlias) {
      const alias = customAlias.trim();
      
      // Validation for custom alias
      if (!/^[a-zA-Z0-9-_]+$/.test(alias)) {
        return NextResponse.json(
          { error: "Custom alias can only contain letters, numbers, dashes, and underscores" },
          { status: 400 }
        );
      }

      if (alias.length < 3 || alias.length > 30) {
        return NextResponse.json(
          { error: "Custom alias must be between 3 and 30 characters" },
          { status: 400 }
        );
      }

      // Check if alias exists
      const existing = await prisma.url.findUnique({
        where: { shortCode: alias },
      });

      if (existing) {
        return NextResponse.json(
          { error: "This custom alias is already taken" },
          { status: 409 }
        );
      }

      shortCode = alias;
    } else {
      shortCode = await generateUniqueShortCode(6);
    }

    // Hash link protection password if provided
    let hashedPassword = null;
    if (password && password.trim().length > 0) {
      hashedPassword = await bcrypt.hash(password.trim(), 10);
    }

    // Parse expiration date
    let expirationDate = null;
    if (expiresAt) {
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
      expirationDate = parsedDate;
    }

    // Save URL to database
    const newUrl = await prisma.url.create({
      data: {
        userId: user.id,
        originalUrl: urlString,
        shortCode,
        password: hashedPassword,
        expiresAt: expirationDate,
      },
    });

    return NextResponse.json(
      {
        message: "URL shortened successfully",
        url: {
          id: newUrl.id,
          originalUrl: newUrl.originalUrl,
          shortCode: newUrl.shortCode,
          clicks: newUrl.clicks,
          expiresAt: newUrl.expiresAt,
          passwordProtected: !!newUrl.password,
          createdAt: newUrl.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Create URL Error:", error);
    return NextResponse.json(
      { error: "An unexpected error occurred while shortening the URL" },
      { status: 500 }
    );
  }
}
