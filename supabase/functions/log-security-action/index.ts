
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Rate limiting map (in production, use Redis or similar)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

const RATE_LIMIT_WINDOW = 60000; // 1 minute
const MAX_REQUESTS_PER_WINDOW = 100; // Max 100 security events per minute per user

function checkRateLimit(identifier: string): boolean {
  const now = Date.now();
  const userLimit = rateLimitMap.get(identifier);
  
  if (!userLimit || now > userLimit.resetTime) {
    rateLimitMap.set(identifier, { count: 1, resetTime: now + RATE_LIMIT_WINDOW });
    return true;
  }
  
  if (userLimit.count >= MAX_REQUESTS_PER_WINDOW) {
    return false;
  }
  
  userLimit.count++;
  return true;
}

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
    const { data: userData, error: userError } = await supabaseClient.auth.getUser(token);
    if (userError) throw new Error(`Authentication error: ${userError.message}`);
    const user = userData.user;
    if (!user?.id) throw new Error("User not authenticated");

    // Rate limiting check
    const clientIdentifier = `${user.id}_${req.headers.get("x-forwarded-for")}`;
    if (!checkRateLimit(clientIdentifier)) {
      console.warn(`Rate limit exceeded for user ${user.id}`);
      return new Response(JSON.stringify({ error: "Rate limit exceeded" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 429,
      });
    }

    const { action, details, ip_address } = await req.json();

    if (!action) {
      throw new Error("Missing required field: action");
    }

    // Validate action format
    const actionPattern = /^[a-zA-Z_]+$/;
    if (!actionPattern.test(action)) {
      throw new Error("Invalid action format");
    }

    console.log(`Logging security action for user ${user.id}: ${action}`);

    const logEntry = {
      user_id: user.id,
      action,
      new_data: {
        details: details || null,
        ip_address: ip_address || req.headers.get("x-forwarded-for") || "unknown",
        user_agent: req.headers.get("user-agent") || "unknown",
        timestamp: new Date().toISOString(),
        session_id: token.substring(0, 16), // First 16 chars as session identifier
      },
      changed_by: user.id
    };

    // Insert into audit log
    const { error: insertError } = await supabaseClient
      .from("subscription_audit_log")
      .insert(logEntry);

    if (insertError) {
      console.error("Failed to insert audit log:", insertError);
      throw new Error("Failed to log security action");
    }

    console.log("Security action logged successfully:", JSON.stringify({
      user_id: user.id,
      action,
      timestamp: logEntry.new_data.timestamp
    }));

    return new Response(JSON.stringify({
      success: true,
      message: "Security action logged successfully",
      action,
      timestamp: logEntry.new_data.timestamp
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("ERROR in log-security-action:", errorMessage);
    
    const status = errorMessage.includes("Authentication") ? 401 : 
                  errorMessage.includes("Invalid") || errorMessage.includes("Missing") ? 400 : 
                  errorMessage.includes("Rate limit") ? 429 : 500;
    
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status,
    });
  }
});
