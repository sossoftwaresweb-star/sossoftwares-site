import PortalClient from "@/app/portal/PortalClient";
import { getClientPortalData } from "@/lib/data/portal";

export default async function PortalPage() {
  const portal = await getClientPortalData();

  return <PortalClient portal={portal} />;
}
