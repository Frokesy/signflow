import { DashboardCard } from "@/components/dashboard-card";
import { dashboardDetails, dashboardRoles } from "@/components/dashboard-shell";

export default function HomePage() {
  return (
    <main className="mx-auto max-w-4xl px-6 py-16">
      <h1 className="text-5xl font-semibold tracking-tight">Homely</h1>
      <nav aria-label="Dashboards" className="mt-10">
        <ul className="grid gap-4 sm:grid-cols-3">
          {dashboardRoles.map((role) => (
            <DashboardCard key={role} role={role} {...dashboardDetails[role]} />
          ))}
        </ul>
      </nav>
    </main>
  );
}
