import type { Metadata } from "next";
import { DashboardShell, dashboardDetails } from "@/components/dashboard-shell";

const role = "landlord";
export const metadata: Metadata = {
  title: dashboardDetails[role].title,
};

export default function DashboardPage() {
  return <DashboardShell role={role} />;
}
