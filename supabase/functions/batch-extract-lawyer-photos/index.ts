
import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const BATCH_SIZE = 3; // Process 3 lawyers at a time
const DELAY_BETWEEN_BATCHES = 2000; // 2 seconds delay between batches

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Get lawyers who don't have photos yet
    const { data: lawyers, error: lawyersError } = await supabaseClient
      .from('lawyers_v2')
      .select('id, justia, linkedin, facebook, twitter')
      .not('justia', 'is', null)
      .limit(50); // Process up to 50 lawyers

    if (lawyersError) {
      throw lawyersError;
    }

    if (!lawyers || lawyers.length === 0) {
      return new Response(
        JSON.stringify({ message: 'No lawyers found for photo extraction' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`Starting batch photo extraction for ${lawyers.length} lawyers`);

    let totalProcessed = 0;
    let successful = 0;
    let failed = 0;
    const errors: string[] = [];

    // Process lawyers in batches
    for (let i = 0; i < lawyers.length; i += BATCH_SIZE) {
      const batch = lawyers.slice(i, i + BATCH_SIZE);
      const batchNumber = Math.floor(i / BATCH_SIZE) + 1;
      const totalBatches = Math.ceil(lawyers.length / BATCH_SIZE);
      
      console.log(`Processing batch ${batchNumber} of ${totalBatches}`);

      // Process each lawyer in the current batch
      for (const lawyer of batch) {
        totalProcessed++;
        console.log(`Processing lawyer V2 ${lawyer.id} (${totalProcessed}/${lawyers.length})`);

        try {
          // Check if lawyer already has a photo
          const { data: existingPhoto } = await supabaseClient
            .from('lawyer_photos')
            .select('id')
            .eq('lawyer_id', lawyer.id)
            .limit(1);

          if (existingPhoto && existingPhoto.length > 0) {
            console.log(`Lawyer ${lawyer.id} already has a photo, skipping`);
            successful++;
            continue;
          }

          // Try to extract photo from Justia first (most reliable)
          if (lawyer.justia) {
            const justiaResult = await supabaseClient.functions.invoke('extract-lawyer-photos', {
              body: {
                lawyer_v2_id: lawyer.id,
                source_url: lawyer.justia,
                source_type: 'justia'
              }
            });

            if (justiaResult.data?.success) {
              successful++;
              continue;
            }
          }

          // Try LinkedIn if Justia failed
          if (lawyer.linkedin) {
            const linkedinResult = await supabaseClient.functions.invoke('extract-lawyer-photos', {
              body: {
                lawyer_v2_id: lawyer.id,
                source_url: lawyer.linkedin,
                source_type: 'social_media'
              }
            });

            if (linkedinResult.data?.success) {
              successful++;
              continue;
            }
          }

          // Try Facebook if others failed
          if (lawyer.facebook) {
            const facebookResult = await supabaseClient.functions.invoke('extract-lawyer-photos', {
              body: {
                lawyer_v2_id: lawyer.id,
                source_url: lawyer.facebook,
                source_type: 'social_media'
              }
            });

            if (facebookResult.data?.success) {
              successful++;
              continue;
            }
          }

          // Try Twitter if all others failed
          if (lawyer.twitter) {
            const twitterResult = await supabaseClient.functions.invoke('extract-lawyer-photos', {
              body: {
                lawyer_v2_id: lawyer.id,
                source_url: lawyer.twitter,
                source_type: 'social_media'
              }
            });

            if (twitterResult.data?.success) {
              successful++;
              continue;
            }
          }

          // If we get here, no photo was found
          failed++;
          console.log(`No photo found for lawyer V2 ${lawyer.id}`);

        } catch (error) {
          failed++;
          const errorMsg = `Failed to process lawyer ${lawyer.id}: ${error instanceof Error ? error.message : String(error)}`;
          console.error(errorMsg);
          errors.push(errorMsg);
        }
      }

      // Wait between batches to avoid overwhelming servers
      if (i + BATCH_SIZE < lawyers.length) {
        console.log(`Waiting ${DELAY_BETWEEN_BATCHES/1000} seconds before next batch...`);
        await new Promise(resolve => setTimeout(resolve, DELAY_BETWEEN_BATCHES));
      }
    }

    const result = {
      total: lawyers.length,
      processed: totalProcessed,
      successful,
      failed,
      errors: errors.slice(0, 10) // Limit errors to first 10
    };

    console.log(`Batch photo extraction completed: ${JSON.stringify(result)}`);

    return new Response(
      JSON.stringify(result),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in batch photo extraction:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'An unknown error occurred' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
