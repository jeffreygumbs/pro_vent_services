import { redirect } from "next/navigation";
import { getServerSession, isAdminSession } from "@/lib/auth/server-session";
import ManagementPortalShell from "./client-layout";

export const dynamic = "force-dynamic";

export default async function ManagementPortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession();
  if (!session?.user) {
    redirect("/auth/signin");
  }
  if (!isAdminSession(session)) {
    redirect("/auth/signin?error=admin-required");
  }

  return <ManagementPortalShell>{children}</ManagementPortalShell>;
}
