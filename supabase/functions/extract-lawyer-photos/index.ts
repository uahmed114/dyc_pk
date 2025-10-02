
import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const extractPhotoFromJustia = async (url: string): Promise<string | null> => {
  try {
    console.log(`Extracting from Justia URL: ${url}`);
    
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });
    
    if (!response.ok) {
      console.log(`HTTP error: ${response.status}`);
      return null;
    }
    
    const html = await response.text();
    
    // Look for profile images in Justia pages
    const imagePatterns = [
      /<img[^>]+class="[^"]*profile[^"]*"[^>]+src="([^"]+)"/i,
      /<img[^>]+src="([^"]*profile[^"]*\.(?:jpg|jpeg|png|gif))"/i,
      /<img[^>]+src="(https:\/\/justatic\.com\/h-profile-images\/[^"]+)"/i,
      /<div[^>]*class="[^"]*photo[^"]*"[^>]*>.*?<img[^>]+src="([^"]+)"/is
    ];
    
    for (const pattern of imagePatterns) {
      const match = html.match(pattern);
      if (match && match[1]) {
        let photoUrl = match[1];
        
        // Skip placeholder images
        if (photoUrl.includes('placeholder') || photoUrl.includes('default') || photoUrl.includes('avatar')) {
          continue;
        }
        
        // Make URL absolute if relative
        if (photoUrl.startsWith('/')) {
          photoUrl = `https://justia.com${photoUrl}`;
        }
        
        console.log(`Found Justia photo: ${photoUrl}`);
        return photoUrl;
      }
    }
    
    console.log('No photo found in Justia page');
    return null;
    
  } catch (error) {
    console.error('Error extracting from Justia:', error);
    return null;
  }
};

const extractPhotoFromSocialMedia = async (url: string): Promise<string | null> => {
  try {
    console.log(`Extracting from social media URL: ${url}`);
    
    // For social media, we have very limited access due to privacy restrictions
    // This is a placeholder that would need proper API access
    
    return null;
    
  } catch (error) {
    console.error('Error extracting from social media:', error);
    return null;
  }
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

    const { lawyer_v2_id, source_url, source_type } = await req.json();

    if (!lawyer_v2_id || !source_url || !source_type) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: lawyer_v2_id, source_url, source_type' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`Extracting photo for lawyer ${lawyer_v2_id} from ${source_type}: ${source_url}`);

    let photoUrl: string | null = null;

    // Route to appropriate extractor based on source type
    switch (source_type.toLowerCase()) {
      case 'justia':
        photoUrl = await extractPhotoFromJustia(source_url);
        break;
      case 'social_media':
        photoUrl = await extractPhotoFromSocialMedia(source_url);
        break;
      default:
        console.log(`Unknown source type: ${source_type}, trying Justia extractor`);
        photoUrl = await extractPhotoFromJustia(source_url);
    }

    if (photoUrl) {
      // Store the photo in the database
      const { error: insertError } = await supabaseClient
        .from('lawyer_photos')
        .insert({
          lawyer_id: lawyer_v2_id,
          photo_url: photoUrl,
          source_type: source_type,
          source_url: source_url,
          is_verified: false
        });

      if (insertError) {
        console.error('Error storing photo:', insertError);
        return new Response(
          JSON.stringify({ error: 'Failed to store photo' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      console.log(`Successfully extracted ${source_type} photo for lawyer V2 ${lawyer_v2_id}`);

      return new Response(
        JSON.stringify({ 
          success: true, 
          photo_url: photoUrl,
          lawyer_v2_id,
          source_type
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    } else {
      console.log(`No photo found for lawyer V2 ${lawyer_v2_id}`);
      
      return new Response(
        JSON.stringify({ 
          success: false, 
          message: 'No photo found',
          lawyer_v2_id,
          source_type
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

  } catch (error) {
    console.error('Error in extract-lawyer-photos function:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'An unknown error occurred' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
