import { FileText } from "lucide-react";
import AdminLayout from "@/components/AdminLayout";
import BlogManager from "@/components/admin/BlogManager";

const AdminBlogs = () => {
  return (
    <AdminLayout title="Blog Manager" icon={<FileText className="h-5 w-5 text-accent" />}>
      <div className="p-6">
        <BlogManager />
      </div>
    </AdminLayout>
  );
};

export { BlogManager };
export default AdminBlogs;
