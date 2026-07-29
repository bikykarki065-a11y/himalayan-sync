import { Building2 } from "lucide-react";
import AdminLayout from "@/components/AdminLayout";
import ManageCompanyPages from "@/components/admin/ManageCompanyPages";

const AdminCompanyPages = () => (
  <AdminLayout title="Company Pages" icon={<Building2 className="h-5 w-5" />}>
    <ManageCompanyPages />
  </AdminLayout>
);

export default AdminCompanyPages;
