import { supabase } from './supabase-client.js';

export function showAlert(message, type = 'info') {
  const container = document.getElementById('alertContainer');
  if (!container) return;

  const alert = document.createElement('div');
  alert.className = `alert alert-${type}`;
  alert.textContent = message;

  container.innerHTML = '';
  container.appendChild(alert);

  setTimeout(() => {
    alert.remove();
  }, 5000);
}

export function setLoading(btnTextId, btnLoadingId, isLoading) {
  const btnText = document.getElementById(btnTextId);
  const btnLoading = document.getElementById(btnLoadingId);

  if (btnText && btnLoading) {
    btnText.style.display = isLoading ? 'none' : 'inline';
    btnLoading.style.display = isLoading ? 'inline' : 'none';
  }
}

export async function hashPassword(password) {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hash))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function checkAuth() {
  // Check for demo mode first
  const demoMode = localStorage.getItem('demoMode');
  if (demoMode === 'true') {
    // Return a mock session for demo mode
    return {
      user: {
        id: JSON.parse(localStorage.getItem('demoUser') || '{}').id || 'demo_user',
        email: JSON.parse(localStorage.getItem('demoUser') || '{}').email || 'demo@petconnect.local'
      }
    };
  }
  
  const { data: { session } } = await supabase.auth.getSession();
  return session;
}

export async function getCurrentUser() {
  // Check for demo mode first
  const demoMode = localStorage.getItem('demoMode');
  const demoUserStr = localStorage.getItem('demoUser');
  
  if (demoMode === 'true' && demoUserStr) {
    try {
      const demoUser = JSON.parse(demoUserStr);
      return demoUser;
    } catch (e) {
      console.error('Error parsing demo user:', e);
    }
  }

  const session = await checkAuth();
  if (!session) return null;

  try {
    // First try to get user from users table
    const { data: user, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', session.user.id)
      .maybeSingle();

    if (error) {
      console.error('Error fetching user:', error);
      
      // If RLS blocks or user doesn't exist, try to get from auth metadata
      // This happens when user was created in auth but not in users table
      const fallbackUser = {
        id: session.user.id,
        name: session.user.user_metadata?.name || session.user.email?.split('@')[0] || 'User',
        email: session.user.email,
        phone: session.user.phone || session.user.user_metadata?.phone || null,
        coins: 100, // Give demo coins
        referral_code: session.user.user_metadata?.referral_code || Math.random().toString(36).substring(2, 10).toUpperCase(),
        profile_picture: null
      };

      // If error is "not found" (PGRST116), try to create user record
      if (error.code === 'PGRST116' || error.message?.includes('No rows')) {
        try {
          const referralCode = Math.random().toString(36).substring(2, 10).toUpperCase();
          const { data: newUser, error: insertError } = await supabase
            .from('users')
            .insert([{
              id: session.user.id,
              name: fallbackUser.name,
              email: session.user.email,
              phone: session.user.phone,
              password_hash: '', // Empty for auth-only users
              referral_code: referralCode,
              coins: 100 // Start with demo coins
            }])
            .select()
            .single();

          if (newUser && !insertError) {
            return newUser;
          }
        } catch (insertError) {
          console.error('Error creating user record:', insertError);
          // Return fallback user if insert fails
        }
      }

      // Return fallback user if we can't get from database
      return fallbackUser;
    }

    return user;
  } catch (error) {
    console.error('Error in getCurrentUser:', error);
    // Return fallback user
    return {
      id: session.user.id,
      name: session.user.user_metadata?.name || session.user.email?.split('@')[0] || 'User',
      email: session.user.email,
      phone: session.user.phone || null,
      coins: 100, // Give demo coins
      referral_code: Math.random().toString(36).substring(2, 10).toUpperCase(),
      profile_picture: null
    };
  }
}

export function setupAuthTabs() {
  const tabs = document.querySelectorAll('.auth-tab');
  const emailTab = document.getElementById('emailTab');
  const phoneTab = document.getElementById('phoneTab');
  const emailInput = document.getElementById('email');
  const phoneInput = document.getElementById('phone');

  if (!tabs.length || !emailTab || !phoneTab) return;

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      const tabType = tab.dataset.tab;
      if (tabType === 'email') {
        emailTab.style.display = 'block';
        phoneTab.style.display = 'none';
        if (emailInput) emailInput.required = true;
        if (phoneInput) phoneInput.required = false;
      } else {
        emailTab.style.display = 'none';
        phoneTab.style.display = 'block';
        if (emailInput) emailInput.required = false;
        if (phoneInput) phoneInput.required = true;
      }
    });
  });
}

export function generateReferralCode() {
  return Math.random().toString(36).substring(2, 10).toUpperCase();
}

document.addEventListener('DOMContentLoaded', () => {
  setupAuthTabs();
});