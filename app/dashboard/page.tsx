import { getUser } from "@netlify/identity";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SignOutButton } from "@/components/auth/SignOutButton";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dashboard — CodeMaster",
};

export default async function DashboardPage() {
  const user = await getUser();
  if (!user) redirect("/login");

  return (
    <section className="account-shell">
      <p className="eyebrow">Dashboard</p>
      <h1>{user.name ? `Welcome, ${user.name}` : "Welcome to CodeMaster"}</h1>
      <p className="account-email">Signed in as {user.email}.</p>
      <div className="dashboard-panel">
        <h2>Learning activity</h2>
        <p>Lessons and progress tracking are not available yet.</p>
      </div>
      <SignOutButton />
    </section>
  );
}
