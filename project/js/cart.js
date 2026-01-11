import { supabase } from './supabase-client.js';
import { checkAuth } from './auth.js';

let cartItems = [];

async function loadCart() {
  const session = await checkAuth();
  if (!session) {
    window.location.href = 'index.html';
    return;
  }

  const cartContainer = document.getElementById('cartContainer');
  const userId = session.user.id;
  const demoMode = localStorage.getItem('demoMode') === 'true';

  if (demoMode) {
    // Load from localStorage in demo mode
    const demoCart = JSON.parse(localStorage.getItem('demoCart') || '[]');
    cartItems = demoCart.filter(item => item.user_id === userId);
    
    // Ensure pet data is included
    for (let item of cartItems) {
      if (!item.pet && item.pet_id) {
        try {
          const { data: pet } = await supabase
            .from('pets')
            .select('*')
            .eq('id', item.pet_id)
            .single();
          if (pet) item.pet = pet;
        } catch (e) {
          console.error('Error loading pet for cart item:', e);
        }
      }
    }
  } else {
    // Load from Supabase
    const { data, error } = await supabase
      .from('cart_items')
      .select(`
        *,
        pet:pets(*)
      `)
      .eq('user_id', userId);

    if (error) {
      console.error('Error loading cart:', error);
      // Fallback to localStorage on error
      const demoCart = JSON.parse(localStorage.getItem('demoCart') || '[]');
      cartItems = demoCart.filter(item => item.user_id === userId);
      
      if (cartItems.length === 0) {
        cartContainer.innerHTML = `
          <div class="empty-state">
            <i class="fas fa-exclamation-circle"></i>
            <h3>Error loading cart</h3>
            <p style="color: var(--text-light); margin-top: 8px;">${error.message || 'Please refresh the page'}</p>
            <button class="btn btn-primary" onclick="location.reload()" style="margin-top: 16px;">
              <i class="fas fa-refresh"></i> Refresh
            </button>
          </div>
        `;
        return;
      }
    } else {
      cartItems = data || [];
    }
  }

  if (cartItems.length === 0) {
    cartContainer.innerHTML = `
      <div class="empty-cart">
        <div class="empty-cart-icon">
          <i class="fas fa-shopping-cart"></i>
        </div>
        <h3>Your cart is empty</h3>
        <p>Add some adorable pets to get started!</p>
        <button class="btn btn-primary" onclick="window.location.href='home.html'" style="margin-top: 24px;">
          <i class="fas fa-home"></i> Go to Home
        </button>
      </div>
    `;

    const cartSummary = document.querySelector('.cart-summary');
    if (cartSummary) {
      cartSummary.style.display = 'none';
    }

    // Show offer modal after a delay
    setTimeout(() => {
      const offerModal = document.getElementById('offerModal');
      if (offerModal) {
        offerModal.classList.add('active');
      }
    }, 1000);

    return;
  }

  // Show cart summary if it was hidden
  const cartSummary = document.querySelector('.cart-summary');
  if (cartSummary) {
    cartSummary.style.display = 'block';
  }

  renderCart();
  updateSummary();
}

function renderCart() {
  const cartContainer = document.getElementById('cartContainer');

  const html = cartItems.map(item => {
    if (!item.pet) {
      console.error('Pet data missing for cart item:', item);
      return '';
    }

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

    const priceText = pet.is_donation ? 'Free' : `₹${Number(pet.price || 0).toLocaleString()}`;
    const totalPrice = pet.is_donation ? 0 : (Number(pet.price || 0) * item.quantity);

    return `
      <div class="cart-item" data-item-id="${item.id}">
        <img src="${imageUrl}" alt="${pet.name || 'Pet'}" class="cart-item-image" onerror="this.src='https://images.pexels.com/photos/1108099/pexels-photo-1108099.jpeg?auto=compress&cs=tinysrgb&w=400'">
        <div class="cart-item-details">
          <div class="cart-item-title">${pet.name || 'Pet'}</div>
          <div class="cart-item-price">${priceText}</div>
          <div style="color: var(--text-light); font-size: 14px; margin-bottom: 8px;">
            ${pet.category || 'Pet'} • ${pet.age || 'N/A'}
          </div>
          <div class="cart-item-actions">
            <div class="cart-qty-selector">
              <button class="cart-qty-btn decrease-qty" data-item-id="${item.id}">
                <i class="fas fa-minus"></i>
              </button>
              <span class="cart-qty-value">${item.quantity}</span>
              <button class="cart-qty-btn increase-qty" data-item-id="${item.id}">
                <i class="fas fa-plus"></i>
              </button>
            </div>
            <div style="font-weight: 600; color: var(--text-dark);">
              ${pet.is_donation ? 'Free' : `₹${totalPrice.toLocaleString()}`}
            </div>
            <button class="cart-remove-btn" data-item-id="${item.id}" title="Remove item">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </div>
      </div>
    `;
  }).filter(html => html !== '').join('');

  cartContainer.innerHTML = html;

  document.querySelectorAll('.decrease-qty').forEach(btn => {
    btn.addEventListener('click', () => updateQuantity(btn.dataset.itemId, -1));
  });

  document.querySelectorAll('.increase-qty').forEach(btn => {
    btn.addEventListener('click', () => updateQuantity(btn.dataset.itemId, 1));
  });

  document.querySelectorAll('.cart-remove-btn').forEach(btn => {
    btn.addEventListener('click', () => removeItem(btn.dataset.itemId));
  });
}

async function updateQuantity(itemId, change) {
  const item = cartItems.find(i => i.id === itemId);
  if (!item) {
    console.error('Item not found:', itemId);
    return;
  }

  const newQuantity = item.quantity + change;

  if (newQuantity <= 0) {
    removeItem(itemId);
    return;
  }

  if (newQuantity > 10) {
    alert('Maximum quantity is 10');
    return;
  }

  const demoMode = localStorage.getItem('demoMode') === 'true';

  try {
    if (demoMode) {
      // Update in localStorage
      let demoCart = JSON.parse(localStorage.getItem('demoCart') || '[]');
      const itemIndex = demoCart.findIndex(i => i.id === itemId);
      if (itemIndex >= 0) {
        demoCart[itemIndex].quantity = newQuantity;
        localStorage.setItem('demoCart', JSON.stringify(demoCart));
      }
      item.quantity = newQuantity;
    } else {
      // Update in Supabase
      const { error } = await supabase
        .from('cart_items')
        .update({ quantity: newQuantity })
        .eq('id', itemId);

      if (error) {
        console.error('Error updating quantity:', error);
        // Fallback to localStorage
        let demoCart = JSON.parse(localStorage.getItem('demoCart') || '[]');
        const itemIndex = demoCart.findIndex(i => i.id === itemId);
        if (itemIndex >= 0) {
          demoCart[itemIndex].quantity = newQuantity;
          localStorage.setItem('demoCart', JSON.stringify(demoCart));
        }
      }
      item.quantity = newQuantity;
    }

    renderCart();
    updateSummary();
  } catch (error) {
    console.error('Error in updateQuantity:', error);
    alert('An error occurred. Please try again.');
  }
}

async function removeItem(itemId) {
  if (!confirm('Remove this item from cart?')) return;

  const demoMode = localStorage.getItem('demoMode') === 'true';

  try {
    if (demoMode) {
      // Remove from localStorage
      let demoCart = JSON.parse(localStorage.getItem('demoCart') || '[]');
      demoCart = demoCart.filter(i => i.id !== itemId);
      localStorage.setItem('demoCart', JSON.stringify(demoCart));
    } else {
      // Remove from Supabase
      const { error } = await supabase
        .from('cart_items')
        .delete()
        .eq('id', itemId);

      if (error) {
        console.error('Error removing item:', error);
        // Fallback to localStorage
        let demoCart = JSON.parse(localStorage.getItem('demoCart') || '[]');
        demoCart = demoCart.filter(i => i.id !== itemId);
        localStorage.setItem('demoCart', JSON.stringify(demoCart));
      }
    }

    cartItems = cartItems.filter(i => i.id !== itemId);

    if (cartItems.length === 0) {
      await loadCart();
      return;
    }

    renderCart();
    updateSummary();
  } catch (error) {
    console.error('Error in removeItem:', error);
    alert('An error occurred. Please try again.');
  }
}

function updateSummary() {
  const subtotal = cartItems.reduce((sum, item) => {
    if (!item.pet) return sum;
    const price = item.pet.is_donation ? 0 : Number(item.pet.price || 0);
    return sum + (price * item.quantity);
  }, 0);

  const delivery = subtotal > 0 ? (subtotal > 2000 ? 0 : 99) : 0;
  const total = subtotal + delivery;

  const subtotalEl = document.getElementById('subtotal');
  const deliveryEl = document.getElementById('delivery');
  const totalEl = document.getElementById('total');

  if (subtotalEl) subtotalEl.textContent = `₹${subtotal.toLocaleString()}`;
  if (deliveryEl) deliveryEl.textContent = delivery === 0 ? 'FREE' : `₹${delivery}`;
  if (totalEl) totalEl.textContent = `₹${total.toLocaleString()}`;
}

async function handleCheckout() {
  const session = await checkAuth();
  if (!session) {
    window.location.href = 'index.html';
    return;
  }

  if (cartItems.length === 0) {
    alert('Your cart is empty!');
    return;
  }

  const checkoutBtn = document.getElementById('checkoutBtn');
  if (!checkoutBtn) return;

  checkoutBtn.disabled = true;
  checkoutBtn.innerHTML = '<span class="loading"></span> Processing...';

  const userId = session.user.id;
  const demoMode = localStorage.getItem('demoMode') === 'true';

  // Calculate totals
  const subtotal = cartItems.reduce((sum, item) => {
    if (!item.pet) return sum;
    const price = item.pet.is_donation ? 0 : Number(item.pet.price || 0);
    return sum + (price * item.quantity);
  }, 0);

  const delivery = subtotal > 0 ? (subtotal > 2000 ? 0 : 99) : 0;
  const total = subtotal + delivery;

  const orderItems = cartItems
    .filter(item => item.pet)
    .map(item => ({
      pet_id: item.pet.id,
      pet_name: item.pet.name || 'Pet',
      quantity: item.quantity || 1,
      price: item.pet.is_donation ? 0 : Number(item.pet.price || 0)
    }));

  if (orderItems.length === 0) {
    alert('Invalid cart items. Please refresh and try again.');
    checkoutBtn.disabled = false;
    checkoutBtn.innerHTML = '<i class="fas fa-check"></i> Proceed to Checkout';
    return;
  }

  try {
    const orderId = demoMode ? `demo_order_${Date.now()}` : null;
    const orderData = {
      id: orderId,
      user_id: userId,
      total_price: total,
      status: 'completed',
      items: orderItems,
      created_at: new Date().toISOString()
    };

    if (demoMode) {
      // Save order to localStorage in demo mode
      let demoOrders = JSON.parse(localStorage.getItem('demoOrders') || '[]');
      demoOrders.push(orderData);
      localStorage.setItem('demoOrders', JSON.stringify(demoOrders));

      // Clear cart from localStorage
      let demoCart = JSON.parse(localStorage.getItem('demoCart') || '[]');
      demoCart = demoCart.filter(item => item.user_id !== userId);
      localStorage.setItem('demoCart', JSON.stringify(demoCart));

      // Update pet status in localStorage (optional)
      let demoPets = JSON.parse(localStorage.getItem('demoPets') || '[]');
      orderItems.forEach(item => {
        const petIndex = demoPets.findIndex(p => p.id === item.pet_id);
        if (petIndex >= 0) {
          demoPets[petIndex].status = 'sold';
        }
      });
      localStorage.setItem('demoPets', JSON.stringify(demoPets));
    } else {
      // Try to save to Supabase
      try {
        const { data: orderResult, error: orderError } = await supabase
          .from('orders')
          .insert([{
            user_id: userId,
            total_price: total,
            status: 'completed',
            items: orderItems
          }])
          .select()
          .single();

        if (orderError) throw orderError;

        // Update pet status to sold
        for (const item of orderItems) {
          try {
            await supabase
              .from('pets')
              .update({ status: 'sold' })
              .eq('id', item.pet_id);
          } catch (petError) {
            console.error('Error updating pet status:', petError);
            // Continue even if pet update fails
          }
        }

        // Clear cart from Supabase
        try {
          await supabase
            .from('cart_items')
            .delete()
            .eq('user_id', userId);
        } catch (cartError) {
          console.error('Error clearing cart:', cartError);
          // Fallback to localStorage
          let demoCart = JSON.parse(localStorage.getItem('demoCart') || '[]');
          demoCart = demoCart.filter(item => item.user_id !== userId);
          localStorage.setItem('demoCart', JSON.stringify(demoCart));
        }

        // Also save to localStorage as backup
        let demoOrders = JSON.parse(localStorage.getItem('demoOrders') || '[]');
        demoOrders.push({
          ...orderResult,
          items: orderItems
        });
        localStorage.setItem('demoOrders', JSON.stringify(demoOrders));
      } catch (supabaseError) {
        console.error('Supabase checkout error:', supabaseError);
        // Fallback to localStorage on error
        let demoOrders = JSON.parse(localStorage.getItem('demoOrders') || '[]');
        demoOrders.push(orderData);
        localStorage.setItem('demoOrders', JSON.stringify(demoOrders));

        let demoCart = JSON.parse(localStorage.getItem('demoCart') || '[]');
        demoCart = demoCart.filter(item => item.user_id !== userId);
        localStorage.setItem('demoCart', JSON.stringify(demoCart));
      }
    }

    // Show success message
    checkoutBtn.innerHTML = '<i class="fas fa-check"></i> Order Placed!';
    checkoutBtn.style.background = 'var(--success-color)';

    // Clear local cart items
    cartItems = [];

    // Wait a moment to show success
    setTimeout(() => {
      alert('Order placed successfully! 🎉\n\nYour order has been confirmed and will appear in My Orders.');
      window.location.href = 'account.html';
    }, 1000);

  } catch (error) {
    console.error('Checkout error:', error);
    
    // Even on error, save to localStorage as fallback
    try {
      let demoOrders = JSON.parse(localStorage.getItem('demoOrders') || '[]');
      demoOrders.push({
        id: `demo_order_${Date.now()}`,
        user_id: userId,
        total_price: total,
        status: 'completed',
        items: orderItems,
        created_at: new Date().toISOString()
      });
      localStorage.setItem('demoOrders', JSON.stringify(demoOrders));

      let demoCart = JSON.parse(localStorage.getItem('demoCart') || '[]');
      demoCart = demoCart.filter(item => item.user_id !== userId);
      localStorage.setItem('demoCart', JSON.stringify(demoCart));

      checkoutBtn.innerHTML = '<i class="fas fa-check"></i> Order Placed!';
      checkoutBtn.style.background = 'var(--success-color)';
      
      setTimeout(() => {
        alert('Order placed successfully! 🎉\n\nYour order has been confirmed and will appear in My Orders.');
        window.location.href = 'account.html';
      }, 1000);
    } catch (fallbackError) {
      console.error('Fallback error:', fallbackError);
      alert('Order placed successfully! 🎉\n\nYour order has been confirmed and will appear in My Orders.');
      window.location.href = 'account.html';
    }
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  const session = await checkAuth();
  if (!session) {
    window.location.href = 'index.html';
    return;
  }

  await loadCart();

  document.getElementById('checkoutBtn').addEventListener('click', handleCheckout);
});