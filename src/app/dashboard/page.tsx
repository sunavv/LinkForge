import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import DashboardContainer from "@/components/DashboardContainer";

export default async function DashboardPage() {
  const user = await getSessionUser();

  // Middleware usually handles this, but server-side safety fallback check is good
  if (!user) {
    redirect("/login");
  }

  // Pass user details into the Client Container
  return <DashboardContainer user={user} />;
}
