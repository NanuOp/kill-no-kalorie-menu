import { notFound } from "next/navigation";
import StaffDashboard from "@/components/platform/StaffDashboard";
import { isStaffCitySlug } from "@/lib/platform/staff";
import { citySlugs } from "@/data/cities";

export const dynamicParams = false;

export function generateStaticParams() {
  return citySlugs.map((city) => ({ city }));
}

export default async function StaffCityDashboardPage({ params }: { params: Promise<{ city: string }> }) {
  const { city } = await params;
  if (!isStaffCitySlug(city)) notFound();
  return (
    <main className="min-h-screen bg-paper text-ink">
      <StaffDashboard city={city} />
    </main>
  );
}
