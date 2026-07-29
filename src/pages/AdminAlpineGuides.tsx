import { Mountain } from "lucide-react";
import AdminLayout from "@/components/AdminLayout";
import ManageAlpineGuides from "@/components/admin/ManageAlpineGuides";

const AdminAlpineGuides = () => (
  <AdminLayout title="Alpine Guides" icon={<Mountain className="h-5 w-5" />}>
    <ManageAlpineGuides />
  </AdminLayout>
);

export default AdminAlpineGuides;
