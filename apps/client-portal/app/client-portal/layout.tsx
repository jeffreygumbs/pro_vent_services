import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/auth/server-session";
import ClientPortalShell from "./client-layout";

export const dynamic = "force-dynamic";

export default async function ClientPortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession();
  if (!session?.user) {
    redirect("/auth/signin");
  }

  return <ClientPortalShell>{children}</ClientPortalShell>;
}
