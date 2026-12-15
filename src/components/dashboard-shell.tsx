import Link from "next/link";

export const dashboardDetails = {
  user: { title: "User dashboard", description: "Your home and property services." },
  agent: { title: "House agent dashboard", description: "Your listings and client enquiries." },
  landlord: { title: "Landlord dashboard", description: "Your properties and tenancies." },
} as const;

export type DashboardRole = keyof typeof dashboardDetails;
export const dashboardRoles = ["user", "agent", "landlord"] as const satisfies readonly DashboardRole[];

export function DashboardShell({ role }: { role: DashboardRole }) {
  const dashboard = dashboardDetails[role];

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <Link href="/" className="font-semibold text-emerald-800 underline underline-offset-4">
        Homely
      </Link>
      <section className="mt-8 rounded-2xl border border-emerald-900/10 bg-white p-8">
        <h1 className="text-3xl font-semibold tracking-tight">{dashboard.title}</h1>
        <p className="mt-3 text-slate-700">{dashboard.description}</p>
      </section>
    </main>
  );
}
