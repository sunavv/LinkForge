import { prisma } from "./db";

const ALPHABET = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

export function generateRandomCode(length: number = 6): string {
  let result = "";
  for (let i = 0; i < length; i++) {
    result += ALPHABET.charAt(Math.floor(Math.random() * ALPHABET.length));
  }
  return result;
}

export async function generateUniqueShortCode(length: number = 6): Promise<string> {
  let code = generateRandomCode(length);
  let attempts = 0;

  while (attempts < 10) {
    const existing = await prisma.url.findUnique({
      where: { shortCode: code },
    });
    if (!existing) return code;
    code = generateRandomCode(length);
    attempts++;
  }

  // If collision is still occurring, retry with 8 characters
  return generateRandomCode(length + 2);
}
