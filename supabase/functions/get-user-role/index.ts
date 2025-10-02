
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const supabaseClient = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    { auth: { persistSession: false } }
  );

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new Error("Invalid authorization header format");
    }

    const token = authHeader.replace("Bearer ", "");
    if (!token || token.length < 10) {
      throw new Error("Invalid or missing access token");
    }

    const { data: userData, error: userError } = await supabaseClient.auth.getUser(token);
    if (userError) throw new Error(`Authentication error: ${userError.message}`);
    const user = userData.user;
    if (!user?.id) throw new Error("User not authenticated");

    console.log(`Checking roles for user: ${user.id}`);

    // Enhanced session validation
    const sessionAge = user.last_sign_in_at ? 
      (Date.now() - new Date(user.last_sign_in_at).getTime()) / (1000 * 60 * 60) : 24;
    
    if (sessionAge > 8) { // 8 hour session timeout for admin operations
      console.log(`Session expired for user ${user.id}: ${sessionAge} hours old`);
      throw new Error("Admin session expired. Please sign in again.");
    }

    // Get user roles with enhanced validation
    const { data: roles, error: rolesError } = await supabaseClient
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id);

    if (rolesError) {
      console.error("Error fetching user roles:", rolesError);
      throw new Error("Failed to fetch user roles");
    }

    const userRoles = roles?.map(r => r.role) || [];
    const isAdmin = userRoles.includes('admin');
    const isModerator = userRoles.includes('moderator');

    // Log admin access attempt
    await supabaseClient.rpc('log_security_audit', {
      action_type: 'admin',
      resource_type: 'role_check',
      resource_id: user.id,
      details: { 
        roles: userRoles, 
        session_age_hours: sessionAge,
        ip_address: req.headers.get("x-forwarded-for") || "unknown",
        user_agent: req.headers.get("user-agent") || "unknown"
      }
    });

    console.log(`User ${user.id} roles:`, userRoles);

    return new Response(JSON.stringify({
      user_id: user.id,
      roles: userRoles,
      is_admin: isAdmin,
      is_moderator: isModerator,
      has_elevated_access: isAdmin || isModerator,
      session_valid: true,
      session_age_hours: Math.round(sessionAge * 100) / 100
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("ERROR in get-user-role:", errorMessage);
    
    // Log failed admin access attempts
    try {
      await supabaseClient.rpc('log_security_audit', {
        action_type: 'admin',
        resource_type: 'access_denied',
        details: { 
          error: errorMessage,
          ip_address: req.headers.get("x-forwarded-for") || "unknown",
          user_agent: req.headers.get("user-agent") || "unknown"
        }
      });
    } catch (logError) {
      console.error("Failed to log security event:", logError);
    }
    
    const status = errorMessage.includes("Authentication") ? 401 : 
                  errorMessage.includes("Invalid") ? 400 : 
                  errorMessage.includes("expired") ? 401 : 500;
    
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status,
    });
  }
});
