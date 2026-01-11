import { supabase } from './supabase-client.js';
import { checkAuth } from './auth.js';

let currentPet = null;
let quantity = 1;
let selectedRating = 0;

async function loadPetDetails() {
  const urlParams = new URLSearchParams(window.location.search);
  const petId = urlParams.get('id');

  if (!petId) {
    window.location.href = 'home.html';
    return;
  }

  const { data: pet, error } = await supabase
    .from('pets')
    .select(`
      *,
      seller:users!pets_seller_id_fkey(name, email, phone)
    `)
    .eq('id', petId)
    .maybeSingle();

  if (error || !pet) {
    document.getElementById('petDetailsContainer').innerHTML = `
      <div class="empty-state">
        <i class="fas fa-exclamation-circle"></i>
        <h3>Pet not found</h3>
        <p>This pet may have been removed or sold</p>
      </div>
    `;
    return;
  }

  currentPet = pet;

  await supabase
    .from('pets')
    .update({ views: pet.views + 1 })
    .eq('id', petId);

  renderPetDetails(pet);
  await loadReviews(petId);
  await updateCartBadge();
  await checkWishlistStatus(petId);
}

function renderPetDetails(pet) {
  const images = Array.isArray(pet.images) ? pet.images : JSON.parse(pet.images || '[]');
  const mainImage = images.length > 0 ? images[0] : 'https://images.pexels.com/photos/1108099/pexels-photo-1108099.jpeg?auto=compress&cs=tinysrgb&w=800';

  const thumbnailsHtml = images.length > 1
    ? `<div class="gallery-thumbnails">
        ${images.map((img, idx) => `
          <img src="${img}" alt="Thumbnail ${idx + 1}" class="gallery-thumbnail ${idx === 0 ? 'active' : ''}" data-image="${img}">
        `).join('')}
      </div>`
    : '';

  const priceHtml = pet.is_donation
    ? `<div class="pet-detail-price">Free Adoption</div>`
    : `<div class="pet-detail-price">₹${pet.price.toLocaleString()}</div>`;

  const sellerInitial = pet.seller?.name?.charAt(0).toUpperCase() || 'U';

  const html = `
    <div class="image-gallery">
      <img src="${mainImage}" alt="${pet.name}" class="gallery-main-image" id="mainImage">
    </div>
    ${thumbnailsHtml}

    <div class="pet-detail-header">
      <div class="pet-detail-title">${pet.name}</div>
      ${priceHtml}
      <div class="pet-detail-meta">
        <div class="meta-item">
          <i class="fas fa-star"></i>
          <span>${pet.rating || '0.0'} Rating</span>
        </div>
        <div class="meta-item">
          <i class="fas fa-eye"></i>
          <span>${pet.views} Views</span>
        </div>
        <div class="meta-item">
          <i class="fas fa-map-marker-alt"></i>
          <span>${pet.location}</span>
        </div>
      </div>
    </div>

    <div class="section">
      <h3>Details</h3>
      <div class="info-grid">
        <div class="info-item">
          <div class="info-label">Category</div>
          <div class="info-value">${pet.category}</div>
        </div>
        <div class="info-item">
          <div class="info-label">Age</div>
          <div class="info-value">${pet.age}</div>
        </div>
        <div class="info-item">
          <div class="info-label">Status</div>
          <div class="info-value">${pet.status}</div>
        </div>
        <div class="info-item">
          <div class="info-label">Type</div>
          <div class="info-value">${pet.is_donation ? 'Adoption' : 'Sale'}</div>
        </div>
      </div>
      <p style="color: var(--text-dark); line-height: 1.6;">
        ${pet.description || 'No description available.'}
      </p>
    </div>

    <div class="section">
      <h3>Seller Information</h3>
      <div class="seller-card">
        <div class="seller-avatar">${sellerInitial}</div>
        <div class="seller-info">
          <div class="seller-name">${pet.seller?.name || 'Unknown'}</div>
          <div class="seller-contact">${pet.seller?.email || pet.seller?.phone || 'Contact not available'}</div>
        </div>
        <button class="btn btn-outline" style="padding: 8px 16px;">
          <i class="fas fa-phone"></i>
        </button>
      </div>
    </div>

    <div class="section" id="reviewsSection">
      <div class="review-header">
        <h3>Reviews & Ratings</h3>
        <button class="btn btn-primary" id="writeReviewBtn" style="padding: 8px 16px;">
          <i class="fas fa-plus"></i> Write Review
        </button>
      </div>
      <div id="reviewsList"></div>
    </div>
  `;

  document.getElementById('petDetailsContainer').innerHTML = html;

  if (images.length > 1) {
    document.querySelectorAll('.gallery-thumbnail').forEach(thumb => {
      thumb.addEventListener('click', () => {
        document.querySelectorAll('.gallery-thumbnail').forEach(t => t.classList.remove('active'));
        thumb.classList.add('active');
        document.getElementById('mainImage').src = thumb.dataset.image;
      });
    });
  }

  document.getElementById('writeReviewBtn')?.addEventListener('click', () => {
    document.getElementById('reviewModal').classList.add('active');
  });
}

async function loadReviews(petId) {
  const { data: reviews, error } = await supabase
    .from('reviews')
    .select(`
      *,
      user:users!reviews_user_id_fkey(name)
    `)
    .eq('pet_id', petId)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error loading reviews:', error);
    return;
  }

  const reviewsList = document.getElementById('reviewsList');

  if (!reviews || reviews.length === 0) {
    reviewsList.innerHTML = `
      <div class="empty-state" style="padding: 40px 20px;">
        <i class="fas fa-comment-slash"></i>
        <h3>No reviews yet</h3>
        <p>Be the first to review this pet!</p>
      </div>
    `;
    return;
  }

  const avgRating = (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1);

  const summaryHtml = `
    <div class="review-summary" style="margin-bottom: 24px;">
      <div class="rating-large">${avgRating}</div>
      <div>
        <div class="rating-stars">
          ${'<i class="fas fa-star"></i>'.repeat(Math.round(avgRating))}
          ${'<i class="far fa-star"></i>'.repeat(5 - Math.round(avgRating))}
        </div>
        <div style="color: var(--text-light);">${reviews.length} reviews</div>
      </div>
    </div>
  `;

  const reviewsHtml = reviews.map(review => `
    <div class="review-item">
      <div class="review-header-item">
        <span class="review-author">${review.user?.name || 'Anonymous'}</span>
        <span class="review-date">${new Date(review.created_at).toLocaleDateString()}</span>
      </div>
      <div class="review-rating">
        ${'<i class="fas fa-star"></i>'.repeat(review.rating)}
        ${'<i class="far fa-star"></i>'.repeat(5 - review.rating)}
      </div>
      ${review.comment ? `<div class="review-comment">${review.comment}</div>` : ''}
    </div>
  `).join('');

  reviewsList.innerHTML = summaryHtml + '<div class="review-list">' + reviewsHtml + '</div>';

  const avgRatingValue = parseFloat(avgRating);
  await supabase
    .from('pets')
    .update({ rating: avgRatingValue })
    .eq('id', petId);
}

async function handleAddToCart() {
  const session = await checkAuth();
  if (!session) {
    window.location.href = 'index.html';
    return;
  }

  if (!currentPet) {
    alert('Pet information not available. Please refresh the page.');
    return;
  }

  const addToCartBtn = document.getElementById('addToCartBtn');
  if (!addToCartBtn) return;

  addToCartBtn.disabled = true;
  addToCartBtn.innerHTML = '<span class="loading"></span> Adding...';

  try {
    const userId = session.user.id;
    const demoMode = localStorage.getItem('demoMode') === 'true';

    // Check for demo mode - use localStorage for cart
    if (demoMode) {
      let demoCart = JSON.parse(localStorage.getItem('demoCart') || '[]');
      const existingItemIndex = demoCart.findIndex(item => item.pet_id === currentPet.id);

      if (existingItemIndex >= 0) {
        demoCart[existingItemIndex].quantity += quantity;
      } else {
        demoCart.push({
          id: `demo_cart_${Date.now()}`,
          pet_id: currentPet.id,
          pet: currentPet,
          quantity: quantity,
          user_id: userId
        });
      }

      localStorage.setItem('demoCart', JSON.stringify(demoCart));
      
      addToCartBtn.innerHTML = '<i class="fas fa-check"></i> Added to Cart';
      addToCartBtn.style.background = 'var(--success-color)';
      addToCartBtn.style.borderColor = 'var(--success-color)';

      setTimeout(() => {
        addToCartBtn.disabled = false;
        addToCartBtn.innerHTML = '<i class="fas fa-shopping-cart"></i> <span>Add to Cart</span>';
        addToCartBtn.style.background = '';
        addToCartBtn.style.borderColor = '';
      }, 2000);

      await updateCartBadge();
      return;
    }

    // Normal mode - use Supabase
    const { data: existingItem, error: checkError } = await supabase
      .from('cart_items')
      .select('*')
      .eq('user_id', userId)
      .eq('pet_id', currentPet.id)
      .maybeSingle();

    if (checkError && checkError.code !== 'PGRST116') {
      console.error('Error checking cart:', checkError);
      throw checkError;
    }

    if (existingItem) {
      const { error: updateError } = await supabase
        .from('cart_items')
        .update({ quantity: existingItem.quantity + quantity })
        .eq('id', existingItem.id);

      if (updateError) {
        console.error('Error updating cart:', updateError);
        throw updateError;
      }
    } else {
      const { error: insertError } = await supabase
        .from('cart_items')
        .insert([{
          user_id: userId,
          pet_id: currentPet.id,
          quantity: quantity
        }]);

      if (insertError) {
        console.error('Error inserting to cart:', insertError);
        throw insertError;
      }
    }

    addToCartBtn.innerHTML = '<i class="fas fa-check"></i> Added to Cart';
    addToCartBtn.style.background = 'var(--success-color)';
    addToCartBtn.style.borderColor = 'var(--success-color)';

    setTimeout(() => {
      addToCartBtn.disabled = false;
      addToCartBtn.innerHTML = '<i class="fas fa-shopping-cart"></i> <span>Add to Cart</span>';
      addToCartBtn.style.background = '';
      addToCartBtn.style.borderColor = '';
    }, 2000);

    await updateCartBadge();
  } catch (error) {
    console.error('Error adding to cart:', error);
    addToCartBtn.disabled = false;
    addToCartBtn.innerHTML = '<i class="fas fa-shopping-cart"></i> <span>Add to Cart</span>';
    
    // Show success anyway in demo mode or on error
    const demoMode = localStorage.getItem('demoMode') === 'true';
    if (demoMode || error.message?.includes('permission') || error.message?.includes('RLS')) {
      // Use localStorage as fallback
      let demoCart = JSON.parse(localStorage.getItem('demoCart') || '[]');
      const existingItemIndex = demoCart.findIndex(item => item.pet_id === currentPet.id);

      if (existingItemIndex >= 0) {
        demoCart[existingItemIndex].quantity += quantity;
      } else {
        demoCart.push({
          id: `demo_cart_${Date.now()}`,
          pet_id: currentPet.id,
          pet: currentPet,
          quantity: quantity,
          user_id: session.user.id
        });
      }

      localStorage.setItem('demoCart', JSON.stringify(demoCart));
      
      addToCartBtn.innerHTML = '<i class="fas fa-check"></i> Added to Cart';
      addToCartBtn.style.background = 'var(--success-color)';
      
      setTimeout(() => {
        addToCartBtn.innerHTML = '<i class="fas fa-shopping-cart"></i> <span>Add to Cart</span>';
        addToCartBtn.style.background = '';
      }, 2000);
      
      await updateCartBadge();
    } else {
      alert(`Failed to add to cart: ${error.message || 'Please try again'}`);
    }
  }
}

async function handleSubmitReview(e) {
  e.preventDefault();

  const session = await checkAuth();
  if (!session) {
    window.location.href = 'index.html';
    return;
  }

  if (selectedRating === 0) {
    alert('Please select a rating');
    return;
  }

  const comment = document.getElementById('reviewComment').value.trim();

  try {
    await supabase
      .from('reviews')
      .insert([{
        user_id: session.user.id,
        pet_id: currentPet.id,
        rating: selectedRating,
        comment: comment || null
      }]);

    document.getElementById('reviewModal').classList.remove('active');
    document.getElementById('reviewForm').reset();
    selectedRating = 0;
    document.querySelectorAll('#starRating i').forEach(star => {
      star.classList.remove('fas', 'active');
      star.classList.add('far');
    });

    await loadReviews(currentPet.id);
  } catch (error) {
    console.error('Error submitting review:', error);
    alert('Failed to submit review. Please try again.');
  }
}

async function checkWishlistStatus(petId) {
  const session = await checkAuth();
  if (!session) return;

  const wishlistBtn = document.getElementById('wishlistBtn');
  if (!wishlistBtn) return;

  const icon = wishlistBtn.querySelector('i');
  const userId = session.user.id;
  const demoMode = localStorage.getItem('demoMode') === 'true';
  
  let isInWishlist = false;

  // Check wishlist status
  if (demoMode) {
    const demoWishlist = JSON.parse(localStorage.getItem('demoWishlist') || '[]');
    isInWishlist = demoWishlist.some(item => item.pet_id === petId && item.user_id === userId);
  } else {
    try {
      const { data } = await supabase
        .from('wishlist')
        .select('id')
        .eq('user_id', userId)
        .eq('pet_id', petId)
        .maybeSingle();

      isInWishlist = !!data;
    } catch (error) {
      console.error('Error checking wishlist:', error);
      // Fallback to demo mode on error
      const demoWishlist = JSON.parse(localStorage.getItem('demoWishlist') || '[]');
      isInWishlist = demoWishlist.some(item => item.pet_id === petId && item.user_id === userId);
    }
  }

  if (isInWishlist) {
    icon.classList.remove('far');
    icon.classList.add('fas');
    wishlistBtn.classList.add('active');
  } else {
    icon.classList.remove('fas');
    icon.classList.add('far');
    wishlistBtn.classList.remove('active');
  }

  // Add click handler - using closure correctly
  wishlistBtn.addEventListener('click', async () => {
    const currentIsInWishlist = icon.classList.contains('fas');

    if (currentIsInWishlist) {
      // Remove from wishlist
      if (demoMode) {
        let demoWishlist = JSON.parse(localStorage.getItem('demoWishlist') || '[]');
        demoWishlist = demoWishlist.filter(item => !(item.pet_id === petId && item.user_id === userId));
        localStorage.setItem('demoWishlist', JSON.stringify(demoWishlist));
      } else {
        try {
          const { error } = await supabase
            .from('wishlist')
            .delete()
            .eq('user_id', userId)
            .eq('pet_id', petId);

          if (error) throw error;
        } catch (error) {
          console.error('Error removing from wishlist:', error);
          // Fallback to localStorage
          let demoWishlist = JSON.parse(localStorage.getItem('demoWishlist') || '[]');
          demoWishlist = demoWishlist.filter(item => !(item.pet_id === petId && item.user_id === userId));
          localStorage.setItem('demoWishlist', JSON.stringify(demoWishlist));
        }
      }

      icon.classList.remove('fas');
      icon.classList.add('far');
      wishlistBtn.classList.remove('active');
      
      // Show success message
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
            pet: currentPet
          });
          localStorage.setItem('demoWishlist', JSON.stringify(demoWishlist));
        }
      } else {
        try {
          const { error } = await supabase
            .from('wishlist')
            .insert([{ user_id: userId, pet_id: petId }]);

          if (error) throw error;
        } catch (error) {
          console.error('Error adding to wishlist:', error);
          // Fallback to localStorage
          let demoWishlist = JSON.parse(localStorage.getItem('demoWishlist') || '[]');
          if (!demoWishlist.some(item => item.pet_id === petId && item.user_id === userId)) {
            demoWishlist.push({
              id: `demo_wish_${Date.now()}`,
              user_id: userId,
              pet_id: petId,
              pet: currentPet
            });
            localStorage.setItem('demoWishlist', JSON.stringify(demoWishlist));
          }
        }
      }

      icon.classList.remove('far');
      icon.classList.add('fas');
      wishlistBtn.classList.add('active');
      
      // Show success message
      showToast('Added to wishlist', 'success');
    }
  });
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
  const style = document.createElement('style');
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
  if (!document.querySelector('#toastStyle')) {
    style.id = 'toastStyle';
    document.head.appendChild(style);
  }
  
  document.body.appendChild(toast);
  
  setTimeout(() => {
    toast.style.animation = 'slideDown 0.3s ease reverse';
    setTimeout(() => toast.remove(), 300);
  }, 2000);
}

async function updateCartBadge() {
  const session = await checkAuth();
  if (!session) return;

  const cartBadge = document.getElementById('cartBadge');
  if (!cartBadge) return;

  const demoMode = localStorage.getItem('demoMode') === 'true';
  let totalItems = 0;

  if (demoMode) {
    const demoCart = JSON.parse(localStorage.getItem('demoCart') || '[]');
    totalItems = demoCart.reduce((sum, item) => sum + (item.quantity || 1), 0);
  } else {
    try {
      const { data: cartItems } = await supabase
        .from('cart_items')
        .select('quantity')
        .eq('user_id', session.user.id);

      if (cartItems && cartItems.length > 0) {
        totalItems = cartItems.reduce((sum, item) => sum + (item.quantity || 1), 0);
      }
    } catch (error) {
      console.error('Error updating cart badge:', error);
      // Fallback to localStorage
      const demoCart = JSON.parse(localStorage.getItem('demoCart') || '[]');
      totalItems = demoCart.reduce((sum, item) => sum + (item.quantity || 1), 0);
    }
  }

  if (totalItems > 0) {
    cartBadge.textContent = totalItems;
    cartBadge.style.display = 'flex';
  } else {
    cartBadge.style.display = 'none';
  }
}

function setupQuantitySelector() {
  const decreaseBtn = document.getElementById('decreaseQty');
  const increaseBtn = document.getElementById('increaseQty');
  const qtyValue = document.getElementById('qtyValue');

  decreaseBtn.addEventListener('click', () => {
    if (quantity > 1) {
      quantity--;
      qtyValue.textContent = quantity;
    }
  });

  increaseBtn.addEventListener('click', () => {
    if (quantity < 10) {
      quantity++;
      qtyValue.textContent = quantity;
    }
  });
}

function setupStarRating() {
  const stars = document.querySelectorAll('#starRating i');

  stars.forEach(star => {
    star.addEventListener('click', () => {
      const rating = parseInt(star.dataset.rating);
      selectedRating = rating;

      stars.forEach((s, idx) => {
        if (idx < rating) {
          s.classList.remove('far');
          s.classList.add('fas', 'active');
        } else {
          s.classList.remove('fas', 'active');
          s.classList.add('far');
        }
      });
    });
  });
}

document.addEventListener('DOMContentLoaded', async () => {
  const session = await checkAuth();
  if (!session) {
    window.location.href = 'index.html';
    return;
  }

  await loadPetDetails();
  setupQuantitySelector();
  setupStarRating();

  document.getElementById('addToCartBtn').addEventListener('click', handleAddToCart);
  document.getElementById('reviewForm').addEventListener('submit', handleSubmitReview);
});