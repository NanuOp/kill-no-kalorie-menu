import { redirect } from "next/navigation";

/** Legacy URL — kitchen queues are per city at /staff/[city]/dashboard */
export default function LegacyStaffDashboardPage() {
  redirect("/staff");
}
