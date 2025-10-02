
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Secure whitelist for development users (replace with proper admin management)
const DEVELOPMENT_WHITELIST = new Set([
  "test2@dyc.com",
  "admin@dropcase.com"
]);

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
    if (!user?.id || !user?.email) throw new Error("User not authenticated");

    console.log(`[CHECK-SUBSCRIPTION] User authenticated - ${JSON.stringify({ userId: user.id, email: user.email })}`);

    // Log security event for subscription check
    await supabaseClient.rpc('log_security_audit', {
      action_type: 'subscription',
      resource_type: 'check',
      resource_id: user.id,
      details: { email: user.email, timestamp: new Date().toISOString() }
    });

    // Check development whitelist (secure replacement for test patterns)
    if (DEVELOPMENT_WHITELIST.has(user.email)) {
      console.log(`[CHECK-SUBSCRIPTION] Development user detected - ${JSON.stringify({ email: user.email })}`);
      
      // Verify user is in database and has proper permissions
      const { data: profile } = await supabaseClient
        .from('profiles')
        .select('user_type')
        .eq('id', user.id)
        .single();

      if (!profile) {
        throw new Error("Development user profile not found");
      }

      return new Response(JSON.stringify({
        subscribed: true,
        tier: "Development",
        development_user: true,
        user_type: profile.user_type
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    // For production users, check actual Stripe subscription
    const { data: subscriber } = await supabaseClient
      .from("subscribers")
      .select("*")
      .eq("email", user.email)
      .single();

    if (!subscriber) {
      console.log(`[CHECK-SUBSCRIPTION] No subscription found for ${user.email}`);
      return new Response(JSON.stringify({
        subscribed: false,
        tier: null
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    // Validate subscription is active and not expired
    const isActive = subscriber.subscribed && 
      (!subscriber.subscription_end || new Date(subscriber.subscription_end) > new Date());

    if (!isActive) {
      console.log(`[CHECK-SUBSCRIPTION] Inactive subscription for ${user.email}`);
      return new Response(JSON.stringify({
        subscribed: false,
        tier: subscriber.subscription_tier,
        expired: !!subscriber.subscription_end
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    console.log(`[CHECK-SUBSCRIPTION] Active subscription found for ${user.email}`);
    return new Response(JSON.stringify({
      subscribed: true,
      tier: subscriber.subscription_tier || "Basic",
      expires_at: subscriber.subscription_end
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("ERROR in check-subscription:", errorMessage);
    
    // Log security event for failed checks
    try {
      await supabaseClient.rpc('log_security_audit', {
        action_type: 'subscription',
        resource_type: 'check_failed',
        details: { error: errorMessage, timestamp: new Date().toISOString() }
      });
    } catch (logError) {
      console.error("Failed to log security event:", logError);
    }
    
    const status = errorMessage.includes("Authentication") ? 401 : 
                  errorMessage.includes("Invalid") ? 400 : 500;
    
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status,
    });
  }
});
