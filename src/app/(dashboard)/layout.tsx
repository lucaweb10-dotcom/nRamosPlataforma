import type { ReactNode } from "react";
import { redirect } from "next/navigation";

import Sidebar from "../../components/features/navigation/Sidebar";
import { createClient } from "../../lib/supabase/server";

type DashboardLayoutProps = {
  children: ReactNode;
};

export default async function DashboardLayout({ children }: DashboardLayoutProps) {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-bg-primary text-text-primary">
      <div className="flex min-h-screen">
        <Sidebar userEmail={user.email ?? ""} userId={user.id} />
        <main className="flex-1 bg-bg-primary p-3">{children}</main>
      </div>
    </div>
  );
}
