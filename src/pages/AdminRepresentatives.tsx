import { Users } from "lucide-react";
import AdminLayout from "@/components/AdminLayout";
import ManageRepresentatives from "@/components/admin/ManageRepresentatives";

const AdminRepresentatives = () => (
  <AdminLayout title="Representatives" icon={<Users className="h-5 w-5" />}>
    <ManageRepresentatives />
  </AdminLayout>
);

export default AdminRepresentatives;
