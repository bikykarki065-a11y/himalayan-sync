import { Video } from "lucide-react";
import AdminLayout from "@/components/AdminLayout";
import ManageVideoReviews from "@/components/admin/ManageVideoReviews";

const AdminVideoReviews = () => (
  <AdminLayout title="Video Reviews" icon={<Video className="h-5 w-5" />}>
    <ManageVideoReviews />
  </AdminLayout>
);

export default AdminVideoReviews;
