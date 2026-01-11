# 🚀 Quick Start Guide

## Get Started in 3 Steps

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Development Server
The dev server will start automatically. Just wait for it to load!

### 3. Test the Application

#### Demo Login Credentials
```
Email: demo@petconnect.com
Password: password
```

Or create a new account by clicking "Register Now" on the login page.

## What You'll See

### 🏠 Home Page
- **Search**: Type in the search bar to find pets
- **Location**: Click the location button to enable location-based results
- **Categories**: Click category icons to filter (Birds, Animals, Doctors, Toys, Learning)
- **Banners**: Auto-rotating promotional offers
- **Trending Pets**: Browse available pets with prices and ratings

### 🐾 Pet Details
- **Gallery**: Multiple images with thumbnails
- **Details**: Age, category, price, location
- **Reviews**: Read and write reviews
- **Add to Cart**: Select quantity and add to cart
- **Wishlist**: Save favorites with the heart icon

### 🛒 Shopping Cart
- **Manage Items**: Adjust quantities or remove items
- **Price Summary**: Subtotal, delivery fee, and total
- **Checkout**: Complete your purchase
- **Empty Cart Alert**: Special popup when cart is empty

### 💰 Sell/Donate
- **List Pets**: Click "SELL YOUR PET" or "DONATE YOUR PET" from home
- **Details**: Fill in pet information
- **Images**: Add image URLs (comma-separated)
- **Submit**: Your listing appears immediately

### 🎁 Refer & Earn
- **Referral Code**: Your unique code displayed prominently
- **Share**: WhatsApp, Facebook, Twitter buttons
- **Earn Coins**: Get 50 coins per successful referral
- **History**: Track all your referrals

### 👤 Account Page
- **Profile**: View your information
- **Stats**: Orders, wishlist, listings count
- **Orders**: View purchase history
- **My Listings**: Manage pets you've listed
- **Wishlist**: Quick access to favorites
- **Logout**: Sign out securely

## Key Features to Try

### 1. Search & Filter
- Type "golden" in search bar
- Click "Animals" category
- Click on any pet card

### 2. Location-Based Results
- Click location button in header
- Allow location access
- See distances from your location

### 3. Add to Cart
- Open any pet details
- Adjust quantity
- Click "Add to Cart"
- See cart badge update

### 4. Dark Mode
- Click moon/sun icon in header
- Theme persists across sessions

### 5. Referral System
- Go to Refer & Earn page
- Copy your code
- Share via social media
- Friend uses code during registration
- Earn 50 coins instantly

## Sample Data

The database comes pre-populated with:
- ✅ 10 sample pets (dogs, cats, birds)
- ✅ 8 service providers (shops, vets, groomers)
- ✅ 1 demo user account
- ✅ Various categories and types

## Testing Scenarios

### Test Purchase Flow
1. Login with demo account
2. Browse pets on home page
3. Click a pet to view details
4. Add to cart with quantity
5. Go to cart
6. Click "Proceed to Checkout"
7. View order in Account page

### Test Listing Flow
1. Click "SELL YOUR PET"
2. Fill in all details
3. Add image URLs:
   ```
   https://images.pexels.com/photos/1108099/pexels-photo-1108099.jpeg
   ```
4. Submit listing
5. See it appear on home page
6. View in "My Listings" on account page

### Test Referral Flow
1. Go to Refer & Earn
2. Copy referral code
3. Logout
4. Register new account
5. Enter referral code during registration
6. Login with original account
7. Check increased coin balance

## Troubleshooting

### Can't Login?
- Use demo credentials: demo@petconnect.com / password
- Or create a new account

### No Pets Showing?
- Sample data should be pre-loaded
- Try refreshing the page
- Check console for errors

### Location Not Working?
- Click "Allow" when prompted
- If denied, it uses default Bangalore location
- Works in Chrome, Firefox, Safari

### Build Errors?
```bash
# Clean install
rm -rf node_modules
npm install
npm run build
```

## Tips & Tricks

1. **Quick Navigation**: Use the bottom navigation bar on all pages
2. **Cart Badge**: Shows total items in cart in real-time
3. **Wishlist**: Heart icon on pet cards - red means favorited
4. **Filters**: Category icons filter instantly, no page reload
5. **Reviews**: Write reviews after viewing pet details
6. **Trending**: Marked pets appear first in searches
7. **Distance**: Enable location to see nearest pets/services
8. **Mobile**: Fully responsive - try on phone browser

## Next Steps

After exploring the basic features:
1. Try creating multiple pet listings
2. Test the wishlist feature
3. Write reviews on pets
4. Experiment with dark mode
5. Test on mobile device
6. Share referral code with friends

## Support

Check the main README.md for:
- Full feature documentation
- Technical architecture
- Database schema
- Future enhancements

---

Happy exploring! 🐾 Enjoy PetConnect!