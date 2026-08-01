import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import AnalyticsContainer from "@/components/AnalyticsContainer";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function AnalyticsPage({ params }: PageProps) {
  const user = await getSessionUser();

  if (!user) {
    redirect("/login");
  }

  const { id } = await params;

  return <AnalyticsContainer urlId={id} />;
}
