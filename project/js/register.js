import { supabase } from './supabase-client.js';
import { showAlert, setLoading, hashPassword, checkAuth, generateReferralCode, setupAuthTabs } from './auth.js';

async function handleRegister(e) {
  e.preventDefault();

  const nameInput = document.getElementById('name');
  const emailInput = document.getElementById('email');
  const phoneInput = document.getElementById('phone');
  const passwordInput = document.getElementById('password');
  const confirmPasswordInput = document.getElementById('confirmPassword');
  const referralCodeInput = document.getElementById('referralCode');

  const activeTab = document.querySelector('.auth-tab.active');
  const isEmailRegistration = activeTab?.dataset.tab === 'email';

  const name = nameInput.value.trim();
  const email = isEmailRegistration ? emailInput.value.trim() : null;
  const phone = !isEmailRegistration ? phoneInput.value.trim() : null;
  const password = passwordInput.value;
  const confirmPassword = confirmPasswordInput.value;
  const referralCode = referralCodeInput.value.trim();

  if (!name || (!email && !phone) || !password || !confirmPassword) {
    showAlert('Please fill in all required fields', 'error');
    return;
  }

  if (password.length < 6) {
    showAlert('Password must be at least 6 characters long', 'error');
    return;
  }

  if (password !== confirmPassword) {
    showAlert('Passwords do not match', 'error');
    return;
  }

  setLoading('registerBtnText', 'registerBtnLoading', true);

  try {
    let existingUser = null;
    if (email) {
      const { data, error } = await supabase
        .from('users')
        .select('id')
        .eq('email', email)
        .maybeSingle();
      if (error) {
        console.error('Error checking existing user:', error);
      }
      existingUser = data;
    } else if (phone) {
      const { data, error } = await supabase
        .from('users')
        .select('id')
        .eq('phone', phone)
        .maybeSingle();
      if (error) {
        console.error('Error checking existing user:', error);
      }
      existingUser = data;
    }

    if (existingUser) {
      showAlert('User already exists with this email/phone', 'error');
      setLoading('registerBtnText', 'registerBtnLoading', false);
      return;
    }

    // First, create the user in Supabase Auth
    const authEmail = email || `${phone}@petconnect.local`;
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: authEmail,
      password: password,
      options: {
        data: {
          name: name
        }
      }
    });

    if (authError) {
      console.error('Auth signup error:', authError);
      showAlert(`Registration failed: ${authError.message}`, 'error');
      setLoading('registerBtnText', 'registerBtnLoading', false);
      return;
    }

    if (!authData.user) {
      showAlert('Registration failed: Could not create user account', 'error');
      setLoading('registerBtnText', 'registerBtnLoading', false);
      return;
    }

    // Now insert into users table using the auth user ID
    const passwordHash = await hashPassword(password);
    const userReferralCode = generateReferralCode();

    const { data: newUser, error: insertError } = await supabase
      .from('users')
      .insert([
        {
          id: authData.user.id, // Use the auth user ID
          name,
          email,
          phone,
          password_hash: passwordHash,
          referral_code: userReferralCode,
          coins: 0
        }
      ])
      .select()
      .single();

    if (insertError) {
      console.error('Insert error:', insertError);
      const errorMessage = insertError.message || insertError.code || 'Registration failed. Please try again.';
      
      // Check if it's an RLS policy error
      if (insertError.code === '42501' || insertError.message?.includes('permission denied') || insertError.message?.includes('policy')) {
        showAlert('Registration failed: Database permissions issue. Please contact support or run the migration to add INSERT policy.', 'error');
      } else if (insertError.code === '23505') {
        // Unique constraint violation - user might already exist
        showAlert('This email or phone is already registered. Please login instead.', 'error');
      } else {
        showAlert(`Registration failed: ${errorMessage}`, 'error');
      }
      setLoading('registerBtnText', 'registerBtnLoading', false);
      return;
    }

    if (referralCode) {
      const { data: referrer } = await supabase
        .from('users')
        .select('id')
        .eq('referral_code', referralCode.toUpperCase())
        .maybeSingle();

      if (referrer) {
        await supabase
          .from('referrals')
          .insert([
            {
              referrer_id: referrer.id,
              referred_user_id: newUser.id,
              referral_code: referralCode.toUpperCase(),
              coins_earned: 50,
              status: 'completed'
            }
          ]);

        // Fetch current coins and increment
        const { data: referrerData } = await supabase
          .from('users')
          .select('coins')
          .eq('id', referrer.id)
          .single();

        if (referrerData) {
          await supabase
            .from('users')
            .update({ coins: (referrerData.coins || 0) + 50 })
            .eq('id', referrer.id);
        }
      }
    }

    showAlert('Registration successful! Redirecting to login...', 'success');
    setTimeout(() => {
      window.location.href = 'index.html';
    }, 1500);

  } catch (error) {
    console.error('Registration error:', error);
    showAlert('An error occurred. Please try again.', 'error');
    setLoading('registerBtnText', 'registerBtnLoading', false);
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  const session = await checkAuth();
  if (session) {
    window.location.href = 'home.html';
    return;
  }

  setupAuthTabs();

  const registerForm = document.getElementById('registerForm');
  if (registerForm) {
    registerForm.addEventListener('submit', handleRegister);
  }
});