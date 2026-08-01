import { notFound, redirect } from "next/navigation";
import { headers } from "next/headers";
import { prisma } from "@/lib/db";
import { recordUrlClick } from "@/lib/record";
import PasswordForm from "@/components/PasswordForm";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ code: string }>;
}

export default async function RedirectPage({ params }: PageProps) {
  const { code } = await params;

  // Query the shortened code
  const url = await prisma.url.findUnique({
    where: { shortCode: code },
  });

  if (!url) {
    notFound();
  }

  // Check Expiration
  if (url.expiresAt && new Date() > url.expiresAt) {
    redirect("/expired");
  }

  // If password protected, render the password validation gate
  if (url.password) {
    return <PasswordForm shortCode={code} />;
  }

  // Standard redirection: record analytics and redirect
  const headersList = await headers();
  await recordUrlClick(url.id, headersList);

  redirect(url.originalUrl);
}
