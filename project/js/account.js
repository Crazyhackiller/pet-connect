import { supabase } from './supabase-client.js';
import { checkAuth, getCurrentUser } from './auth.js';

let currentUser = null;

async function loadUserProfile() {
  try {
    currentUser = await getCurrentUser();

    if (!currentUser) {
      const session = await checkAuth();
      if (!session) {
        window.location.href = 'index.html';
        return;
      }
      // If we have a session but no user, show error
      document.getElementById('profileName').textContent = 'User not found';
      document.getElementById('profileContact').innerHTML = '<p style="color: var(--error-color);">Please contact support</p>';
      return;
    }
  } catch (error) {
    console.error('Error loading user profile:', error);
    document.getElementById('profileName').textContent = 'User Profile';
    document.getElementById('profileContact').innerHTML = '<p style="color: var(--error-color);">Please refresh the page</p>';
    return;
  }

  const initial = currentUser.name?.charAt(0).toUpperCase() || 'U';
  const avatarElement = document.getElementById('profileAvatar');
  const nameElement = document.getElementById('profileName');
  const contactElement = document.getElementById('profileContact');

  if (avatarElement) {
    avatarElement.textContent = initial;
    // Set profile picture if available
    if (currentUser.profile_picture) {
      avatarElement.style.backgroundImage = `url(${currentUser.profile_picture})`;
      avatarElement.style.backgroundSize = 'cover';
      avatarElement.style.backgroundPosition = 'center';
      avatarElement.textContent = '';
    }
  }

  if (nameElement) {
    nameElement.textContent = currentUser.name || 'User';
  }

  // Update email and phone separately
  const emailText = document.getElementById('emailText');
  const phoneText = document.getElementById('phoneText');
  const profileEmail = document.getElementById('profileEmail');
  const profilePhone = document.getElementById('profilePhone');

  if (emailText) {
    emailText.textContent = currentUser.email || 'Not provided';
  }
  if (phoneText) {
    phoneText.textContent = currentUser.phone || 'Not provided';
  }

  // Hide sections if not available
  if (profileEmail) {
    profileEmail.style.display = currentUser.email ? 'flex' : 'none';
  }
  if (profilePhone) {
    profilePhone.style.display = currentUser.phone ? 'flex' : 'none';
  }

  // Legacy support for old contactElement
  if (contactElement) {
    const contactInfo = [];
    if (currentUser.email) contactInfo.push(currentUser.email);
    if (currentUser.phone) contactInfo.push(currentUser.phone);
    contactElement.textContent = contactInfo.length > 0 
      ? contactInfo.join(' • ') 
      : 'No contact info';
  }
}

async function loadStats() {
  if (!currentUser) return;

  try {
    const [ordersResult, wishlistResult, listingsResult] = await Promise.allSettled([
      supabase.from('orders').select('id').eq('user_id', currentUser.id),
      supabase.from('wishlist').select('id').eq('user_id', currentUser.id),
      supabase.from('pets').select('id').eq('seller_id', currentUser.id)
    ]);

    const orders = ordersResult.status === 'fulfilled' ? ordersResult.value.data : null;
    const wishlist = wishlistResult.status === 'fulfilled' ? wishlistResult.value.data : null;
    const listings = listingsResult.status === 'fulfilled' ? listingsResult.value.data : null;

    const ordersEl = document.getElementById('totalOrders');
    const wishlistEl = document.getElementById('totalWishlist');
    const listingsEl = document.getElementById('totalListings');

    if (ordersEl) ordersEl.textContent = orders?.length || 0;
    if (wishlistEl) wishlistEl.textContent = wishlist?.length || 0;
    if (listingsEl) listingsEl.textContent = listings?.length || 0;
  } catch (error) {
    console.error('Error loading stats:', error);
  }
}

async function loadOrders() {
  if (!currentUser) return;

  const ordersContainer = document.getElementById('ordersContainer');
  if (!ordersContainer) return;

  try {
    const demoMode = localStorage.getItem('demoMode') === 'true';
    let orders = [];

    if (demoMode) {
      // Load orders from localStorage in demo mode
      const demoOrders = JSON.parse(localStorage.getItem('demoOrders') || '[]');
      orders = demoOrders
        .filter(order => order.user_id === currentUser.id)
        .sort((a, b) => {
          const dateA = new Date(a.created_at || a.id || 0);
          const dateB = new Date(b.created_at || b.id || 0);
          return dateB - dateA; // Sort by newest first
        });
    } else {
      // Try to load from Supabase
      try {
        const { data, error } = await supabase
          .from('orders')
          .select('*')
          .eq('user_id', currentUser.id)
          .order('created_at', { ascending: false });

        if (error) throw error;
        orders = data || [];
      } catch (error) {
        console.error('Error loading orders from Supabase:', error);
        // Fallback to localStorage
        const demoOrders = JSON.parse(localStorage.getItem('demoOrders') || '[]');
        orders = demoOrders
          .filter(order => order.user_id === currentUser.id)
          .sort((a, b) => {
            const dateA = new Date(a.created_at || a.id || 0);
            const dateB = new Date(b.created_at || b.id || 0);
            return dateB - dateA;
          });
      }
    }

    // Also merge with localStorage orders (for backup)
    const demoOrders = JSON.parse(localStorage.getItem('demoOrders') || '[]');
    const demoOrdersForUser = demoOrders.filter(order => order.user_id === currentUser.id);
    
    // Merge and remove duplicates
    const orderMap = new Map();
    
    // Add Supabase orders first
    orders.forEach(order => {
      if (order.id) {
        orderMap.set(order.id, order);
      }
    });
    
    // Add localStorage orders
    demoOrdersForUser.forEach(order => {
      if (order.id && !orderMap.has(order.id)) {
        orderMap.set(order.id, order);
      }
    });
    
    orders = Array.from(orderMap.values()).sort((a, b) => {
      const dateA = new Date(a.created_at || a.id || 0);
      const dateB = new Date(b.created_at || b.id || 0);
      return dateB - dateA;
    });

    if (orders.length === 0) {
      ordersContainer.innerHTML = `
        <div class="empty-state" style="padding: 40px 20px;">
          <i class="fas fa-box-open"></i>
          <h3>No orders yet</h3>
          <p>Start shopping to see your orders here!</p>
        </div>
      `;
      return;
    }

    const html = orders.map(order => {
      let items = [];
      try {
        items = Array.isArray(order.items) 
          ? order.items 
          : (typeof order.items === 'string' ? JSON.parse(order.items || '[]') : []);
      } catch (e) {
        items = [];
      }
      
      const itemCount = items.length;
      const itemText = itemCount === 1 ? '1 item' : `${itemCount} items`;
      
      // Format date properly
      let date = 'Recent';
      try {
        if (order.created_at) {
          date = new Date(order.created_at).toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
          });
        } else if (order.id && order.id.includes('demo_order_')) {
          const timestamp = parseInt(order.id.replace('demo_order_', ''));
          date = new Date(timestamp).toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
          });
        }
      } catch (e) {
        date = 'Recent';
      }

      // Get order ID (handle demo orders)
      const orderId = order.id || `order_${Date.now()}`;
      const displayId = orderId.length > 8 ? orderId.substring(0, 8) : orderId;
      
      // Status with proper styling
      const status = order.status || 'completed';
      const statusClass = status === 'completed' ? 'completed' : status;

      return `
        <div class="order-item">
          <div class="order-header">
            <div class="order-id">Order #${displayId}</div>
            <span class="order-status ${statusClass}">${status}</span>
          </div>
          <div class="order-items">${itemText}</div>
          <div class="order-footer">
            <div class="order-date">${date}</div>
            <div class="order-total">₹${Number(order.total_price || 0).toLocaleString('en-IN')}</div>
          </div>
        </div>
      `;
    }).join('');

    ordersContainer.innerHTML = html;
  } catch (error) {
    console.error('Error in loadOrders:', error);
    ordersContainer.innerHTML = `
      <div class="empty-state" style="padding: 40px 20px;">
        <i class="fas fa-exclamation-circle"></i>
        <h3>Error loading orders</h3>
        <p>Please refresh the page</p>
      </div>
    `;
  }
}

async function loadListings() {
  if (!currentUser) return;

  const listingsContainer = document.getElementById('listingsContainer');
  if (!listingsContainer) return;

  try {
    const { data: listings, error } = await supabase
      .from('pets')
      .select('*')
      .eq('seller_id', currentUser.id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error loading listings:', error);
      listingsContainer.innerHTML = `
        <div class="empty-state" style="padding: 40px 20px;">
          <i class="fas fa-exclamation-circle"></i>
          <h3>Error loading listings</h3>
          <p>Please refresh the page</p>
        </div>
      `;
      return;
    }

    if (!listings || listings.length === 0) {
      listingsContainer.innerHTML = `
        <div class="empty-state" style="padding: 40px 20px;">
          <i class="fas fa-paw"></i>
          <h3>No listings yet</h3>
          <p>List your first pet to get started!</p>
          <button class="btn btn-primary" onclick="window.location.href='sell-pet.html'" style="margin-top: 16px;">
            <i class="fas fa-plus"></i> Add Listing
          </button>
        </div>
      `;
      return;
    }

    const html = listings.map(listing => {
      let images = [];
      try {
        images = Array.isArray(listing.images) 
          ? listing.images 
          : (typeof listing.images === 'string' ? JSON.parse(listing.images || '[]') : []);
      } catch (e) {
        images = [];
      }
      
      const imageUrl = images.length > 0 
        ? images[0] 
        : 'https://images.pexels.com/photos/1108099/pexels-photo-1108099.jpeg?auto=compress&cs=tinysrgb&w=400';
      const priceText = listing.is_donation 
        ? 'Free Adoption' 
        : `₹${Number(listing.price || 0).toLocaleString()}`;

      return `
        <div class="listing-item" onclick="window.location.href='pet-details.html?id=${listing.id}'">
          <img src="${imageUrl}" alt="${listing.name || 'Pet'}" class="listing-image" onerror="this.src='https://images.pexels.com/photos/1108099/pexels-photo-1108099.jpeg?auto=compress&cs=tinysrgb&w=400'">
          <div class="listing-details">
            <div class="listing-title">${listing.name || 'Pet'}</div>
            <div class="listing-price">${priceText}</div>
            <div class="listing-meta">
              ${listing.category || 'Pet'} • ${listing.status || 'available'}
            </div>
          </div>
        </div>
      `;
    }).join('');

    listingsContainer.innerHTML = html;
  } catch (error) {
    console.error('Error in loadListings:', error);
    listingsContainer.innerHTML = `
      <div class="empty-state" style="padding: 40px 20px;">
        <i class="fas fa-exclamation-circle"></i>
        <h3>Error loading listings</h3>
        <p>Please refresh the page</p>
      </div>
    `;
  }
}

async function loadWishlist() {
  if (!currentUser) return;

  const wishlistContainer = document.getElementById('wishlistContainer');
  if (!wishlistContainer) return;

  try {
    const demoMode = localStorage.getItem('demoMode') === 'true';
    let wishlistItems = [];

    if (demoMode) {
      // Load from localStorage in demo mode
      const demoWishlist = JSON.parse(localStorage.getItem('demoWishlist') || '[]');
      wishlistItems = demoWishlist
        .filter(item => item.user_id === currentUser.id)
        .map(item => ({
          id: item.id,
          user_id: item.user_id,
          pet_id: item.pet_id,
          pet: item.pet || null
        }));

      // Fetch pet details for items that don't have pet data
      for (let item of wishlistItems) {
        if (!item.pet && item.pet_id) {
          try {
            const { data: pet } = await supabase
              .from('pets')
              .select('*')
              .eq('id', item.pet_id)
              .single();
            if (pet) item.pet = pet;
          } catch (e) {
            console.error('Error loading pet for wishlist:', e);
          }
        }
      }
    } else {
      // Load from Supabase
      const { data, error } = await supabase
        .from('wishlist')
        .select(`
          *,
          pet:pets(*)
        `)
        .eq('user_id', currentUser.id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error loading wishlist:', error);
        // Fallback to localStorage on error
        const demoWishlist = JSON.parse(localStorage.getItem('demoWishlist') || '[]');
        wishlistItems = demoWishlist
          .filter(item => item.user_id === currentUser.id)
          .map(item => ({
            id: item.id,
            user_id: item.user_id,
            pet_id: item.pet_id,
            pet: item.pet || null
          }));
      } else {
        wishlistItems = data || [];
      }
    }

    if (!wishlistItems || wishlistItems.length === 0) {
      wishlistContainer.innerHTML = `
        <div class="empty-state" style="padding: 40px 20px;">
          <i class="fas fa-heart-broken"></i>
          <h3>No favorites yet</h3>
          <p>Add pets to your wishlist to see them here!</p>
        </div>
      `;
      return;
    }

    const html = `
      <div class="wishlist-grid">
        ${wishlistItems.map(item => {
          if (!item.pet) return '';
          
          const pet = item.pet;
          let images = [];
          try {
            images = Array.isArray(pet.images) 
              ? pet.images 
              : (typeof pet.images === 'string' ? JSON.parse(pet.images || '[]') : []);
          } catch (e) {
            images = [];
          }
          
          const imageUrl = images.length > 0 
            ? images[0] 
            : 'https://images.pexels.com/photos/1108099/pexels-photo-1108099.jpeg?auto=compress&cs=tinysrgb&w=400';
          const priceText = pet.is_donation 
            ? 'Free' 
            : `₹${Number(pet.price || 0).toLocaleString()}`;

          return `
            <div class="wishlist-card" onclick="window.location.href='pet-details.html?id=${pet.id}'">
              <img src="${imageUrl}" alt="${pet.name || 'Pet'}" class="wishlist-image" onerror="this.src='https://images.pexels.com/photos/1108099/pexels-photo-1108099.jpeg?auto=compress&cs=tinysrgb&w=400'">
              <div class="wishlist-content">
                <div class="wishlist-title">${pet.name || 'Pet'}</div>
                <div class="wishlist-price">${priceText}</div>
              </div>
            </div>
          `;
        }).filter(html => html !== '').join('')}
      </div>
    `;

    wishlistContainer.innerHTML = html;
  } catch (error) {
    console.error('Error in loadWishlist:', error);
    wishlistContainer.innerHTML = `
      <div class="empty-state" style="padding: 40px 20px;">
        <i class="fas fa-exclamation-circle"></i>
        <h3>Error loading wishlist</h3>
        <p>Please refresh the page</p>
      </div>
    `;
  }
}

async function handleLogout() {
  if (!confirm('Are you sure you want to logout?')) return;

  try {
    await supabase.auth.signOut();
    localStorage.removeItem('rememberMe');
    localStorage.removeItem('userId');
    localStorage.clear();
    window.location.href = 'index.html';
  } catch (error) {
    console.error('Logout error:', error);
    // Even if there's an error, clear local storage and redirect
    localStorage.removeItem('rememberMe');
    localStorage.removeItem('userId');
    localStorage.clear();
    window.location.href = 'index.html';
  }
}

  document.addEventListener('DOMContentLoaded', async () => {
  try {
    const session = await checkAuth();
    if (!session) {
      window.location.href = 'index.html';
      return;
    }

    await loadUserProfile();
    await loadStats();
    await loadOrders();
    await loadListings();
    await loadWishlist();

    // Attach logout button event listener
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', handleLogout);
    } else {
      console.error('Logout button not found!');
    }

    // Setup menu navigation for sections
    setupMenuNavigation();
  } catch (error) {
    console.error('Error initializing account page:', error);
    // Still try to attach logout button even if there's an error
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', handleLogout);
    }
  }
});

function setupMenuNavigation() {
  document.querySelectorAll('.menu-item[data-section]').forEach(menuItem => {
    menuItem.addEventListener('click', (e) => {
      e.preventDefault(); // Prevent default anchor behavior
      const targetSectionId = menuItem.dataset.section;
      const targetSection = document.getElementById(`${targetSectionId}Section`);
      if (targetSection) {
        targetSection.scrollIntoView({
          behavior: 'smooth'
        });
      }
    });
  });
}