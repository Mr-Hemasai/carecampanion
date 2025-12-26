// Supabase Edge Function for medication operations
// @deno-types="https://esm.sh/@supabase/supabase-js@2"
/// <reference lib="deno.ns" />
/// <reference lib="deno.unstable" />
import "https://deno.land/std@0.224.0/dotenv/load.ts";
// @ts-ignore: IDE may not resolve remote module, but Deno will
import "https://deno.land/std@0.224.0/dotenv/load.ts";
// @deno-types="https://esm.sh/@supabase/supabase-js@2"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// CORS headers
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
};

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
console.log("DEBUG: SUPABASE_URL:", Deno.env.get("SUPABASE_URL"));
console.log("DEBUG: SUPABASE_SERVICE_ROLE_KEY exists:", !!Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"));
if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error("Missing Supabase environment variables in Edge Function.");
}
const supabase = createClient(supabaseUrl, supabaseServiceKey);

console.log('SUPABASE_URL:', supabaseUrl);
console.log('SUPABASE_SERVICE_ROLE_KEY:', !!supabaseServiceKey);

function _isLocalDev() {
  return (
    Deno.env.get("SUPABASE_ENV") === "local" ||
    Deno.env.get("DENO_ENV") === "development" ||
    Deno.env.get("NODE_ENV") === "development"
  );
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(undefined, { status: 204, headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const path = url.pathname.split("/").filter(Boolean);
    const method = req.method;

    // GET /medications?user_id=...
    if (method === "GET" && path[path.length - 1] === "medications") {
      const user_id = url.searchParams.get("user_id");
      if (user_id) {
        const { data, error } = await supabase
          .from("medications")
          .select("*")
          .eq("user_id", user_id);
        if (error) throw error;
        return new Response(JSON.stringify({ medications: data }), {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      } else {
        const { data, error } = await supabase.from("medications").select("*");
        if (error) throw error;
        return new Response(JSON.stringify({ medications: data }), {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

    // POST /medications - add new medication
    if (method === "POST" && path[path.length - 1] === "medications") {
      const body = await req.json();
      console.log("POST /medications received body:", body);
      if (!body.user_id && _isLocalDev()) {
        body.user_id = "51c4a6bd-08db-4a14-9683-7401b2659f14";
      }
      const { data, error } = await supabase
        .from("medications")
        .insert([body])
        .select()
        .single();
      console.log("POST /medications insert result:", { data, error });
      if (error) throw error;
      return new Response(JSON.stringify({ medication: data }), {
        status: 201,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // PATCH /medications/:id - update medication
    if (method === "PATCH" && path[path.length - 2] === "medications") {
      const id = path[path.length - 1];
      const body = await req.json();
      const { data, error } = await supabase
        .from("medications")
        .update(body)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return new Response(JSON.stringify({ medication: data }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // DELETE /medications/:id - delete medication
    if (method === "DELETE" && path[path.length - 2] === "medications") {
      const id = path[path.length - 1];
      const { error } = await supabase
        .from("medications")
        .delete()
        .eq("id", id);
      if (error) throw error;
      return new Response(JSON.stringify({ success: true }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ error: "Not found" }), {
      status: 404,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.log("Edge Function caught error:", error);
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : JSON.stringify(error),
      }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

/*
Sample curl commands:
# Add medication
curl -X POST http://127.0.0.1:54321/functions/v1/medications -H 'Content-Type: application/json' -d '{"name":"Paracetamol","dosage":"500mg"}'
# List medications
curl http://127.0.0.1:54321/functions/v1/medications
# Update medication
curl -X PATCH http://127.0.0.1:54321/functions/v1/medications/1 -H 'Content-Type: application/json' -d '{"dosage":"650mg"}'
# Delete medication
curl -X DELETE http://127.0.0.1:54321/functions/v1/medications/1
*/
