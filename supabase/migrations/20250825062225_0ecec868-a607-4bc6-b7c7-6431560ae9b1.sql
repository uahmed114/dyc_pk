-- First, find your user ID using your email
-- Copy the ID from this query result, then use it in the second query

-- Step 1: Get your user ID (copy the 'id' value from the result)
SELECT id, email FROM auth.users WHERE email = 'UAHMED90@LIVE.COM';

-- Step 2: Use the ID from above in this function call
-- Replace 'YOUR_UUID_HERE' with the actual UUID from step 1
-- SELECT assign_admin_role('YOUR_UUID_HERE');