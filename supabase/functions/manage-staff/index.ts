import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

serve(async (req) => {
  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  };

  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceRoleKey);

    const { action, email, password, role } = await req.json();

    if (action === "setup-staff") {
      // Create or update user
      const { data: existingUsers } = await supabase.auth.admin.listUsers();
      let userId: string;

      const existing = existingUsers?.users?.find((u: any) => u.email === email);
      if (existing) {
        // Update password
        await supabase.auth.admin.updateUserById(existing.id, { password });
        userId = existing.id;
      } else {
        // Create user
        const { data: newUser, error: createErr } = await supabase.auth.admin.createUser({
          email,
          password,
          email_confirm: true,
        });
        if (createErr) throw createErr;
        userId = newUser.user.id;
      }

      // Assign role (upsert)
      const { error: roleErr } = await supabase.from("user_roles").upsert(
        { user_id: userId, role: role || "moderator" },
        { onConflict: "user_id,role" }
      );
      if (roleErr) throw roleErr;

      return new Response(JSON.stringify({ success: true, userId }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ error: "Unknown action" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Content-Type": "application/json",
      },
    });
  }
});
