import { HeartHandshake } from "lucide-react";
import AdminLayout from "@/components/AdminLayout";
import ManageImpactEvents from "@/components/admin/ManageImpactEvents";

const AdminImpact = () => (
  <AdminLayout title="Impact & Events" icon={<HeartHandshake className="h-5 w-5" />}>
    <ManageImpactEvents />
  </AdminLayout>
);

export default AdminImpact;
