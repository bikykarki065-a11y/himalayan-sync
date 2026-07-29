import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Mountain, Lock, Mail, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { tryLocalAdminLogin } from "@/lib/adminBypass";

const AdminLogin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      toast.error("Please fill in all fields");
      return;
    }

    // 1. Structural credential bypass — runs BEFORE any network call so a
    //    "Failed to fetch" on Supabase cannot block admin access.
    const localSession = tryLocalAdminLogin(email, password);
    if (localSession) {
      toast.success("Welcome back!");
      // Fire-and-forget Supabase sign-in so RLS-backed writes succeed when
      // the network is actually reachable. We do not await or block on it.
      supabase.auth.signInWithPassword({ email, password }).catch(() => {});
      navigate("/admin/inventory");
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error || !data?.user) throw error ?? new Error("Login failed");

      const { data: roles } = await (supabase.from as any)("user_roles")
        .select("role")
        .eq("user_id", data.user.id);

      const hasAccess = roles && roles.some((r: any) => r.role === "admin" || r.role === "moderator");
      if (!hasAccess) {
        await supabase.auth.signOut();
        setLoading(false);
        toast.error("Access denied. Staff privileges required.");
        return;
      }

      setLoading(false);
      toast.success("Welcome back!");
      navigate("/admin/inventory");
    } catch (err: any) {
      setLoading(false);
      toast.error(err?.message || "Sign-in failed. Check credentials and try again.");
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-accent/10 border border-accent/20 mb-4">
            <Mountain className="h-8 w-8 text-accent" />
          </div>
          <h1 className="text-2xl font-bold text-white">Admin Portal</h1>
          <p className="text-gray-400 text-sm mt-1">Sign in to manage adventures</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4 bg-[#111118] border border-white/10 rounded-2xl p-8">
          <div className="space-y-2">
            <label className="text-sm text-gray-400">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-10 bg-[#0a0a0f] border-white/10 text-white placeholder:text-gray-600"
                placeholder="admin@company.com"
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm text-gray-400">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
              <Input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pl-10 pr-10 bg-[#0a0a0f] border-white/10 text-white placeholder:text-gray-600"
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-accent text-accent-foreground hover:bg-accent/90 rounded-xl py-5"
          >
            {loading ? "Signing in..." : "Sign In"}
          </Button>
        </form>
      </motion.div>
    </div>
  );
};

export default AdminLogin;
