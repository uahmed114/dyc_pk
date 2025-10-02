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
  // Social media fields
  linkedin?: string;
  facebook?: string;
  twitter?: string;
  avvo?: string;
  justia?: string;
  martindale?: string;
  lawyers_com?: string;
}

// Header mapping function to convert CSV headers to database field names
function createHeaderMapping(): { [key: string]: string } {
  return {
    // Exact matches first
    'Business Name': 'business_name',
    'Business_Site': 'business_website', 
    'City': 'city',
    'Detail_Url': 'detail_url',
    'First Name': 'first_name',
    'Full Name': 'display_name',
    'Justia_Profile_Picture': 'justia_profile_picture',
    'Last Name': 'last_name',
    'Lead_Source': 'lead_source',
    'Occupation': 'occupation',
    'Oyez_Profile_Picture': 'oyez_profile_picture',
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
    '_source_file': 'source_file',
    // Case variations and alternatives
    'business name': 'business_name',
    'business_name': 'business_name',
    'first name': 'first_name',
    'first_name': 'first_name',
    'full name': 'display_name',
    'full_name': 'display_name',
    'name': 'display_name',
    'lawyer name': 'display_name',
    'last name': 'last_name',
    'last_name': 'last_name',
    'phone number': 'phone_number',
    'phone_number': 'phone_number',
    'phone': 'phone_number',
    'practice areas': 'practice_areas',
    'practice_areas': 'practice_areas',
    'areas of practice': 'practice_areas',
    'state': 'state_code',
    'state_code': 'state_code',
    'zip': 'zip_code',
    'zip_code': 'zip_code',
    'zipcode': 'zip_code',
    'years experience': 'years_experience',
    'years_experience': 'years_experience',
    'experience': 'years_experience'
  };
}

// Enhanced header mapping with fuzzy matching
function findBestHeaderMatch(csvHeader: string, headerMapping: { [key: string]: string }): string {
  const normalized = csvHeader.toLowerCase().trim();
  
  // Direct match
  if (headerMapping[csvHeader] || headerMapping[normalized]) {
    return headerMapping[csvHeader] || headerMapping[normalized];
  }
  
  // Fallback: convert to snake_case
  return normalized.replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');
}

// Helper function to map CSV record to LawyerRecord
function mapCsvRecord(csvRecord: { [key: string]: string }, headerMapping: { [key: string]: string }): LawyerRecord {
  const mappedRecord: any = {};
  const unmappedHeaders: string[] = [];
  
  // Apply enhanced header mapping
  for (const [csvHeader, value] of Object.entries(csvRecord)) {
    const dbField = findBestHeaderMatch(csvHeader, headerMapping);
    if (headerMapping[csvHeader] || headerMapping[csvHeader.toLowerCase()]) {
      mappedRecord[dbField] = value;
    } else {
      // Use snake_case fallback and track unmapped headers
      mappedRecord[dbField] = value;
      unmappedHeaders.push(csvHeader);
    }
  }
  
  // Log unmapped headers for debugging
  if (unmappedHeaders.length > 0) {
    console.log(`Unmapped headers found: ${unmappedHeaders.join(', ')}`);
  }
  
  // Generate display_name if not provided
  if (!mappedRecord.display_name && mappedRecord.display_name !== '') {
    mappedRecord.display_name = generateDisplayName(mappedRecord);
  }
  
  return mappedRecord as LawyerRecord;
}

// Helper function to generate display name from available data
function generateDisplayName(record: any): string | null {
  // Try first_name + last_name
  if (record.first_name?.trim() && record.last_name?.trim()) {
    return `${record.first_name.trim()} ${record.last_name.trim()}`;
  }
  
  // Try business_name
  if (record.business_name?.trim()) {
    return record.business_name.trim();
  }
  
  // Try email (remove domain)
  if (record.email?.trim()) {
    const emailName = record.email.trim().split('@')[0];
    if (emailName) {
      return emailName.replace(/[._]/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase());
    }
  }
  
  // Return null if no suitable name can be generated
  return null;
}

// Helper function to clean and validate record data
function cleanLawyerRecord(record: LawyerRecord): LawyerRecord {
  const cleaned: LawyerRecord = {};
  
  // Clean string fields (trim and convert empty strings to null)
  Object.keys(record).forEach(key => {
    const value = record[key as keyof LawyerRecord];
    if (typeof value === 'string') {
      const trimmed = value.trim();
      (cleaned as any)[key] = trimmed === '' ? null : trimmed;
    } else if (value !== undefined && value !== null) {
      (cleaned as any)[key] = value;
    }
  });
  
  // Ensure display_name is set
  if (!cleaned.display_name) {
    cleaned.display_name = generateDisplayName(cleaned) ?? undefined;
  }
  
  // Convert years_experience to number if it's a valid number
  if (cleaned.years_experience && !isNaN(Number(cleaned.years_experience))) {
    cleaned.years_experience = Number(cleaned.years_experience);
  } else {
    delete cleaned.years_experience;
  }
  
  // Normalize phone number if present
  if (cleaned.phone_number) {
    const phoneResult = normalizePhoneNumber(cleaned.phone_number);
    cleaned.phone_number = phoneResult.normalized;
    
    // Log phone number warnings
    if (phoneResult.warning) {
      console.log(`Phone validation warning for ${cleaned.display_name || 'unknown'}: ${phoneResult.warning} (original: "${cleaned.phone_number}")`);
    }
  }
  
  return cleaned;
}

interface UploadProgress {
  state_code: string;
  total_records: number;
  processed_records: number;
  successful_inserts: number;
  duplicate_merges: number;
  errors: number;
  practice_areas_mapped: number;
  practice_areas_created: number;
}

interface ErrorDetail {
  record_index: number;
  error_type: 'validation' | 'duplicate_check' | 'database' | 'practice_area';
  error_message: string;
  field_errors?: { [field: string]: string };
  sample_record?: Partial<LawyerRecord>;
}

interface ValidationSummary {
  total_records: number;
  valid_records: number;
  missing_required_fields: number;
  invalid_emails: number;
  invalid_phone_numbers: number;
  duplicate_headers: number;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { state_code, csv_data, batch_size = 1000 } = await req.json();

    if (!state_code || !csv_data) {
      return new Response(
        JSON.stringify({ error: 'Missing state_code or csv_data' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`Starting bulk upload for state: ${state_code}`);

    // Initialize error tracking
    const errorDetails: ErrorDetail[] = [];
    
    // Validate CSV structure first
    const validation = validateCSVStructure(csv_data);
    console.log('CSV validation:', validation);

    // Parse CSV data with header mapping
    const lines = csv_data.trim().split('\n');
    const headers = lines[0].split(',').map((h: string) => h.trim().replace(/"/g, ''));
    const headerMapping = createHeaderMapping();
    const records: LawyerRecord[] = [];

    console.log('CSV Headers found:', headers);
    console.log('Header mapping applied:', headerMapping);

    for (let i = 1; i < lines.length; i++) {
      const values = parseCSVLine(lines[i]);
      if (values.length !== headers.length) continue;

      const csvRecord: any = {};
      headers.forEach((header: string, index: number) => {
        csvRecord[header] = values[index]?.trim().replace(/"/g, '') || null;
      });

      // Apply header mapping to convert CSV record to LawyerRecord
      const mappedRecord = mapCsvRecord(csvRecord, headerMapping);
      
      // Ensure state_code is set
      mappedRecord.state_code = state_code.toUpperCase();
      
      // Clean and validate the record
      const cleanedRecord = cleanLawyerRecord(mappedRecord);
      records.push(cleanedRecord);
    }

    console.log(`Parsed ${records.length} lawyer records for ${state_code}`);

    // Initialize upload tracking
    const { data: uploadTrack, error: trackError } = await supabase
      .from('state_upload_tracking')
      .insert({
        state_code: state_code.toUpperCase(),
        total_records: records.length,
        status: 'processing'
      })
      .select()
      .single();

    if (trackError) {
      console.error('Error creating upload tracking:', trackError);
      return new Response(
        JSON.stringify({ error: 'Failed to initialize upload tracking' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const progress: UploadProgress = {
      state_code: state_code.toUpperCase(),
      total_records: records.length,
      processed_records: 0,
      successful_inserts: 0,
      duplicate_merges: 0,
      errors: 0,
      practice_areas_mapped: 0,
      practice_areas_created: 0
    };

    // Process records in batches
    for (let i = 0; i < records.length; i += batch_size) {
      const batch = records.slice(i, i + batch_size);
      console.log(`Processing batch ${Math.floor(i / batch_size) + 1}/${Math.ceil(records.length / batch_size)}`);

      for (const record of batch) {
        try {
          // Validate record has identifiable information
          const validationErrors = validateRecord(record, i + (Math.floor(i / batch_size) * batch_size));
          if (validationErrors.length > 0) {
            errorDetails.push({
              record_index: i + (Math.floor(i / batch_size) * batch_size),
              error_type: 'validation',
              error_message: `Record validation failed: ${validationErrors.join(', ')}`,
              field_errors: validationErrors.reduce((acc, err) => {
                const [field, ...messageParts] = err.split(': ');
                acc[field] = messageParts.join(': ');
                return acc;
              }, {} as { [field: string]: string }),
              sample_record: {
                display_name: record.display_name,
                first_name: record.first_name,
                last_name: record.last_name,
                email: record.email,
                business_name: record.business_name
              }
            });
            console.log(`Skipping record ${i + (Math.floor(i / batch_size) * batch_size)}: ${validationErrors.join(', ')}`);
            progress.errors++;
            continue;
          }

          // Check for duplicates
          const { data: duplicates, error: duplicateError } = await supabase.rpc('find_potential_duplicates', {
            p_email: record.email,
            p_phone: record.phone_number,
            p_first_name: record.first_name,
            p_last_name: record.last_name,
            p_business_name: record.business_name,
            p_city: record.city,
            p_state_code: record.state_code
          });

          if (duplicateError) {
            console.error(`Error checking duplicates for ${record.display_name}:`, duplicateError);
            errorDetails.push({
              record_index: i + (Math.floor(i / batch_size) * batch_size),
              error_type: 'duplicate_check',
              error_message: `Duplicate check failed: ${duplicateError.message}`,
              sample_record: {
                display_name: record.display_name,
                email: record.email,
                phone_number: record.phone_number
              }
            });
          }

          let lawyerId: string;

          if (duplicates && duplicates.length > 0) {
            // Handle duplicate - merge practice areas with existing lawyer
            lawyerId = duplicates[0].id;
            console.log(`Found duplicate lawyer: ${record.display_name} -> ${lawyerId}`);
            
            // Update existing lawyer with any missing information
            const updateData: any = {};
            if (!duplicates[0].email && record.email) updateData.email = record.email;
            if (!duplicates[0].phone_number && record.phone_number) updateData.phone_number = record.phone_number;
            if (!duplicates[0].business_website && record.business_website) updateData.business_website = record.business_website;
            if (!duplicates[0].bio && record.bio) updateData.bio = record.bio;

            if (Object.keys(updateData).length > 0) {
              await supabase
                .from('lawyers_v2')
                .update(updateData)
                .eq('id', lawyerId);
            }

            progress.duplicate_merges++;
          } else {
            // Insert new lawyer
            const { data: newLawyer, error: insertError } = await supabase
              .from('lawyers_v2')
              .insert({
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
                state_code: record.state_code,
                zip_code: record.zip_code,
                years_experience: record.years_experience,
                source_url: record.source_url,
                legacy_row_number: 0 // Will be updated later
              })
              .select()
              .single();

            if (insertError) {
              console.error(`Error inserting lawyer ${record.display_name}:`, insertError);
              errorDetails.push({
                record_index: i + (Math.floor(i / batch_size) * batch_size),
                error_type: 'database',
                error_message: `Database insert failed: ${insertError.message}`,
                sample_record: {
                  display_name: record.display_name,
                  email: record.email,
                  phone_number: record.phone_number,
                  city: record.city,
                  state_code: record.state_code
                }
              });
              progress.errors++;
              continue;
            }

            lawyerId = newLawyer.id;
            progress.successful_inserts++;
          }

          // Process practice areas
          if (record.practice_areas) {
            const { data: practiceAreaResults } = await supabase.rpc('process_semicolon_practice_areas', {
              p_lawyer_id: lawyerId,
              p_practice_areas_text: record.practice_areas
            });

            if (practiceAreaResults) {
              progress.practice_areas_mapped += practiceAreaResults.mapped_count || 0;
              progress.practice_areas_created += practiceAreaResults.created_count || 0;
            }
          }

          progress.processed_records++;

          // Update progress every 100 records
          if (progress.processed_records % 100 === 0) {
            await supabase
              .from('state_upload_tracking')
              .update({
                processed_records: progress.processed_records,
                successful_inserts: progress.successful_inserts,
                duplicate_merges: progress.duplicate_merges,
                errors: progress.errors,
                practice_areas_mapped: progress.practice_areas_mapped,
                practice_areas_created: progress.practice_areas_created,
                updated_at: new Date().toISOString()
              })
              .eq('id', uploadTrack.id);

            console.log(`Progress update: ${progress.processed_records}/${progress.total_records}`);
          }

        } catch (error) {
          console.error(`Error processing lawyer ${record.display_name}:`, error);
          errorDetails.push({
            record_index: i + (Math.floor(i / batch_size) * batch_size),
            error_type: 'database',
            error_message: `Unexpected error: ${error instanceof Error ? error.message : 'Unknown error'}`,
            sample_record: {
              display_name: record.display_name,
              email: record.email,
              phone_number: record.phone_number
            }
          });
          progress.errors++;
        }
      }
    }

    // Prepare error summary for storage
    const errorSummary = {
      total_errors: errorDetails.length,
      validation_errors: errorDetails.filter(e => e.error_type === 'validation').length,
      database_errors: errorDetails.filter(e => e.error_type === 'database').length,
      duplicate_check_errors: errorDetails.filter(e => e.error_type === 'duplicate_check').length,
      practice_area_errors: errorDetails.filter(e => e.error_type === 'practice_area').length,
      sample_errors: errorDetails.slice(0, 10), // Store first 10 errors as samples
      validation_summary: validation
    };

    // Final update
    await supabase
      .from('state_upload_tracking')
      .update({
        processed_records: progress.processed_records,
        successful_inserts: progress.successful_inserts,
        duplicate_merges: progress.duplicate_merges,
        errors: progress.errors,
        practice_areas_mapped: progress.practice_areas_mapped,
        practice_areas_created: progress.practice_areas_created,
        error_details: errorSummary,
        status: 'completed',
        completed_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .eq('id', uploadTrack.id);

    console.log(`Upload completed for ${state_code}:`, progress);

    return new Response(
      JSON.stringify({
        success: true,
        upload_id: uploadTrack.id,
        progress,
        error_summary: errorSummary,
        total_errors: errorDetails.length
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in bulk upload:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'An unknown error occurred' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  
  result.push(current);
  return result;
}

function validateCSVStructure(csvData: string): ValidationSummary {
  const lines = csvData.trim().split('\n');
  if (lines.length < 2) {
    return {
      total_records: 0,
      valid_records: 0,
      missing_required_fields: lines.length,
      invalid_emails: 0,
      invalid_phone_numbers: 0,
      duplicate_headers: 0
    };
  }

  const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
  const duplicateHeaders = headers.length - new Set(headers).size;
  
  let validRecords = 0;
  let missingRequired = 0;
  let invalidEmails = 0;
  let invalidPhones = 0;

  for (let i = 1; i < lines.length; i++) {
    const values = parseCSVLine(lines[i]);
    if (values.length !== headers.length) {
      missingRequired++;
      continue;
    }

    const record: any = {};
    headers.forEach((header, index) => {
      record[header] = values[index]?.trim().replace(/"/g, '') || null;
    });

    // Check for basic validation
    if (!record.display_name && !record.first_name && !record.last_name && !record.email && !record.business_name) {
      missingRequired++;
      continue;
    }

    if (record.email && !isValidEmail(record.email)) {
      invalidEmails++;
    }

    if (record.phone_number && !isValidPhone(record.phone_number)) {
      invalidPhones++;
    }

    validRecords++;
  }

  return {
    total_records: lines.length - 1,
    valid_records: validRecords,
    missing_required_fields: missingRequired,
    invalid_emails: invalidEmails,
    invalid_phone_numbers: invalidPhones,
    duplicate_headers: duplicateHeaders
  };
}

function validateRecord(record: LawyerRecord, index: number): string[] {
  const errors: string[] = [];

  // Check for any identifiable information
  if (!record.display_name && !record.first_name && !record.last_name && !record.email && !record.business_name) {
    errors.push('missing_identity: No identifiable information (name, email, or business name)');
  }

  // Validate email format if provided
  if (record.email && !isValidEmail(record.email)) {
    errors.push(`email: Invalid email format '${record.email}'`);
  }

  // Validate phone format if provided
  if (record.phone_number && !isValidPhone(record.phone_number)) {
    errors.push(`phone_number: Invalid phone format '${record.phone_number}'`);
  }

  // Check required state code
  if (!record.state_code || record.state_code.length !== 2) {
    errors.push(`state_code: Invalid or missing state code '${record.state_code}'`);
  }

  return errors;
}

function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// Enhanced phone number normalization
function normalizePhoneNumber(phone: string): { normalized: string; extension?: string; isValid: boolean; warning?: string } {
  if (!phone || phone.trim() === '') {
    return { normalized: '', isValid: true };
  }

  const original = phone.trim();
  
  // Extract extension first
  const extMatch = original.match(/\b(?:ext\.?|extension|x)\s*(\d+)\b/i);
  const extension = extMatch ? extMatch[1] : undefined;
  let mainNumber = extension ? original.replace(/\b(?:ext\.?|extension|x)\s*\d+\b/i, '').trim() : original;
  
  // Remove all non-digit characters
  const digits = mainNumber.replace(/[^\d]/g, '');
  
  // Handle different digit lengths
  if (digits.length === 10) {
    // Perfect 10-digit number
    return { 
      normalized: `(${digits.slice(0,3)}) ${digits.slice(3,6)}-${digits.slice(6)}`, 
      extension, 
      isValid: true 
    };
  } else if (digits.length === 11 && digits.startsWith('1')) {
    // 11-digit with country code
    const tenDigit = digits.slice(1);
    return { 
      normalized: `(${tenDigit.slice(0,3)}) ${tenDigit.slice(3,6)}-${tenDigit.slice(6)}`, 
      extension, 
      isValid: true 
    };
  } else if (digits.length === 9) {
    // Missing one digit - likely incomplete
    return { 
      normalized: original, 
      extension, 
      isValid: true, // Allow processing but with warning
      warning: 'Incomplete phone number (9 digits)' 
    };
  } else if (digits.length === 7) {
    // Just local number
    return { 
      normalized: original, 
      extension, 
      isValid: true, // Allow processing but with warning
      warning: 'Missing area code' 
    };
  } else {
    // Other length - keep original but flag as potentially invalid
    return { 
      normalized: original, 
      extension, 
      isValid: digits.length >= 6, // Allow if at least 6 digits
      warning: `Unusual phone format (${digits.length} digits)` 
    };
  }
}

function isValidPhone(phone: string): boolean {
  if (!phone || phone.trim() === '') return true;
  const result = normalizePhoneNumber(phone);
  return result.isValid;
}