export interface ParsedUA {
  device: string;
  browser: string;
  os: string;
}

export function parseUserAgent(ua: string | null): ParsedUA {
  if (!ua) {
    return { device: "Unknown", browser: "Unknown", os: "Unknown" };
  }

  // Device classification
  let device = "Desktop";
  if (/mobi|android|iphone|ipod/i.test(ua)) {
    device = "Mobile";
  } else if (/tablet|ipad|playbook|silk/i.test(ua)) {
    device = "Tablet";
  }

  // Browser classification
  let browser = "Other";
  if (/edg/i.test(ua)) {
    browser = "Edge";
  } else if (/chrome|crios/i.test(ua)) {
    browser = "Chrome";
  } else if (/firefox|fxios/i.test(ua)) {
    browser = "Firefox";
  } else if (/safari/i.test(ua) && !/chrome|crios|edg/i.test(ua)) {
    browser = "Safari";
  } else if (/opr\//i.test(ua)) {
    browser = "Opera";
  }

  // OS classification
  let os = "Other";
  if (/windows/i.test(ua)) {
    os = "Windows";
  } else if (/macintosh|mac os x/i.test(ua)) {
    os = "macOS";
  } else if (/iphone|ipad|ipod/i.test(ua)) {
    os = "iOS";
  } else if (/android/i.test(ua)) {
    os = "Android";
  } else if (/linux/i.test(ua)) {
    os = "Linux";
  }

  return { device, browser, os };
}
