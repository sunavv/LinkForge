import { prisma } from "./db";
import { parseUserAgent } from "./analytics";

export async function recordUrlClick(urlId: string, headersList: Headers) {
  try {
    const userAgent = headersList.get("user-agent") || "";
    const referer = headersList.get("referer") || "";

    // Parse IP Address
    const ip = headersList.get("x-forwarded-for")?.split(",")[0] ||
               headersList.get("x-real-ip") ||
               "127.0.0.1";

    const parsedUA = parseUserAgent(userAgent);

    // Mock country and city for rich dashboard presentation in local testing
    let country = headersList.get("x-vercel-ip-country");
    let city = headersList.get("x-vercel-ip-city");

    if (ip === "127.0.0.1" || ip === "::1" || ip.startsWith("192.168.") || ip.startsWith("10.")) {
      // Rotate mock countries to generate beautiful visual graphs locally
      const mockLocations = [
        { country: "United States", city: "New York" },
        { country: "Germany", city: "Berlin" },
        { country: "United Kingdom", city: "London" },
        { country: "Canada", city: "Toronto" },
        { country: "India", city: "Mumbai" },
        { country: "Japan", city: "Tokyo" },
      ];
      const selected = mockLocations[Math.floor(Math.random() * mockLocations.length)];
      country = selected.country;
      city = selected.city;
    } else {
      country = country || "Unknown";
      city = city || "Unknown";
    }

    // Safely parse hostname from referer
    let parsedReferer = "Direct";
    if (referer) {
      try {
        parsedReferer = new URL(referer).hostname;
      } catch (e) {
        parsedReferer = "Other";
      }
    }

    // Increment click and write analytics log in a single transaction
    await prisma.$transaction([
      prisma.url.update({
        where: { id: urlId },
        data: { clicks: { increment: 1 } },
      }),
      prisma.analytics.create({
        data: {
          urlId,
          ipAddress: ip,
          browser: parsedUA.browser,
          device: parsedUA.device,
          operatingSystem: parsedUA.os,
          country,
          city,
          referer: parsedReferer,
        },
      }),
    ]);
  } catch (error) {
    console.error("Failed to record analytics:", error);
  }
}
