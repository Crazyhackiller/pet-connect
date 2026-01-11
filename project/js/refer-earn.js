import { supabase } from './supabase-client.js';
import { checkAuth, getCurrentUser } from './auth.js';

let currentUser = null;

async function loadUserData() {
  currentUser = await getCurrentUser();

  if (!currentUser) {
    window.location.href = 'index.html';
    return;
  }

  const coinBalanceEl = document.getElementById('coinBalance');
  const referralCodeEl = document.getElementById('referralCode');

  if (coinBalanceEl) {
    coinBalanceEl.textContent = `${currentUser.coins || 0} Coins`;
  }

  if (referralCodeEl) {
    referralCodeEl.textContent = currentUser.referral_code || 'N/A';
  }
}

async function loadReferralHistory() {
  if (!currentUser) return;

  const historyContainer = document.getElementById('referralHistory');

  try {
    // First get all referrals
    const { data: referrals, error: referralsError } = await supabase
      .from('referrals')
      .select('*')
      .eq('referrer_id', currentUser.id)
      .order('created_at', { ascending: false });

    if (referralsError) {
      console.error('Error loading referrals:', referralsError);
      historyContainer.innerHTML = `
        <div class="empty-state" style="padding: 40px 20px;">
          <i class="fas fa-exclamation-circle"></i>
          <h3>Error loading referrals</h3>
          <p>Please try again later</p>
        </div>
      `;
      return;
    }

    if (!referrals || referrals.length === 0) {
      historyContainer.innerHTML = `
        <div class="empty-state" style="padding: 40px 20px;">
          <i class="fas fa-user-friends"></i>
          <h3>No referrals yet</h3>
          <p>Start sharing your code to earn coins!</p>
        </div>
      `;
      return;
    }

    // Get user names for referred users
    const referredUserIds = referrals
      .filter(r => r.referred_user_id)
      .map(r => r.referred_user_id);

    let userMap = {};
    if (referredUserIds.length > 0) {
      const { data: users } = await supabase
        .from('users')
        .select('id, name')
        .in('id', referredUserIds);

      if (users) {
        userMap = users.reduce((acc, user) => {
          acc[user.id] = user.name;
          return acc;
        }, {});
      }
    }

    const html = referrals.map(referral => {
      const userName = referral.referred_user_id 
        ? (userMap[referral.referred_user_id] || 'New User')
        : 'Pending';
      const date = new Date(referral.created_at).toLocaleDateString();
      const statusClass = referral.status === 'completed' ? 'completed' : 'pending';

      return `
        <div class="referral-item">
          <div class="referral-info">
            <div class="referral-name">${userName}</div>
            <div class="referral-date">${date}</div>
            <span class="status-badge ${statusClass}">${referral.status}</span>
          </div>
          <div class="referral-coins">+${referral.coins_earned || 50}</div>
        </div>
      `;
    }).join('');

    historyContainer.innerHTML = html;
  } catch (error) {
    console.error('Error in loadReferralHistory:', error);
    historyContainer.innerHTML = `
      <div class="empty-state" style="padding: 40px 20px;">
        <i class="fas fa-exclamation-circle"></i>
        <h3>Error loading referrals</h3>
        <p>Please refresh the page</p>
      </div>
    `;
  }
}

function setupShareButtons() {
  const referralCode = currentUser?.referral_code;
  const message = `Join PetConnect and find your perfect pet companion! Use my referral code: ${referralCode} to get started. Download now!`;
  const url = `https://petconnect.app?ref=${referralCode}`;

  document.getElementById('copyCodeBtn').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(referralCode);

      const btn = document.getElementById('copyCodeBtn');
      const originalText = btn.innerHTML;
      btn.innerHTML = '<i class="fas fa-check"></i> Copied!';
      btn.style.background = 'var(--success-color)';

      setTimeout(() => {
        btn.innerHTML = originalText;
        btn.style.background = '';
      }, 2000);
    } catch (error) {
      console.error('Copy failed:', error);
      alert('Failed to copy code');
    }
  });

  document.getElementById('shareWhatsApp').addEventListener('click', () => {
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  });

  document.getElementById('shareFacebook').addEventListener('click', () => {
    const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&quote=${encodeURIComponent(message)}`;
    window.open(facebookUrl, '_blank');
  });

  document.getElementById('shareTwitter').addEventListener('click', () => {
    const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(message)}&url=${encodeURIComponent(url)}`;
    window.open(twitterUrl, '_blank');
  });
}

document.addEventListener('DOMContentLoaded', async () => {
  const session = await checkAuth();
  if (!session) {
    window.location.href = 'index.html';
    return;
  }

  await loadUserData();
  await loadReferralHistory();
  setupShareButtons();
});