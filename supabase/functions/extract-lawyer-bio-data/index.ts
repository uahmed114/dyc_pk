
import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { extractFromJustia } from './justia-extractor.ts';
import { extractFromLinkedIn } from './linkedin-extractor.ts';
import { extractFromAvvo } from './avvo-extractor.ts';
import { extractFromFacebook } from './facebook-extractor.ts';
import { extractFromTwitter } from './twitter-extractor.ts';
import { storeBioData } from './database-service.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    let requestBody;
    try {
      const textBody = await req.text();
      console.log('Raw request body:', textBody);
      
      if (!textBody || textBody.trim() === '') {
        throw new Error('Empty request body');
      }
      
      requestBody = JSON.parse(textBody);
    } catch (parseError) {
      console.error('JSON parsing error:', parseError);
      return new Response(
        JSON.stringify({ 
          error: 'Invalid JSON in request body', 
          details: parseError instanceof Error ? parseError.message : String(parseError) 
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { lawyer_v2_id, source_url, source_type } = requestBody;

    if (!lawyer_v2_id || !source_url || !source_type) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: lawyer_v2_id, source_url, source_type' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`Extracting bio data for lawyer ${lawyer_v2_id} from ${source_type}: ${source_url}`);

    let extractedData = null;

    // Route to appropriate extractor based on source type
    switch (source_type.toLowerCase()) {
      case 'source_url':
      case 'justia':
        extractedData = await extractFromJustia(source_url);
        break;
      case 'linkedin':
        extractedData = await extractFromLinkedIn(source_url);
        break;
      case 'avvo':
        extractedData = await extractFromAvvo(source_url);
        break;
      case 'facebook':
        extractedData = await extractFromFacebook(source_url);
        break;
      case 'twitter':
        extractedData = await extractFromTwitter(source_url);
        break;
      default:
        console.log(`Unknown source type: ${source_type}, falling back to Justia extractor`);
        extractedData = await extractFromJustia(source_url);
    }

    if (extractedData) {
      await storeBioData(supabaseClient, lawyer_v2_id, source_type, source_url, extractedData);

      return new Response(
        JSON.stringify({ 
          success: true, 
          extracted_data: extractedData,
          lawyer_v2_id 
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    } else {
      return new Response(
        JSON.stringify({ 
          success: false, 
          message: 'No bio data found', 
          lawyer_v2_id 
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

  } catch (error) {
    console.error('Error in extract-lawyer-bio-data function:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'An unknown error occurred' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
