
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@14.21.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  const timestamp = new Date().toISOString();
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[${timestamp}][CREATE-CHECKOUT] ${step}${detailsStr}`);
};

const logAudit = async (supabaseClient: any, userId: string, action: string, data?: any) => {
  try {
    await supabaseClient.from("subscription_audit_log").insert({
      user_id: userId,
      action,
      new_data: data || null,
      changed_by: userId,
    });
  } catch (error) {
    console.error('Failed to log audit entry:', error);
  }
};

const validateInput = (user: any) => {
  if (!user?.email || !user?.id) {
    throw new Error("Invalid user data");
  }
  
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(user.email)) {
    throw new Error("Invalid email format");
  }
  
  const cleanEmail = user.email.replace(/[<>\"'&]/g, '');
  if (cleanEmail !== user.email) {
    throw new Error("Invalid characters in email");
  }
  
  return { cleanEmail };
};

const validateOrigin = (origin: string | null) => {
  if (!origin) {
    throw new Error("Missing origin header");
  }
  
  const allowedOrigins = [
    "http://localhost:3000",
    "https://localhost:3000",
  ];
  
  const isDevelopment = origin.includes("localhost") || origin.includes("127.0.0.1");
  const isAllowedOrigin = allowedOrigins.some(allowed => origin.startsWith(allowed));
  
  if (!isDevelopment && !isAllowedOrigin) {
    logStep("Origin validation warning", { origin });
  }
  
  return true;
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
    logStep("Function started");

    const authHeader = req.headers.get("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new Error("Authentication required");
    }

    const token = authHeader.replace("Bearer ", "");
    if (!token || token.length < 10) {
      throw new Error("Invalid authentication token");
    }

    const { data: userData, error: userError } = await supabaseClient.auth.getUser(token);
    if (userError) {
      logStep("Authentication failed", { error: userError.message });
      throw new Error("Authentication failed");
    }
    
    const user = userData.user;
    if (!user?.email || !user?.id) {
      throw new Error("User authentication required");
    }
    
    logStep("User authenticated", { userId: user.id });

    const { cleanEmail } = validateInput(user);
    
    const origin = req.headers.get("origin");
    validateOrigin(origin);

    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey || !stripeKey.startsWith("sk_")) {
      throw new Error("Payment system configuration error");
    }

    const stripe = new Stripe(stripeKey, {
      apiVersion: "2023-10-16",
    });

    const customers = await stripe.customers.list({ 
      email: cleanEmail, 
      limit: 1 
    });
    
    let customerId;
    if (customers.data.length > 0) {
      customerId = customers.data[0].id;
      logStep("Found existing customer", { customerId });
    } else {
      logStep("Creating new customer");
    }

    const sessionConfig: any = {
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: { 
              name: "Drop Your Case - Basic Plan",
              description: "Essential access to legal resources"
            },
            unit_amount: 799,
            recurring: { interval: "month" },
          },
          quantity: 1,
        },
      ],
      mode: "subscription",
      success_url: `${origin}/plans?success=true`,
      cancel_url: `${origin}/plans?canceled=true`,
      metadata: {
        user_id: user.id,
        user_email: cleanEmail,
        plan: "basic",
        created_at: new Date().toISOString(),
      },
      payment_method_types: ['card'],
      billing_address_collection: 'required',
    };

    if (customerId) {
      sessionConfig.customer = customerId;
      sessionConfig.customer_update = {
        address: "auto",
      };
    } else {
      sessionConfig.customer_email = cleanEmail;
    }

    const session = await stripe.checkout.sessions.create(sessionConfig);

    await logAudit(supabaseClient, user.id, 'checkout_session_created', {
      session_id: session.id,
      customer_id: customerId,
      amount: 799,
      timestamp: new Date().toISOString(),
    });

    logStep("Checkout session created successfully", { sessionId: session.id });

    return new Response(JSON.stringify({ url: session.url }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
    
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "An error occurred";
    logStep("ERROR", { message: errorMessage });
    
    let publicMessage = "An error occurred while processing your request";
    let status = 500;
    
    if (errorMessage.includes("Authentication")) {
      publicMessage = "Authentication required";
      status = 401;
    } else if (errorMessage.includes("Invalid")) {
      publicMessage = "Invalid request";
      status = 400;
    } else if (errorMessage.includes("Payment system")) {
      publicMessage = "Payment system temporarily unavailable";
      status = 503;
    }
    
    return new Response(JSON.stringify({ error: publicMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status,
    });
  }
});
