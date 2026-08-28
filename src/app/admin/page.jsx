import AdminClient from "@/app/admin/AdminClient";
import { getAdminDashboardData } from "@/lib/data/admin";

export default async function AdminPage() {
  const dashboard = await getAdminDashboardData();

  return <AdminClient dashboard={dashboard} />;
}
