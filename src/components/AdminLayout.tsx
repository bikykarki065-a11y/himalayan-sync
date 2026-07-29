import { useState, useEffect } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import {
  Package, ClipboardList, MapPin, Settings, LogOut, Menu, Mountain, Plus, Receipt, FileText, Phone, Users, HeartHandshake, Building2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { getLocalAdminSession, clearLocalAdminSession } from "@/lib/adminBypass";

const navItems = [
  { label: "Inventory", path: "/admin/inventory", icon: Package },
  { label: "Blog Manager", path: "/admin/blogs", icon: FileText },
  { label: "Impact & Events", path: "/admin/impact", icon: HeartHandshake },
  { label: "Company Pages", path: "/admin/company-pages", icon: Building2 },

  { label: "Bookings", path: "/admin/bookings", icon: ClipboardList },
  { label: "Payments", path: "/admin/payments", icon: Receipt },
  { label: "Representatives", path: "/admin/representatives", icon: Phone },
  { label: "Alpine Guides", path: "/admin/alpine-guides", icon: Users },
  { label: "Destinations", path: "/admin/destinations", icon: MapPin },
  { label: "Settings", path: "/admin/settings", icon: Settings },
];

interface Props {
  children: React.ReactNode;
  title: string;
  icon?: React.ReactNode;
  actions?: React.ReactNode;
}

const AdminLayout = ({ children, title, icon, actions }: Props) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const check = async () => {
      // Honour the local-bypass session first so admins stay in the panel
      // even when Supabase is unreachable.
      const local = getLocalAdminSession();
      if (local) { setIsAdmin(true); return; }
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) { navigate("/admin/login"); return; }
        const { data: roles } = await supabase.from("user_roles").select("role").eq("user_id", session.user.id);
        const hasAccess = roles?.some((r) => r.role === "admin" || r.role === "moderator");
        if (!hasAccess) {
          toast.error("Access denied");
          await supabase.auth.signOut();
          navigate("/admin/login");
          return;
        }
        setIsAdmin(roles?.some((r) => r.role === "admin") || false);
      } catch {
        navigate("/admin/login");
      }
    };
    check();
  }, [navigate]);

  const handleLogout = async () => {
    clearLocalAdminSession();
    try { await supabase.auth.signOut(); } catch { /* offline */ }
    navigate("/admin/login");
  };

  const Sidebar = ({ className = "" }: { className?: string }) => (
    <aside className={`flex flex-col bg-white/5 backdrop-blur-md border-r border-white/10 ${className}`}>
      <div className="p-5 border-b border-white/10">
        <Link to="/admin/inventory" className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center">
            <Mountain className="h-4 w-4 text-accent" />
          </div>
          <div>
            <p className="text-sm font-bold text-white">Himalayan Sync</p>
            <p className="text-[10px] text-gray-500 uppercase tracking-wider">Admin Panel</p>
          </div>
        </Link>
      </div>

      <nav className="flex-1 p-3 space-y-1">
        {navItems.map((item) => {
          const active = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm transition-all ${
                active
                  ? "bg-accent/15 text-accent border border-accent/20"
                  : "text-gray-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <item.icon className="h-4 w-4 flex-shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-white/10 space-y-1">
        <Link
          to="/admin/add-trip"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-accent hover:bg-accent/10 transition-all"
        >
          <Plus className="h-4 w-4" />
          <span>Add Adventure</span>
        </Link>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-all"
        >
          <LogOut className="h-4 w-4" />
          <span>Log Out</span>
        </button>
      </div>
    </aside>
  );

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white flex">
      {/* Desktop Sidebar */}
      <Sidebar className="hidden lg:flex w-60 fixed inset-y-0 left-0 z-40" />

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setMobileOpen(false)} />
          <Sidebar className="relative w-64 h-full z-10" />
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 lg:ml-60">
        {/* Top bar */}
        <header className="sticky top-0 z-30 bg-[#0a0a0f]/90 backdrop-blur-xl border-b border-white/5">
          <div className="px-6 py-4 flex items-center gap-4">
            <button
              className="lg:hidden text-gray-400 hover:text-white"
              onClick={() => setMobileOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </button>
            {icon}
            <h1 className="font-bold text-lg">{title}</h1>
            <div className="ml-auto flex items-center gap-3">
              {actions}
            </div>
          </div>
        </header>

        <main>{children}</main>
      </div>
    </div>
  );
};

export default AdminLayout;
