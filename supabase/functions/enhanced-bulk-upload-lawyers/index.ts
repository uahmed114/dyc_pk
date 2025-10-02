import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.50.0'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface LawyerRecord {
  display_name?: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  phone_number?: string;
  bio?: string;
  business_name?: string;
  business_website?: string;
  location_display?: string;
  city?: string;
  state_code?: string;
  zip_code?: string;
  practice_areas?: string;
  years_experience?: number;
  source_url?: string;
  linkedin?: string;
  facebook?: string;
  twitter?: string;
  avvo?: string;
  justia?: string;
  martindale?: string;
  lawyers_com?: string;
}

interface ProcessingJob {
  id: string;
  state_code: string;
  total_records: number;
  chunk_size: number;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  current_chunk: number;
  total_chunks: number;
  processed_records: number;
  successful_inserts: number;
  duplicate_merges: number;
  errors: number;
  started_at: string;
  completed_at?: string;
  error_message?: string;
}

// Enhanced phone normalization function
function normalizePhoneNumber(phone: string): { normalized: string; extension?: string; isValid: boolean; warning?: string } {
  if (!phone || typeof phone !== 'string') {
    return { normalized: '', isValid: false };
  }

  const originalPhone = phone.trim();
  
  // Remove common prefixes and clean up
  let cleaned = originalPhone
    .replace(/^\+?1[-.\s]?/, '') // Remove +1 country code
    .replace(/[^\d\sxX().-]/g, '') // Keep only digits, spaces, x, X, (), ., -
    .trim();

  // Extract extension
  let extension: string | undefined;
  const extMatch = cleaned.match(/(?:ext?\.?|extension)\s*(\d+)$/i);
  if (extMatch) {
    extension = extMatch[1];
    cleaned = cleaned.replace(/(?:ext?\.?|extension)\s*\d+$/i, '').trim();
  }

  // Remove all non-digit characters for validation
  const digitsOnly = cleaned.replace(/\D/g, '');
  
  // Check if it's a valid US phone number (10 digits)
  if (digitsOnly.length === 10) {
    const formatted = `(${digitsOnly.slice(0, 3)}) ${digitsOnly.slice(3, 6)}-${digitsOnly.slice(6)}`;
    return {
      normalized: formatted + (extension ? ` Ext. ${extension}` : ''),
      extension,
      isValid: true
    };
  }
  
  // Handle incomplete or invalid numbers
  if (digitsOnly.length < 10) {
    return {
      normalized: originalPhone,
      isValid: false,
      warning: `Incomplete phone number (${digitsOnly.length} digits): "${originalPhone}"`
    };
  }
  
  if (digitsOnly.length > 10) {
    return {
      normalized: originalPhone,
      isValid: false,
      warning: `Phone number too long (${digitsOnly.length} digits): "${originalPhone}"`
    };
  }
  
  // Fallback for edge cases
  return {
    normalized: originalPhone,
    isValid: false,
    warning: `Could not normalize phone: "${originalPhone}"`
  };
}

// Header mapping function
function createHeaderMapping(): { [key: string]: string } {
  return {
    'Business Name': 'business_name',
    'Business_Site': 'business_website', 
    'City': 'city',
    'Detail_Url': 'detail_url',
    'First Name': 'first_name',
    'Full Name': 'display_name',
    'Last Name': 'last_name',
    'Phone Number': 'phone_number',
    'Practice_Areas': 'practice_areas',
    'Social_Media.Avvo': 'avvo',
    'Social_Media.Facebook': 'facebook',
    'Social_Media.Justia': 'justia',
    'Social_Media.Lawyers.com': 'lawyers_com',
    'Social_Media.LinkedIn': 'linkedin',
    'Social_Media.Martindale': 'martindale',
    'Social_Media.Twitter': 'twitter',
    'Source_URL': 'source_url',
    'State': 'state',
    'State_Abrv': 'state_code',
    'Street Address': 'street_address',
    'Years_Experience': 'years_experience',
    'Zip': 'zip_code',
    // Case variations
    'business name': 'business_name',
    'first name': 'first_name',
    'full name': 'display_name',
    'name': 'display_name',
    'last name': 'last_name',
    'phone number': 'phone_number',
    'phone': 'phone_number',
    'practice areas': 'practice_areas',
    'state': 'state_code',
    'zip': 'zip_code',
    'years experience': 'years_experience',
  };
}

function findBestHeaderMatch(csvHeader: string, headerMapping: { [key: string]: string }): string {
  const normalized = csvHeader.toLowerCase().trim();
  
  if (headerMapping[csvHeader] || headerMapping[normalized]) {
    return headerMapping[csvHeader] || headerMapping[normalized];
  }
  
  return normalized.replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');
}

function generateDisplayName(record: any): string | null {
  if (record.first_name?.trim() && record.last_name?.trim()) {
    return `${record.first_name.trim()} ${record.last_name.trim()}`;
  }
  
  if (record.business_name?.trim()) {
    return record.business_name.trim();
  }
  
  if (record.email?.trim()) {
    const emailName = record.email.trim().split('@')[0];
    if (emailName) {
      return emailName.replace(/[._]/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase());
    }
  }
  
  return null;
}

function cleanLawyerRecord(record: LawyerRecord): LawyerRecord {
  const cleaned: LawyerRecord = {};
  
  Object.keys(record).forEach(key => {
    const value = record[key as keyof LawyerRecord];
    if (typeof value === 'string') {
      const trimmed = value.trim();
      (cleaned as any)[key] = trimmed === '' ? null : trimmed;
    } else if (value !== undefined && value !== null) {
      (cleaned as any)[key] = value;
    }
  });
  
  if (!cleaned.display_name) {
    cleaned.display_name = generateDisplayName(cleaned) ?? undefined;
  }
  
  if (cleaned.years_experience && !isNaN(Number(cleaned.years_experience))) {
    cleaned.years_experience = Number(cleaned.years_experience);
  } else {
    delete cleaned.years_experience;
  }
  
  if (cleaned.phone_number) {
    const phoneResult = normalizePhoneNumber(cleaned.phone_number);
    cleaned.phone_number = phoneResult.normalized;
    
    if (phoneResult.warning) {
      console.log(`Phone validation warning: ${phoneResult.warning}`);
    }
  }
  
  return cleaned;
}

function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  
  result.push(current.trim());
  return result;
}

// Streaming CSV parser that processes records in chunks
async function* parseCSVStream(csvData: string, chunkSize: number = 1000) {
  const lines = csvData.trim().split('\n');
  const headers = parseCSVLine(lines[0]).map(h => h.trim().replace(/"/g, ''));
  const headerMapping = createHeaderMapping();
  
  console.log(`CSV Headers: ${headers.join(', ')}`);
  
  let chunk: LawyerRecord[] = [];
  
  for (let i = 1; i < lines.length; i++) {
    const values = parseCSVLine(lines[i]);
    if (values.length !== headers.length) continue;

    const csvRecord: any = {};
    headers.forEach((header, index) => {
      csvRecord[header] = values[index]?.trim().replace(/"/g, '') || null;
    });

    // Map headers to database fields
    const mappedRecord: any = {};
    for (const [csvHeader, value] of Object.entries(csvRecord)) {
      const dbField = findBestHeaderMatch(csvHeader, headerMapping);
      mappedRecord[dbField] = value;
    }

    const cleanedRecord = cleanLawyerRecord(mappedRecord as LawyerRecord);
    chunk.push(cleanedRecord);

    if (chunk.length >= chunkSize) {
      yield chunk;
      chunk = [];
    }
  }
  
  if (chunk.length > 0) {
    yield chunk;
  }
}

// Batch duplicate checking
async function batchCheckDuplicates(supabase: any, records: LawyerRecord[]) {
  const duplicateMap = new Map<number, any>();
  
  // Group records by email and phone for efficient batch checking
  const emailMap = new Map<string, number[]>();
  const phoneMap = new Map<string, number[]>();
  
  records.forEach((record, index) => {
    if (record.email) {
      const emails = emailMap.get(record.email) || [];
      emails.push(index);
      emailMap.set(record.email, emails);
    }
    if (record.phone_number) {
      const phones = phoneMap.get(record.phone_number) || [];
      phones.push(index);
      phoneMap.set(record.phone_number, phones);
    }
  });

  // Batch check emails
  if (emailMap.size > 0) {
    const { data: emailDuplicates } = await supabase
      .from('lawyers_v2')
      .select('id, email, display_name, bio, phone_number, business_website')
      .in('email', Array.from(emailMap.keys()));
    
    emailDuplicates?.forEach((dup: any) => {
      const recordIndexes = emailMap.get(dup.email) || [];
      recordIndexes.forEach(idx => {
        duplicateMap.set(idx, dup);
      });
    });
  }

  // Batch check phones (only for records not already matched by email)
  const phoneKeys = Array.from(phoneMap.keys()).filter(phone => {
    const recordIndexes = phoneMap.get(phone) || [];
    return recordIndexes.some(idx => !duplicateMap.has(idx));
  });

  if (phoneKeys.length > 0) {
    const { data: phoneDuplicates } = await supabase
      .from('lawyers_v2')
      .select('id, phone_number, display_name, bio, email, business_website')
      .in('phone_number', phoneKeys);
    
    phoneDuplicates?.forEach((dup: any) => {
      const recordIndexes = phoneMap.get(dup.phone_number) || [];
      recordIndexes.forEach(idx => {
        if (!duplicateMap.has(idx)) {
          duplicateMap.set(idx, dup);
        }
      });
    });
  }

  return duplicateMap;
}

// Batch insert lawyers
async function batchInsertLawyers(supabase: any, records: LawyerRecord[], stateCode: string) {
  const insertData = records.map(record => ({
    display_name: record.display_name,
    first_name: record.first_name,
    last_name: record.last_name,
    email: record.email,
    phone_number: record.phone_number,
    bio: record.bio,
    business_name: record.business_name,
    business_website: record.business_website,
    location_display: record.location_display,
    city: record.city,
    state_code: stateCode.toUpperCase(),
    zip_code: record.zip_code,
    years_experience: record.years_experience,
    source_url: record.source_url,
    linkedin: record.linkedin,
    facebook: record.facebook,
    twitter: record.twitter,
    avvo: record.avvo,
    justia: record.justia,
    martindale: record.martindale,
    lawyers_com: record.lawyers_com,
    legacy_row_number: 0
  }));

  const { data, error } = await supabase
    .from('lawyers_v2')
    .insert(insertData)
    .select('id');

  if (error) {
    throw error;
  }

  return data;
}

// Background processing function
async function processLargeUpload(supabase: any, stateCode: string, csvData: string, jobId: string) {
  console.log(`🚀 Starting background processing for job ${jobId}`);
  
  try {
    let totalRecords = 0;
    let processedRecords = 0;
    let successfulInserts = 0;
    let duplicateMerges = 0;
    let errors = 0;
    let currentChunk = 0;
    
    // Count total records first
    const lines = csvData.trim().split('\n');
    totalRecords = lines.length - 1; // Subtract header row
    
    const totalChunks = Math.ceil(totalRecords / 500); // 500 records per chunk

    // Update job status
    await supabase
      .from('state_upload_tracking')
      .update({
        total_records: totalRecords,
        status: 'processing',
        current_chunk: 0,
        total_chunks: totalChunks
      })
      .eq('id', jobId);

    // Process CSV in streaming chunks
    for await (const chunk of parseCSVStream(csvData, 500)) {
      currentChunk++;
      console.log(`📦 Processing chunk ${currentChunk}/${totalChunks} (${chunk.length} records)`);

      try {
        // Batch check for duplicates
        const duplicateMap = await batchCheckDuplicates(supabase, chunk);
        
        // Separate new records from duplicates
        const newRecords: LawyerRecord[] = [];
        const duplicateUpdates: Array<{ id: string; updates: any }> = [];
        
        chunk.forEach((record, index) => {
          const duplicate = duplicateMap.get(index);
          if (duplicate) {
            // Handle duplicate - prepare updates
            const updates: any = {};
            if (!duplicate.email && record.email) updates.email = record.email;
            if (!duplicate.phone_number && record.phone_number) updates.phone_number = record.phone_number;
            if (!duplicate.business_website && record.business_website) updates.business_website = record.business_website;
            if (!duplicate.bio && record.bio) updates.bio = record.bio;
            
            if (Object.keys(updates).length > 0) {
              duplicateUpdates.push({ id: duplicate.id, updates });
            }
            duplicateMerges++;
          } else {
            newRecords.push(record);
          }
        });

        // Batch insert new records
        if (newRecords.length > 0) {
          const insertedLawyers = await batchInsertLawyers(supabase, newRecords, stateCode);
          successfulInserts += insertedLawyers.length;

          // Batch process practice areas for new lawyers
          for (let i = 0; i < insertedLawyers.length; i++) {
            const lawyer = insertedLawyers[i];
            const record = newRecords[i];
            
            if (record.practice_areas) {
              await supabase.rpc('process_semicolon_practice_areas', {
                p_lawyer_id: lawyer.id,
                p_practice_areas_text: record.practice_areas
              });
            }
          }
        }

        // Batch update duplicates
        if (duplicateUpdates.length > 0) {
          await Promise.all(duplicateUpdates.map(({ id, updates }) =>
            supabase.from('lawyers_v2').update(updates).eq('id', id)
          ));
        }

        processedRecords += chunk.length;

        // Update progress
        await supabase
          .from('state_upload_tracking')
          .update({
            processed_records: processedRecords,
            successful_inserts: successfulInserts,
            duplicate_merges: duplicateMerges,
            errors: errors,
            current_chunk: currentChunk,
            updated_at: new Date().toISOString()
          })
          .eq('id', jobId);

        console.log(`✅ Chunk ${currentChunk} completed: ${successfulInserts} inserts, ${duplicateMerges} merges`);

      } catch (chunkError) {
        console.error(`❌ Error processing chunk ${currentChunk}:`, chunkError);
        errors += chunk.length;
        
        await supabase
          .from('state_upload_tracking')
          .update({
            errors: errors,
            updated_at: new Date().toISOString()
          })
          .eq('id', jobId);
      }
    }

    // Mark job as completed
    await supabase
      .from('state_upload_tracking')
      .update({
        status: 'completed',
        completed_at: new Date().toISOString(),
        processed_records: processedRecords,
        successful_inserts: successfulInserts,
        duplicate_merges: duplicateMerges,
        errors: errors
      })
      .eq('id', jobId);

    console.log(`🎉 Job ${jobId} completed: ${successfulInserts} inserts, ${duplicateMerges} merges, ${errors} errors`);

  } catch (error) {
    console.error(`💥 Job ${jobId} failed:`, error);
    
    await supabase
      .from('state_upload_tracking')
      .update({
        status: 'failed',
        error_message: error instanceof Error ? error.message : 'Unknown error',
        completed_at: new Date().toISOString()
      })
      .eq('id', jobId);
  }
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { state_code, csv_data } = await req.json();

    if (!state_code || !csv_data) {
      return new Response(
        JSON.stringify({ error: 'Missing state_code or csv_data' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`🚀 Starting enhanced bulk upload for state: ${state_code}`);

    // Create job tracking record
    const { data: jobRecord, error: jobError } = await supabase
      .from('state_upload_tracking')
      .insert({
        state_code: state_code.toUpperCase(),
        status: 'pending',
        started_at: new Date().toISOString()
      })
      .select()
      .single();

    if (jobError) {
      console.error('Error creating job record:', jobError);
      return new Response(
        JSON.stringify({ error: 'Failed to initialize upload job' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Start background processing (fire and forget)
    processLargeUpload(supabase, state_code, csv_data, jobRecord.id).catch(err => 
      console.error('Background upload error:', err)
    );

    // Return immediate response with job ID
    return new Response(
      JSON.stringify({
        success: true,
        job_id: jobRecord.id,
        message: 'Upload job started. Processing in background.',
        status: 'processing'
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );

  } catch (error) {
    console.error('Error in enhanced bulk upload:', error);
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : 'Unknown error',
        success: false
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});