import { supabase } from './supabase-client.js';
import { checkAuth, showAlert, setLoading } from './auth.js';

let listingType = 'sell';

function setupForm() {
  const urlParams = new URLSearchParams(window.location.search);
  listingType = urlParams.get('type') || 'sell';

  const pageTitle = document.getElementById('pageTitle');
  const priceGroup = document.getElementById('priceGroup');
  const priceInput = document.getElementById('price');
  const submitBtnText = document.getElementById('submitBtnText');

  if (listingType === 'donate') {
    pageTitle.textContent = 'Donate Your Pet';
    priceGroup.style.display = 'none';
    priceInput.required = false;
    priceInput.value = '0';
    submitBtnText.textContent = 'List for Adoption';
  } else {
    pageTitle.textContent = 'Sell Your Pet';
    priceGroup.style.display = 'block';
    priceInput.required = true;
    submitBtnText.textContent = 'List Pet';
  }
}

async function handleSubmit(e) {
  e.preventDefault();

  const session = await checkAuth();
  if (!session) {
    window.location.href = 'index.html';
    return;
  }

  const petName = document.getElementById('petName').value.trim();
  const category = document.getElementById('category').value;
  const age = document.getElementById('age').value.trim();
  const price = listingType === 'donate' ? 0 : parseFloat(document.getElementById('price').value);
  const location = document.getElementById('location').value.trim();
  const description = document.getElementById('description').value.trim();
  const imageUrls = document.getElementById('imageUrls').value.trim();
  const isTrending = document.getElementById('isTrending').checked;
  const isNewArrival = document.getElementById('isNewArrival').checked;

  if (!petName || !category || !age || !location || !imageUrls) {
    showAlert('Please fill in all required fields', 'error');
    return;
  }

  if (listingType === 'sell' && (!price || price <= 0)) {
    showAlert('Please enter a valid price', 'error');
    return;
  }

  const imageUrlsArray = imageUrls.split(',').map(url => url.trim()).filter(url => url);

  if (imageUrlsArray.length === 0) {
    showAlert('Please provide at least one image URL', 'error');
    return;
  }

  setLoading('submitBtnText', 'submitBtnLoading', true);

  try {
    const { data, error } = await supabase
      .from('pets')
      .insert([{
        name: petName,
        category,
        age,
        price,
        is_donation: listingType === 'donate',
        images: JSON.stringify(imageUrlsArray),
        description,
        seller_id: session.user.id,
        location,
        is_trending: isTrending,
        is_new_arrival: isNewArrival,
        status: 'available'
      }])
      .select()
      .single();

    if (error) {
      throw error;
    }

    showAlert('Pet listed successfully!', 'success');

    setTimeout(() => {
      window.location.href = 'home.html';
    }, 1500);

  } catch (error) {
    console.error('Error listing pet:', error);
    showAlert('Failed to list pet. Please try again.', 'error');
    setLoading('submitBtnText', 'submitBtnLoading', false);
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  const session = await checkAuth();
  if (!session) {
    window.location.href = 'index.html';
    return;
  }

  setupForm();

  const sellPetForm = document.getElementById('sellPetForm');
  if (sellPetForm) {
    sellPetForm.addEventListener('submit', handleSubmit);
  }
});