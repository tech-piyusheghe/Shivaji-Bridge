-- =========================================================================
-- श्री छत्रपती शिवाजी ब्रिगेड समाजसेवी संघटना, नागपूर
-- Supabase GoTrue Auth Fix & Admin Creation Script
-- Fixes "Database error querying schema" caused by NULL tokens in auth.users
-- =========================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Drop trigger on auth.users if it exists (prevents transaction failure)
DROP TRIGGER IF EXISTS on_auth_user_created_admin ON auth.users;

-- 2. Fix any existing rows in auth.users that have NULL token strings (GoTrue requires empty string '')
UPDATE auth.users
SET 
  confirmation_token = COALESCE(confirmation_token, ''),
  recovery_token = COALESCE(recovery_token, ''),
  email_change_token_new = COALESCE(email_change_token_new, ''),
  email_change = COALESCE(email_change, ''),
  email_change_token_current = COALESCE(email_change_token_current, ''),
  reauthentication_token = COALESCE(reauthentication_token, ''),
  aud = 'authenticated',
  role = 'authenticated'
WHERE confirmation_token IS NULL 
   OR recovery_token IS NULL 
   OR email_change IS NULL;

-- 3. Create or Update admin@shivajibrigade.org user with all non-null tokens
DO $$
DECLARE
  v_user_id UUID;
BEGIN
  SELECT id INTO v_user_id FROM auth.users WHERE email = 'admin@shivajibrigade.org';
  
  IF v_user_id IS NULL THEN
    v_user_id := gen_random_uuid();
    INSERT INTO auth.users (
      instance_id,
      id,
      aud,
      role,
      email,
      encrypted_password,
      email_confirmed_at,
      recovery_sent_at,
      last_sign_in_at,
      raw_app_meta_data,
      raw_user_meta_data,
      created_at,
      updated_at,
      confirmation_token,
      email_change,
      email_change_token_new,
      email_change_token_current,
      recovery_token,
      reauthentication_token
    ) VALUES (
      '00000000-0000-0000-0000-000000000000',
      v_user_id,
      'authenticated',
      'authenticated',
      'admin@shivajibrigade.org',
      crypt('Shivaji@1674', gen_salt('bf')),
      NOW(),
      NOW(),
      NOW(),
      '{"provider":"email","providers":["email"]}',
      '{"full_name":"मुख्य प्रशासक"}',
      NOW(),
      NOW(),
      '',
      '',
      '',
      '',
      '',
      ''
    );
  ELSE
    UPDATE auth.users
    SET 
      encrypted_password = crypt('Shivaji@1674', gen_salt('bf')),
      email_confirmed_at = COALESCE(email_confirmed_at, NOW()),
      confirmation_token = '',
      recovery_token = '',
      email_change_token_new = '',
      email_change = '',
      email_change_token_current = '',
      reauthentication_token = '',
      aud = 'authenticated',
      role = 'authenticated'
    WHERE id = v_user_id;
  END IF;

  -- 4. Promote all auth.users into public.admin_users
  INSERT INTO public.admin_users (id, email, role)
  SELECT id, email, 'super_admin'
  FROM auth.users
  ON CONFLICT (id) DO UPDATE SET role = 'super_admin';

  RAISE NOTICE 'SUCCESS: admin@shivajibrigade.org tokens fixed and registered as super_admin!';
END;
$$;
