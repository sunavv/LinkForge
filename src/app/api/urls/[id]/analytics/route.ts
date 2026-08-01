import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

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

    // Check ownership
    const url = await prisma.url.findUnique({
      where: { id },
    });

    if (!url) {
      return NextResponse.json({ error: "URL not found" }, { status: 404 });
    }
    if (url.userId !== user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    // Fetch all analytics records for this URL
    const analytics = await prisma.analytics.findMany({
      where: { urlId: id },
      orderBy: { timestamp: "desc" },
    });

    // 1. Daily Clicks for the last 7 days
    const last7Days = Array.from({ length: 7 }).map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      return d.toISOString().split("T")[0]; // YYYY-MM-DD
    }).reverse();

    const dailyClicksMap = new Map<string, number>();
    last7Days.forEach(date => dailyClicksMap.set(date, 0));

    analytics.forEach(record => {
      const dateStr = record.timestamp.toISOString().split("T")[0];
      if (dailyClicksMap.has(dateStr)) {
        dailyClicksMap.set(dateStr, (dailyClicksMap.get(dateStr) || 0) + 1);
      }
    });

    const dailyClicks = last7Days.map(date => ({
      date: new Date(date).toLocaleDateString(undefined, { month: "short", day: "numeric" }),
      clicks: dailyClicksMap.get(date) || 0,
    }));

    // Helper to group and sort records
    const groupCount = (field: "device" | "browser" | "country" | "referer") => {
      const map = new Map<string, number>();
      analytics.forEach(record => {
        const val = record[field] || "Unknown";
        map.set(val, (map.get(val) || 0) + 1);
      });
      return Array.from(map.entries())
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 5); // top 5
    };

    const deviceStats = groupCount("device");
    const browserStats = groupCount("browser");
    const countryStats = groupCount("country");
    const refererStats = groupCount("referer");

    return NextResponse.json({
      url: {
        id: url.id,
        originalUrl: url.originalUrl,
        shortCode: url.shortCode,
        clicks: url.clicks,
        createdAt: url.createdAt,
      },
      dailyClicks,
      deviceStats,
      browserStats,
      countryStats,
      refererStats,
      totalAnalytics: analytics.length,
    });
  } catch (error) {
    console.error("Fetch URL Analytics Error:", error);
    return NextResponse.json({ error: "Failed to fetch analytics" }, { status: 500 });
  }
}
