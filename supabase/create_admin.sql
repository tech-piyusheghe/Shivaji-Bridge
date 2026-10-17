-- =========================================================================
-- श्री छत्रपती शिवाजी ब्रिगेड समाजसेवी संघटना, नागपूर
-- पहिला प्रशासक (Default Admin) तयार करण्याची SQL स्क्रिप्ट
-- =========================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

DO $$
DECLARE
  v_user_id UUID;
BEGIN
  -- 1. Check if user already exists in auth.users
  SELECT id INTO v_user_id FROM auth.users WHERE email = 'admin@shivajibrigade.org';
  
  -- 2. If not found, create user with password 'Shivaji@1674'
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
      raw_app_meta_data,
      raw_user_meta_data,
      created_at,
      updated_at
    ) VALUES (
      '00000000-0000-0000-0000-000000000000',
      v_user_id,
      'authenticated',
      'authenticated',
      'admin@shivajibrigade.org',
      crypt('Shivaji@1674', gen_salt('bf')),
      NOW(),
      '{"provider":"email","providers":["email"]}',
      '{"full_name":"मुख्य प्रशासक"}',
      NOW(),
      NOW()
    );
  ELSE
    -- If user already exists, update password to 'Shivaji@1674' and ensure confirmed
    UPDATE auth.users
    SET encrypted_password = crypt('Shivaji@1674', gen_salt('bf')),
        email_confirmed_at = COALESCE(email_confirmed_at, NOW())
    WHERE id = v_user_id;
  END IF;

  -- 3. Ensure role in public.admin_users table is 'super_admin'
  INSERT INTO public.admin_users (id, email, role)
  VALUES (v_user_id, 'admin@shivajibrigade.org', 'super_admin')
  ON CONFLICT (id) DO UPDATE SET role = 'super_admin';

  -- 4. Also promote any existing user in auth.users to super_admin
  INSERT INTO public.admin_users (id, email, role)
  SELECT id, email, 'super_admin'
  FROM auth.users
  ON CONFLICT (id) DO UPDATE SET role = 'super_admin';

  RAISE NOTICE 'All admin users successfully synced and granted super_admin privileges!';
END;
$$;
