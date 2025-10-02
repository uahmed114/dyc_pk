
import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const detectGenderFromName = (firstName: string): string | null => {
  if (!firstName) return null;
  
  const name = firstName.toLowerCase().trim();
  
  // Common male names
  const maleNames = [
    'james', 'john', 'robert', 'michael', 'william', 'david', 'richard', 'charles', 'joseph', 'thomas',
    'christopher', 'daniel', 'paul', 'mark', 'donald', 'steven', 'kenneth', 'andrew', 'brian', 'joshua',
    'kevin', 'ronald', 'anthony', 'edward', 'jason', 'jeffrey', 'ryan', 'jacob', 'gary', 'nicholas',
    'eric', 'jonathan', 'stephen', 'larry', 'justin', 'scott', 'brandon', 'benjamin', 'samuel', 'gregory'
  ];
  
  // Common female names
  const femaleNames = [
    'mary', 'patricia', 'jennifer', 'linda', 'elizabeth', 'barbara', 'susan', 'jessica', 'sarah', 'karen',
    'nancy', 'lisa', 'betty', 'helen', 'sandra', 'donna', 'carol', 'ruth', 'sharon', 'michelle',
    'laura', 'sarah', 'kimberly', 'deborah', 'dorothy', 'lisa', 'nancy', 'karen', 'betty', 'helen',
    'sandra', 'donna', 'carol', 'ruth', 'sharon', 'michelle', 'laura', 'sarah', 'kimberly', 'deborah'
  ];
  
  if (maleNames.includes(name)) {
    return 'Male';
  }
  
  if (femaleNames.includes(name)) {
    return 'Female';
  }
  
  return null;
};

const detectGenderFromBio = (bioText: string): string | null => {
  if (!bioText) return null;
  
  const text = bioText.toLowerCase();
  
  // Count pronouns
  const malePronouns = (text.match(/\b(he|him|his)\b/g) || []).length;
  const femalePronouns = (text.match(/\b(she|her|hers)\b/g) || []).length;
  
  if (malePronouns > femalePronouns && malePronouns > 1) {
    return 'Male';
  }
  
  if (femalePronouns > malePronouns && femalePronouns > 1) {
    return 'Female';
  }
  
  return null;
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

    const { lawyer_v2_id, first_name, bio_text, batch_mode } = await req.json();

    if (batch_mode) {
      // Batch processing mode
      console.log('Starting batch gender detection...');
      
      const { data: lawyers, error: lawyersError } = await supabaseClient
        .from('lawyers_v2')
        .select('id, first_name, bio')
        .is('gender', null)
        .limit(100);

      if (lawyersError) {
        throw lawyersError;
      }

      if (!lawyers || lawyers.length === 0) {
        return new Response(
          JSON.stringify({ message: 'No lawyers found for gender detection' }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      let processed = 0;
      let updated = 0;

      for (const lawyer of lawyers) {
        processed++;
        console.log(`Processing lawyer ${lawyer.id} (${processed}/${lawyers.length})`);

        let detectedGender = null;

        // Try name-based detection first
        if (lawyer.first_name) {
          detectedGender = detectGenderFromName(lawyer.first_name);
        }

        // If name-based detection failed, try bio-based detection
        if (!detectedGender && lawyer.bio) {
          detectedGender = detectGenderFromBio(lawyer.bio);
        }

        if (detectedGender) {
          const { error: updateError } = await supabaseClient
            .from('lawyers_v2')
            .update({ gender: detectedGender })
            .eq('id', lawyer.id);

          if (!updateError) {
            updated++;
            console.log(`Updated gender for lawyer ${lawyer.id}: ${detectedGender}`);
          } else {
            console.error(`Failed to update lawyer ${lawyer.id}:`, updateError);
          }
        }
      }

      return new Response(
        JSON.stringify({ 
          processed,
          updated,
          message: `Batch processing completed. Updated ${updated} out of ${processed} lawyers.`
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );

    } else {
      // Single lawyer processing mode
      if (!lawyer_v2_id) {
        return new Response(
          JSON.stringify({ error: 'Missing lawyer_v2_id' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      console.log(`Detecting gender for lawyer ${lawyer_v2_id}`);

      let detectedGender = null;

      // Try name-based detection first
      if (first_name) {
        detectedGender = detectGenderFromName(first_name);
      }

      // If name-based detection failed, try bio-based detection
      if (!detectedGender && bio_text) {
        detectedGender = detectGenderFromBio(bio_text);
      }

      if (detectedGender) {
        // Update the lawyer's gender
        const { error: updateError } = await supabaseClient
          .from('lawyers_v2')
          .update({ gender: detectedGender })
          .eq('id', lawyer_v2_id);

        if (updateError) {
          throw updateError;
        }

        console.log(`Successfully detected and updated gender for lawyer ${lawyer_v2_id}: ${detectedGender}`);

        return new Response(
          JSON.stringify({ 
            success: true,
            lawyer_v2_id,
            detected_gender: detectedGender,
            method: first_name ? 'name-based' : 'bio-based'
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      } else {
        console.log(`Could not detect gender for lawyer ${lawyer_v2_id}`);

        return new Response(
          JSON.stringify({ 
            success: false,
            lawyer_v2_id,
            message: 'Could not detect gender from available data'
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    }

  } catch (error) {
    console.error('Error in detect-lawyer-gender function:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'An unknown error occurred' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
