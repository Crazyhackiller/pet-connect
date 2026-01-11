import { supabase } from './supabase-client.js';
import { checkAuth } from './auth.js';

let userLocation = null;
let allPets = [];
let allShops = [];
let currentFilter = null;

function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

function renderPetCard(pet) {
  const distance = userLocation && pet.latitude && pet.longitude
    ? calculateDistance(userLocation.lat, userLocation.lng, pet.latitude, pet.longitude).toFixed(1)
    : null;

  const badgeHtml = pet.is_trending
    ? '<span class="badge trending">Trending</span>'
    : pet.is_new_arrival
    ? '<span class="badge new">New Arrival</span>'
    : '';

  const priceHtml = pet.is_donation
    ? '<div class="pet-card-price">Free Adoption</div>'
    : `<div class="pet-card-price">₹${pet.price.toLocaleString()}</div>`;

  const images = Array.isArray(pet.images) ? pet.images : JSON.parse(pet.images || '[]');
  const imageUrl = images.length > 0 ? images[0] : 'https://images.pexels.com/photos/1108099/pexels-photo-1108099.jpeg?auto=compress&cs=tinysrgb&w=400';

  return `
    <div class="pet-card" data-pet-id="${pet.id}">
      <button class="wishlist-btn" data-pet-id="${pet.id}">
        <i class="far fa-heart"></i>
      </button>
      ${badgeHtml}
      <img src="${imageUrl}" alt="${pet.name}" class="pet-card-image">
      <div class="pet-card-content">
        <div class="pet-card-title">${pet.name}</div>
        ${priceHtml}
        <div class="pet-card-meta">
          <div class="rating">
            <i class="fas fa-star star"></i>
            <span>${pet.rating || '0.0'}</span>
          </div>
          ${distance ? `<div><i class="fas fa-map-marker-alt"></i> ${distance} km</div>` : ''}
        </div>
      </div>
    </div>
  `;
}

function renderServiceCard(shop) {
  const distance = userLocation
    ? calculateDistance(userLocation.lat, userLocation.lng, shop.latitude, shop.longitude).toFixed(1)
    : null;

  const statusBadge = shop.is_open
    ? '<span class="badge" style="background: var(--success-color);">Open</span>'
    : '<span class="badge" style="background: var(--error-color);">Closed</span>';

  const imageUrl = shop.image || 'https://images.pexels.com/photos/1619690/pexels-photo-1619690.jpeg?auto=compress&cs=tinysrgb&w=400';

  return `
    <div class="pet-card">
      ${statusBadge}
      <img src="${imageUrl}" alt="${shop.name}" class="pet-card-image">
      <div class="pet-card-content">
        <div class="pet-card-title">${shop.name}</div>
        <div style="color: var(--text-light); margin-bottom: 8px;">${shop.type.replace('_', ' ').toUpperCase()}</div>
        <div class="pet-card-meta">
          <div class="rating">
            <i class="fas fa-star star"></i>
            <span>${shop.rating}</span>
          </div>
          ${distance ? `<div><i class="fas fa-map-marker-alt"></i> ${distance} km</div>` : ''}
        </div>
      </div>
    </div>
  `;
}

async function loadPets(category = null) {
  const petGrid = document.getElementById('petGrid');
  const sectionTitle = document.getElementById('sectionTitle');

  petGrid.innerHTML = `
    <div class="empty-state">
      <i class="fas fa-spinner fa-spin"></i>
      <h3>Loading pets...</h3>
    </div>
  `;

  let query = supabase
    .from('pets')
    .select('*')
    .eq('status', 'available')
    .order('created_at', { ascending: false });

  if (category) {
    query = query.eq('category', category);
    sectionTitle.textContent = `${category} Pets`;
  } else {
    sectionTitle.textContent = 'Trending Pets';
  }

  const { data: pets, error } = await query;

  if (error) {
    console.error('Error loading pets:', error);
    petGrid.innerHTML = `
      <div class="empty-state">
        <i class="fas fa-exclamation-circle"></i>
        <h3>Error loading pets</h3>
        <p>Please try again later</p>
      </div>
    `;
    return;
  }

  allPets = pets || [];

  if (allPets.length === 0) {
    petGrid.innerHTML = `
      <div class="empty-state">
        <i class="fas fa-paw"></i>
        <h3>No pets found</h3>
        <p>Check back later for new listings!</p>
      </div>
    `;
    return;
  }

  petGrid.innerHTML = allPets.map(pet => renderPetCard(pet)).join('');

  document.querySelectorAll('.pet-card').forEach(card => {
    card.addEventListener('click', (e) => {
      if (!e.target.closest('.wishlist-btn')) {
        const petId = card.dataset.petId;
        window.location.href = `pet-details.html?id=${petId}`;
      }
    });
  });

  document.querySelectorAll('.wishlist-btn').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const petId = btn.dataset.petId;
      await toggleWishlist(petId, btn);
    });
  });

  await updateWishlistStates();
}

async function loadLearningContent() {
  const learningGrid = document.getElementById('learningGrid');
  if (!learningGrid) return;

  try {
    const { data: content, error } = await supabase
      .from('learning_content')
      .select('*')
      .order('rating', { ascending: false })
      .limit(6);

    if (error) {
      console.error('Error loading learning content:', error);
      return;
    }

    if (!content || content.length === 0) {
      if (learningGrid) {
        learningGrid.innerHTML = `
          <div class="empty-state" style="padding: 20px;">
            <p>No learning content available yet</p>
          </div>
        `;
      }
      return;
    }

    const html = content.map(item => {
      const icon = item.type === 'video' ? 'fa-video' : 'fa-book';
      const thumbnail = item.thumbnail || 'https://images.pexels.com/photos/1108099/pexels-photo-1108099.jpeg';
      return `
        <div class="pet-card learning-card" onclick="window.open('${item.url}', '_blank')">
          <div style="position: relative;">
            <img src="${thumbnail}" alt="${item.title}" class="pet-card-image" onerror="this.src='https://images.pexels.com/photos/1108099/pexels-photo-1108099.jpeg'">
            <div class="learning-type-badge">
              <i class="fas ${icon}"></i>
              <span>${item.type === 'video' ? 'Video' : 'Book'}</span>
            </div>
          </div>
          <div class="pet-card-content">
            <div class="pet-card-title">${item.title}</div>
            <div class="pet-card-meta">
              <div class="rating">
                <i class="fas fa-star star"></i>
                <span>${item.rating}</span>
              </div>
              <div><i class="fas fa-clock"></i> ${item.duration}</div>
            </div>
            <div style="color: var(--text-light); font-size: 14px; margin-top: 8px;">${item.description || ''}</div>
            ${item.author ? `<div style="font-size: 12px; color: var(--text-light); margin-top: 8px; font-style: italic;">By ${item.author}</div>` : ''}
          </div>
        </div>
      `;
    }).join('');

    learningGrid.innerHTML = html;
  } catch (error) {
    console.error('Error in loadLearningContent:', error);
  }
}

async function loadServices() {
  const servicesGrid = document.getElementById('servicesGrid');

  // Demo clinics data - Jaipur Pet Clinics
  const demoVeterinaryClinics = [
    { id: 'demo_vet_1', name: 'JAIPUR PET HOSPITAL', type: 'veterinary', location: 'Jaipur', latitude: 26.9124, longitude: 75.7873, rating: 4.7, is_open: true, phone: '+91 98290 12345', image: 'https://images.pexels.com/photos/3845555/pexels-photo-3845555.jpeg' },
    { id: 'demo_vet_2', name: 'VET 24 MULTISPECIALITY ANIMAL HOSPITAL', type: 'veterinary', location: 'Jaipur', latitude: 26.9124, longitude: 75.7873, rating: 4.9, is_open: true, phone: '+91 98290 12346', image: 'https://images.pexels.com/photos/3845555/pexels-photo-3845555.jpeg' },
    { id: 'demo_vet_3', name: 'PHOENIX PET HOSPITAL JAIPUR', type: 'veterinary', location: 'Jaipur', latitude: 26.9124, longitude: 75.7873, rating: 4.8, is_open: true, phone: '+91 98290 12347', image: 'https://images.pexels.com/photos/3845555/pexels-photo-3845555.jpeg' },
    { id: 'demo_vet_4', name: 'SHARMA\'S PET CARE HOSPITAL', type: 'veterinary', location: 'Jaipur', latitude: 26.9124, longitude: 75.7873, rating: 4.6, is_open: true, phone: '+91 98290 12348', image: 'https://images.pexels.com/photos/3845555/pexels-photo-3845555.jpeg' },
    { id: 'demo_vet_5', name: 'VET GO', type: 'veterinary', location: 'Jaipur', latitude: 26.9124, longitude: 75.7873, rating: 4.5, is_open: true, phone: '+91 98290 12349', image: 'https://images.pexels.com/photos/3845555/pexels-photo-3845555.jpeg' }
  ];

  try {
    const { data: shops, error } = await supabase
      .from('shops')
      .select('*')
      .order('rating', { ascending: false })
      .limit(8);

    if (error) throw error;

    allShops = shops || [];
    
    // If no shops found, use demo data
    if (allShops.length === 0) {
      allShops = demoVeterinaryClinics;
    } else {
      // Merge with demo clinics if not already present
      const existingNames = new Set(allShops.map(s => s.name.toUpperCase()));
      demoVeterinaryClinics.forEach(clinic => {
        if (!existingNames.has(clinic.name.toUpperCase())) {
          allShops.push(clinic);
        }
      });
    }
  } catch (error) {
    console.error('Error loading services from Supabase:', error);
    // Use demo data on error
    allShops = demoVeterinaryClinics;
  }

  // Save demo clinics to localStorage for offline access
  try {
    const existingClinics = JSON.parse(localStorage.getItem('demoClinics') || '[]');
    const clinicMap = new Map(existingClinics.map(c => [c.id, c]));
    demoVeterinaryClinics.forEach(clinic => {
      clinicMap.set(clinic.id, clinic);
    });
    localStorage.setItem('demoClinics', JSON.stringify(Array.from(clinicMap.values())));
  } catch (e) {
    console.error('Error saving demo clinics:', e);
  }

  if (allShops.length === 0) {
    servicesGrid.innerHTML = `
      <div class="empty-state">
        <i class="fas fa-store"></i>
        <h3>No services found</h3>
      </div>
    `;
    return;
  }

  servicesGrid.innerHTML = allShops.map(shop => renderServiceCard(shop)).join('');
}

async function toggleWishlist(petId, btn) {
  const session = await checkAuth();
  if (!session) {
    window.location.href = 'index.html';
    return;
  }

  const icon = btn.querySelector('i');
  const isInWishlist = icon.classList.contains('fas');
  const userId = session.user.id;
  const demoMode = localStorage.getItem('demoMode') === 'true';
  const pet = allPets.find(p => p.id === petId);

  try {
    if (isInWishlist) {
      // Remove from wishlist
      if (demoMode) {
        let demoWishlist = JSON.parse(localStorage.getItem('demoWishlist') || '[]');
        demoWishlist = demoWishlist.filter(item => !(item.pet_id === petId && item.user_id === userId));
        localStorage.setItem('demoWishlist', JSON.stringify(demoWishlist));
      } else {
        const { error } = await supabase
          .from('wishlist')
          .delete()
          .eq('user_id', userId)
          .eq('pet_id', petId);

        if (error) throw error;
      }

      icon.classList.remove('fas');
      icon.classList.add('far');
      btn.classList.remove('active');
      
      showToast('Removed from wishlist', 'success');
    } else {
      // Add to wishlist
      if (demoMode) {
        let demoWishlist = JSON.parse(localStorage.getItem('demoWishlist') || '[]');
        if (!demoWishlist.some(item => item.pet_id === petId && item.user_id === userId)) {
          demoWishlist.push({
            id: `demo_wish_${Date.now()}`,
            user_id: userId,
            pet_id: petId,
            pet: pet
          });
          localStorage.setItem('demoWishlist', JSON.stringify(demoWishlist));
        }
      } else {
        const { error } = await supabase
          .from('wishlist')
          .insert([{ user_id: userId, pet_id: petId }]);

        if (error) throw error;
      }

      icon.classList.remove('far');
      icon.classList.add('fas');
      btn.classList.add('active');
      
      showToast('Added to wishlist', 'success');
    }
  } catch (error) {
    console.error('Error toggling wishlist:', error);
    
    // Fallback to localStorage on error
    if (isInWishlist) {
      let demoWishlist = JSON.parse(localStorage.getItem('demoWishlist') || '[]');
      demoWishlist = demoWishlist.filter(item => !(item.pet_id === petId && item.user_id === userId));
      localStorage.setItem('demoWishlist', JSON.stringify(demoWishlist));
      
      icon.classList.remove('fas');
      icon.classList.add('far');
      btn.classList.remove('active');
      showToast('Removed from wishlist', 'success');
    } else {
      let demoWishlist = JSON.parse(localStorage.getItem('demoWishlist') || '[]');
      if (!demoWishlist.some(item => item.pet_id === petId && item.user_id === userId)) {
        demoWishlist.push({
          id: `demo_wish_${Date.now()}`,
          user_id: userId,
          pet_id: petId,
          pet: pet
        });
        localStorage.setItem('demoWishlist', JSON.stringify(demoWishlist));
      }
      
      icon.classList.remove('far');
      icon.classList.add('fas');
      btn.classList.add('active');
      showToast('Added to wishlist', 'success');
    }
  }
}

function showToast(message, type = 'info') {
  // Create toast notification
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.style.cssText = `
    position: fixed;
    top: 80px;
    left: 50%;
    transform: translateX(-50%);
    background: ${type === 'success' ? 'var(--success-color)' : 'var(--primary-color)'};
    color: white;
    padding: 12px 24px;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    z-index: 10000;
    animation: slideDown 0.3s ease;
  `;
  toast.textContent = message;
  
  // Add animation
  if (!document.querySelector('#toastStyle')) {
    const style = document.createElement('style');
    style.id = 'toastStyle';
    style.textContent = `
      @keyframes slideDown {
        from {
          opacity: 0;
          transform: translateX(-50%) translateY(-20px);
        }
        to {
          opacity: 1;
          transform: translateX(-50%) translateY(0);
        }
      }
    `;
    document.head.appendChild(style);
  }
  
  document.body.appendChild(toast);
  
  setTimeout(() => {
    toast.style.animation = 'slideDown 0.3s ease reverse';
    setTimeout(() => toast.remove(), 300);
  }, 2000);
}

async function updateWishlistStates() {
  const session = await checkAuth();
  if (!session) return;

  const userId = session.user.id;
  const demoMode = localStorage.getItem('demoMode') === 'true';
  let wishlistPetIds = [];

  if (demoMode) {
    const demoWishlist = JSON.parse(localStorage.getItem('demoWishlist') || '[]');
    wishlistPetIds = demoWishlist
      .filter(item => item.user_id === userId)
      .map(item => item.pet_id);
  } else {
    try {
      const { data: wishlistItems } = await supabase
        .from('wishlist')
        .select('pet_id')
        .eq('user_id', userId);

      if (wishlistItems) {
        wishlistPetIds = wishlistItems.map(item => item.pet_id);
      }
    } catch (error) {
      console.error('Error loading wishlist states:', error);
      // Fallback to localStorage
      const demoWishlist = JSON.parse(localStorage.getItem('demoWishlist') || '[]');
      wishlistPetIds = demoWishlist
        .filter(item => item.user_id === userId)
        .map(item => item.pet_id);
    }
  }

  document.querySelectorAll('.wishlist-btn').forEach(btn => {
    const petId = btn.dataset.petId;
    const icon = btn.querySelector('i');

    if (wishlistPetIds.includes(petId)) {
      icon.classList.remove('far');
      icon.classList.add('fas');
      btn.classList.add('active');
    } else {
      icon.classList.remove('fas');
      icon.classList.add('far');
      btn.classList.remove('active');
    }
  });
}

function setupBannerCarousel() {
  const slides = document.querySelectorAll('.banner-slide');
  let currentSlide = 0;

  setInterval(() => {
    slides[currentSlide].classList.remove('active');
    currentSlide = (currentSlide + 1) % slides.length;
    slides[currentSlide].classList.add('active');
  }, 4000);
}

function setupSearch() {
  const searchInput = document.getElementById('globalSearch');

  searchInput.addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase().trim();

    if (!query) {
      loadPets(currentFilter);
      return;
    }

    const filtered = allPets.filter(pet =>
      pet.name.toLowerCase().includes(query) ||
      pet.category.toLowerCase().includes(query) ||
      pet.description?.toLowerCase().includes(query)
    );

    const petGrid = document.getElementById('petGrid');

    if (filtered.length === 0) {
      petGrid.innerHTML = `
        <div class="empty-state">
          <i class="fas fa-search"></i>
          <h3>No results found</h3>
          <p>Try different keywords</p>
        </div>
      `;
      return;
    }

    petGrid.innerHTML = filtered.map(pet => renderPetCard(pet)).join('');

    document.querySelectorAll('.pet-card').forEach(card => {
      card.addEventListener('click', (e) => {
        if (!e.target.closest('.wishlist-btn')) {
          const petId = card.dataset.petId;
          window.location.href = `pet-details.html?id=${petId}`;
        }
      });
    });
  });
}

function setupCategoryFilters() {
  document.querySelectorAll('.category-card').forEach(card => {
    card.addEventListener('click', () => {
      document.querySelectorAll('.category-card').forEach(c => c.classList.remove('active'));
      card.classList.add('active');

      const category = card.dataset.category;
      currentFilter = category;
      
      // Handle Learning category separately
      if (category === 'Learning') {
        loadLearningContent();
        document.getElementById('sectionTitle').textContent = 'Learning Resources';
        document.getElementById('petGrid').innerHTML = '<div class="empty-state"><i class="fas fa-book"></i><h3>Check Learning Resources below</h3></div>';
      } else if (category === 'Veterinary' || category === 'Toys') {
        // Filter shops by type
        loadServicesByType(category === 'Veterinary' ? 'veterinary' : 'toy_store');
        document.getElementById('sectionTitle').textContent = category === 'Veterinary' ? 'Veterinary Clinics' : 'Pet Toy Stores';
        document.getElementById('petGrid').innerHTML = '<div class="empty-state"><i class="fas fa-store"></i><h3>Check Services below</h3></div>';
      } else {
        loadPets(category);
      }
    });
  });
}

async function loadServicesByType(type) {
  const servicesGrid = document.getElementById('servicesGrid');
  
  // Demo veterinary clinics data - Jaipur Pet Clinics
  const demoVeterinaryClinics = [
    { id: 'demo_vet_1', name: 'JAIPUR PET HOSPITAL', type: 'veterinary', location: 'Jaipur', latitude: 26.9124, longitude: 75.7873, rating: 4.7, is_open: true, phone: '+91 98290 12345', image: 'https://images.pexels.com/photos/3845555/pexels-photo-3845555.jpeg' },
    { id: 'demo_vet_2', name: 'VET 24 MULTISPECIALITY ANIMAL HOSPITAL', type: 'veterinary', location: 'Jaipur', latitude: 26.9124, longitude: 75.7873, rating: 4.9, is_open: true, phone: '+91 98290 12346', image: 'https://images.pexels.com/photos/3845555/pexels-photo-3845555.jpeg' },
    { id: 'demo_vet_3', name: 'PHOENIX PET HOSPITAL JAIPUR', type: 'veterinary', location: 'Jaipur', latitude: 26.9124, longitude: 75.7873, rating: 4.8, is_open: true, phone: '+91 98290 12347', image: 'https://images.pexels.com/photos/3845555/pexels-photo-3845555.jpeg' },
    { id: 'demo_vet_4', name: 'SHARMA\'S PET CARE HOSPITAL', type: 'veterinary', location: 'Jaipur', latitude: 26.9124, longitude: 75.7873, rating: 4.6, is_open: true, phone: '+91 98290 12348', image: 'https://images.pexels.com/photos/3845555/pexels-photo-3845555.jpeg' },
    { id: 'demo_vet_5', name: 'VET GO', type: 'veterinary', location: 'Jaipur', latitude: 26.9124, longitude: 75.7873, rating: 4.5, is_open: true, phone: '+91 98290 12349', image: 'https://images.pexels.com/photos/3845555/pexels-photo-3845555.jpeg' }
  ];

  let shops = [];

  try {
    const { data, error } = await supabase
      .from('shops')
      .select('*')
      .eq('type', type)
      .order('rating', { ascending: false })
      .limit(20);

    if (error) throw error;
    shops = data || [];
  } catch (error) {
    console.error('Error loading services from Supabase:', error);
  }

  // For veterinary type, always include demo clinics
  if (type === 'veterinary') {
    // Merge demo clinics with Supabase data
    const existingNames = new Set(shops.map(s => s.name?.toUpperCase() || ''));
    demoVeterinaryClinics.forEach(clinic => {
      if (!existingNames.has(clinic.name.toUpperCase())) {
        shops.push(clinic);
      }
    });
    
    // Sort by rating after merging
    shops.sort((a, b) => (b.rating || 0) - (a.rating || 0));
  }

  // Also try to load from localStorage
  try {
    const demoClinics = JSON.parse(localStorage.getItem('demoClinics') || '[]');
    const typeMatchClinics = demoClinics.filter(c => c.type === type);
    if (typeMatchClinics.length > 0) {
      const existingIds = new Set(shops.map(s => s.id));
      typeMatchClinics.forEach(clinic => {
        if (!existingIds.has(clinic.id)) {
          shops.push(clinic);
        }
      });
    }
  } catch (e) {
    console.error('Error loading from localStorage:', e);
  }

  // If still no shops, use demo data for veterinary
  if (shops.length === 0 && type === 'veterinary') {
    shops = demoVeterinaryClinics;
  }

  // Save demo clinics to localStorage for future use
  if (type === 'veterinary') {
    try {
      const existingClinics = JSON.parse(localStorage.getItem('demoClinics') || '[]');
      const clinicMap = new Map(existingClinics.map(c => [c.id, c]));
      demoVeterinaryClinics.forEach(clinic => {
        clinicMap.set(clinic.id, clinic);
      });
      localStorage.setItem('demoClinics', JSON.stringify(Array.from(clinicMap.values())));
    } catch (e) {
      console.error('Error saving demo clinics:', e);
    }
  }

  if (shops.length === 0) {
    servicesGrid.innerHTML = `
      <div class="empty-state">
        <i class="fas fa-store"></i>
        <h3>No services found</h3>
        <p>Check back later for new listings</p>
      </div>
    `;
    return;
  }

  // Limit display to top 8
  const displayShops = shops.slice(0, 8);
  servicesGrid.innerHTML = displayShops.map(shop => renderServiceCard(shop)).join('');
}

function setupLocation() {
  const locationBtn = document.getElementById('locationBtn');
  const locationInfo = document.getElementById('locationInfo');

  // Set default location (no permission required)
  userLocation = {
    lat: 12.9716,
    lng: 77.5946
  };

  if (locationInfo) {
    locationInfo.textContent = '';
  }

  // Optional: Allow users to enable location if they want
  if (locationBtn) {
    locationBtn.addEventListener('click', () => {
      if ('geolocation' in navigator) {
        locationBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
        
        navigator.geolocation.getCurrentPosition(
          (position) => {
            userLocation = {
              lat: position.coords.latitude,
              lng: position.coords.longitude
            };
            if (locationInfo) locationInfo.textContent = ' (Near you)';
            locationBtn.innerHTML = '<i class="fas fa-map-marker-alt"></i>';
            loadPets(currentFilter);
            loadServices();
          },
          (error) => {
            console.error('Location error:', error);
            locationBtn.innerHTML = '<i class="fas fa-map-marker-alt"></i>';
          }
        );
      }
    });
  }
}

async function updateCartBadge() {
  const session = await checkAuth();
  if (!session) return;

  const cartBadge = document.getElementById('cartBadge');
  if (!cartBadge) return;

  const userId = session.user.id;
  const demoMode = localStorage.getItem('demoMode') === 'true';
  let totalItems = 0;

  if (demoMode) {
    const demoCart = JSON.parse(localStorage.getItem('demoCart') || '[]');
    totalItems = demoCart
      .filter(item => item.user_id === userId)
      .reduce((sum, item) => sum + (item.quantity || 1), 0);
  } else {
    try {
      const { data: cartItems } = await supabase
        .from('cart_items')
        .select('quantity')
        .eq('user_id', userId);

      if (cartItems && cartItems.length > 0) {
        totalItems = cartItems.reduce((sum, item) => sum + (item.quantity || 1), 0);
      }
    } catch (error) {
      console.error('Error updating cart badge:', error);
      // Fallback to localStorage
      const demoCart = JSON.parse(localStorage.getItem('demoCart') || '[]');
      totalItems = demoCart
        .filter(item => item.user_id === userId)
        .reduce((sum, item) => sum + (item.quantity || 1), 0);
    }
  }

  if (totalItems > 0) {
    cartBadge.textContent = totalItems;
    cartBadge.style.display = 'flex';
  } else {
    cartBadge.style.display = 'none';
  }
}

function setupDarkMode() {
  const darkModeToggle = document.getElementById('darkModeToggle');
  const currentTheme = localStorage.getItem('theme') || 'light';

  if (currentTheme === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
    darkModeToggle.innerHTML = '<i class="fas fa-sun"></i>';
  }

  darkModeToggle.addEventListener('click', () => {
    const theme = document.documentElement.getAttribute('data-theme');

    if (theme === 'dark') {
      document.documentElement.removeAttribute('data-theme');
      localStorage.setItem('theme', 'light');
      darkModeToggle.innerHTML = '<i class="fas fa-moon"></i>';
    } else {
      document.documentElement.setAttribute('data-theme', 'dark');
      localStorage.setItem('theme', 'dark');
      darkModeToggle.innerHTML = '<i class="fas fa-sun"></i>';
    }
  });
}

document.addEventListener('DOMContentLoaded', async () => {
  const session = await checkAuth();
  if (!session) {
    window.location.href = 'index.html';
    return;
  }

  setupBannerCarousel();
  setupSearch();
  setupCategoryFilters();
  setupLocation();
  setupDarkMode();
  updateCartBadge();

  await loadPets();
  await loadServices();
  await loadLearningContent();

  document.getElementById('sellPetBtn').addEventListener('click', () => {
    window.location.href = 'sell-pet.html?type=sell';
  });

  document.getElementById('donatePetBtn').addEventListener('click', () => {
    window.location.href = 'sell-pet.html?type=donate';
  });
});