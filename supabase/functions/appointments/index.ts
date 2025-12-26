// Supabase Edge Function for full CRUD on appointments
// @deno-types="https://esm.sh/@supabase/supabase-js@2"
/// <reference lib="deno.ns" />
/// <reference lib="deno.unstable" />
import "https://deno.land/std@0.224.0/dotenv/load.ts";
// @ts-ignore: IDE may not resolve remote module, but Deno will
import "jsr:@supabase/functions-js/edge-runtime.d.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
}

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error("Missing Supabase environment variables in Edge Function.");
}
const supabase = createClient(supabaseUrl, supabaseServiceKey);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("", { headers: corsHeaders })
  }

  try {
    const url = new URL(req.url)
    const path = url.pathname.split("/").filter(Boolean)
    const method = req.method

    // POST /appointments - create
    if (method === "POST" && path[path.length-1] === "appointments") {
      const body = await req.json();
      if (!body.user_id || !body.doctor || !body.appointment_time) {
        return new Response(JSON.stringify({ error: "Missing required fields" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
      const { data, error } = await supabase.from("appointments").insert(body).select().single();
      if (error) throw error;
      return new Response(JSON.stringify({ appointment: data }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // GET /appointments - list for user (optionally filter by user_id)
    if (method === "GET" && path[path.length-1] === "appointments") {
      const user_id = url.searchParams.get("user_id");
      let query = supabase.from("appointments").select("*");
      if (user_id) query = query.eq("user_id", user_id);
      const { data, error } = await query;
      if (error) throw error;
      return new Response(JSON.stringify({ appointments: data }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // PATCH /appointments/:id - update
    if (method === "PATCH" && path[path.length-2] === "appointments") {
      const id = path[path.length-1];
      const body = await req.json();
      const { data, error } = await supabase.from("appointments").update(body).eq("id", id).select().single();
      if (error) throw error;
      return new Response(JSON.stringify({ appointment: data }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // DELETE /appointments/:id - delete
    if (method === "DELETE" && path[path.length-2] === "appointments") {
      const id = path[path.length-1];
      const { error } = await supabase.from("appointments").delete().eq("id", id);
      if (error) throw error;
      return new Response(JSON.stringify({ success: true }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    return new Response(JSON.stringify({ error: "Not found" }), { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: (err as Error).message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
