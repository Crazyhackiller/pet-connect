import { supabase } from './supabase-client.js';
import { showAlert, setLoading, hashPassword, checkAuth } from './auth.js';

async function handleLogin(e) {
  e.preventDefault();

  const emailInput = document.getElementById('email');
  const phoneInput = document.getElementById('phone');
  const passwordInput = document.getElementById('password');
  const rememberCheckbox = document.getElementById('remember');

  const activeTab = document.querySelector('.auth-tab.active');
  const isEmailLogin = activeTab.dataset.tab === 'email';

  const identifier = isEmailLogin ? emailInput.value.trim() : phoneInput.value.trim();
  const password = passwordInput.value || 'demo123'; // Default password for demo

  // Minimum validation - just check if identifier is filled
  if (!identifier) {
    showAlert('Please enter email or phone', 'error');
    return;
  }

  setLoading('loginBtnText', 'loginBtnLoading', true);

  try {
    // DEMO MODE: Accept any email/phone and password - create user automatically
    const authEmail = isEmailLogin ? identifier : `${identifier.replace(/\D/g, '')}@petconnect.demo`;
    const demoPassword = password || 'demo123';
    const userName = isEmailLogin 
      ? identifier.split('@')[0].charAt(0).toUpperCase() + identifier.split('@')[0].slice(1)
      : `User${identifier.slice(-4)}`;

    // Try Supabase Auth first (if it works, great!)
    let session = null;
    let userId = null;
    
    try {
      // Try to sign in first (in case user already exists in auth)
      let { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
        email: authEmail,
        password: demoPassword
      });

      // If sign in fails, try to create new user
      if (signInError || !signInData?.session) {
        console.log('Sign in failed, creating demo user:', signInError?.message);
        
        const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
          email: authEmail,
          password: demoPassword,
          options: {
            data: { name: userName }
          }
        });

        if (signUpData?.session) {
          session = signUpData.session;
        } else if (signUpData?.user) {
          // User created but needs email confirmation - try to sign in anyway
          await new Promise(resolve => setTimeout(resolve, 500));
          const { data: retrySignIn } = await supabase.auth.signInWithPassword({
            email: authEmail,
            password: demoPassword
          });
          if (retrySignIn?.session) {
            session = retrySignIn.session;
          }
        }
      } else {
        session = signInData.session;
      }

      // Get current session if we have one
      if (session) {
        userId = session.user.id;
      } else {
        const { data: { session: currentSession } } = await supabase.auth.getSession();
        if (currentSession) {
          session = currentSession;
          userId = currentSession.user.id;
        }
      }
    } catch (authError) {
      console.log('Supabase Auth not available, using demo mode:', authError);
    }

    // If we have a Supabase session, try to use database
    if (session && userId) {
      try {
        // Check if user exists in users table
        const { data: existingUser } = await supabase
          .from('users')
          .select('*')
          .eq('id', userId)
          .maybeSingle();

        if (existingUser) {
          if (rememberCheckbox && rememberCheckbox.checked) {
            localStorage.setItem('rememberMe', 'true');
            localStorage.setItem('userId', existingUser.id);
          }

          showAlert('Login successful! Redirecting...', 'success');
          setTimeout(() => {
            window.location.href = 'home.html';
          }, 1000);
          setLoading('loginBtnText', 'loginBtnLoading', false);
          return;
        }

        // Try to create user record (ignore errors in demo mode)
        const referralCode = Math.random().toString(36).substring(2, 10).toUpperCase();
        await supabase
          .from('users')
          .insert([{
            id: userId,
            name: userName,
            email: isEmailLogin ? identifier : session.user.email,
            phone: !isEmailLogin ? identifier : null,
            password_hash: '',
            referral_code: referralCode,
            coins: 100
          }])
          .select()
          .single();

        if (rememberCheckbox && rememberCheckbox.checked) {
          localStorage.setItem('rememberMe', 'true');
          localStorage.setItem('userId', userId);
        }

        showAlert('Login successful! Redirecting...', 'success');
        setTimeout(() => {
          window.location.href = 'home.html';
        }, 1000);
        setLoading('loginBtnText', 'loginBtnLoading', false);
        return;
      } catch (dbError) {
        console.log('Database not available, using localStorage demo mode:', dbError);
      }
    }

    // Fallback: Use localStorage demo mode (works offline)
    const demoUserId = `demo_${Date.now()}`;
    const demoUser = {
      id: demoUserId,
      name: userName,
      email: isEmailLogin ? identifier : null,
      phone: !isEmailLogin ? identifier : null,
      coins: 100,
      referral_code: Math.random().toString(36).substring(2, 10).toUpperCase()
    };
    
    localStorage.setItem('demoUser', JSON.stringify(demoUser));
    localStorage.setItem('demoMode', 'true');
    
    if (rememberCheckbox && rememberCheckbox.checked) {
      localStorage.setItem('rememberMe', 'true');
      localStorage.setItem('userId', demoUserId);
    }

    showAlert('Demo login successful! Redirecting...', 'success');
    setTimeout(() => {
      window.location.href = 'home.html';
    }, 1000);

  } catch (error) {
    console.error('Login error:', error);
    // Even on error, use demo mode
    const demoUserId = `demo_${Date.now()}`;
    const userName = isEmailLogin 
      ? identifier.split('@')[0] || 'Demo User'
      : `User${identifier.slice(-4)}`;
    
    const demoUser = {
      id: demoUserId,
      name: userName,
      email: isEmailLogin ? identifier : null,
      phone: !isEmailLogin ? identifier : null,
      coins: 100,
      referral_code: Math.random().toString(36).substring(2, 10).toUpperCase()
    };
    
    localStorage.setItem('demoUser', JSON.stringify(demoUser));
    localStorage.setItem('demoMode', 'true');
    
    showAlert('Demo mode: Login successful! Redirecting...', 'success');
    setTimeout(() => {
      window.location.href = 'home.html';
    }, 1000);
  } finally {
    setLoading('loginBtnText', 'loginBtnLoading', false);
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  const session = await checkAuth();
  if (session) {
    window.location.href = 'home.html';
    return;
  }

  // Check for demo mode
  const demoUser = localStorage.getItem('demoUser');
  if (demoUser) {
    window.location.href = 'home.html';
    return;
  }

  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', handleLogin);
  }
});
