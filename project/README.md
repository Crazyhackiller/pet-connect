# 🐾 PetConnect - Pet Marketplace Platform

A modern, responsive pet marketplace website built with HTML, CSS, and Vanilla JavaScript. Find, buy, sell, and adopt pets with ease!

## Features

### Authentication
- **Login & Registration**: Email or phone-based authentication
- **Secure Password**: SHA-256 hashed passwords
- **Remember Me**: Stay logged in option

### Home Dashboard
- **Smart Search**: Global search across pets, shops, and services
- **Location-Based**: Auto-detect user location for nearby results
- **Categories**: Browse by Birds, Animals, Doctors, Toys, Learning
- **Trending Pets**: Featured and trending pet listings
- **Offer Banners**: Auto-sliding promotional carousel

### Pet Listings
- **Detailed Views**: Image galleries, descriptions, ratings
- **Reviews & Ratings**: User-generated reviews
- **Seller Information**: Contact and profile details
- **Wishlist**: Save favorite pets
- **Add to Cart**: Purchase multiple pets

### Shopping Cart
- **Dynamic Cart**: Add, remove, update quantities
- **Price Calculation**: Automatic subtotal, delivery, and total
- **Empty Cart Alert**: Promotional popup for empty carts
- **Checkout**: Complete purchase flow

### Sell & Donate
- **List Pets**: Sell or donate your pets
- **Rich Details**: Images, description, pricing
- **Category Selection**: Organize by pet type
- **Status Tracking**: Monitor your listings

### Refer & Earn
- **Referral System**: Unique referral codes
- **Coin Rewards**: Earn 50 coins per successful referral
- **Social Sharing**: WhatsApp, Facebook, Twitter integration
- **Referral History**: Track your earnings

### Account Management
- **Profile Dashboard**: View stats and information
- **Order History**: Track all purchases
- **My Listings**: Manage your pet listings
- **Wishlist**: Quick access to favorites
- **Logout**: Secure sign out

### Nearby Services
- **Pet Shops**: Find nearby pet stores
- **Veterinary Clinics**: Locate vets and doctors
- **Toy Stores**: Shop for pet toys
- **Grooming Centers**: Pet care services
- **Learning Centers**: Training facilities

### Extra Features
- **Dark Mode**: Toggle between light and dark themes
- **Responsive Design**: Mobile-first, works on all devices
- **Smooth Animations**: Polished transitions and effects
- **Real-time Updates**: Live cart badge and notifications
- **Distance Calculation**: Show distance from user location

## Tech Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript (ES6+)
- **Backend**: Supabase (PostgreSQL, Auth, Realtime)
- **Build Tool**: Vite
- **Styling**: Custom CSS with CSS Variables
- **Icons**: Font Awesome 6
- **Images**: Pexels API

## Database Schema

### Tables
- **users**: User accounts and profiles
- **pets**: Pet listings and details
- **shops**: Service providers and stores
- **cart_items**: Shopping cart contents
- **orders**: Purchase history
- **referrals**: Referral tracking
- **reviews**: Pet ratings and reviews
- **wishlist**: Favorite pets

## Getting Started

### Prerequisites
- Node.js 18+ installed
- Supabase account (automatically configured)

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start development server:
```bash
npm run dev
```

3. Build for production:
```bash
npm run build
```

## Usage

### Demo Account
- **Email**: demo@petconnect.com
- **Password**: password

### Creating a New Account
1. Navigate to registration page
2. Choose email or phone registration
3. Fill in your details
4. Optional: Enter a referral code to earn coins
5. Click "Create Account"

### Browsing Pets
1. Use the search bar to find specific pets
2. Click category icons to filter by type
3. Enable location to see nearby pets
4. Click on any pet card for detailed view

### Making a Purchase
1. Browse and select a pet
2. Adjust quantity if needed
3. Click "Add to Cart"
4. Navigate to cart
5. Review items and click "Proceed to Checkout"

### Selling/Donating Pets
1. Click "SELL YOUR PET" or "DONATE YOUR PET"
2. Fill in pet details
3. Add image URLs (comma-separated)
4. Submit listing

### Referring Friends
1. Go to "Refer & Earn" page
2. Copy your unique referral code
3. Share via WhatsApp, Facebook, or Twitter
4. Earn 50 coins when friends sign up

## Project Structure

```
petconnect/
├── index.html              # Login page
├── register.html           # Registration page
├── home.html              # Main dashboard
├── pet-details.html       # Pet detail view
├── cart.html              # Shopping cart
├── sell-pet.html          # List pets
├── refer-earn.html        # Referral program
├── account.html           # User account
├── styles/
│   ├── main.css           # Global styles
│   ├── pet-details.css    # Pet page styles
│   ├── cart.css           # Cart styles
│   ├── refer.css          # Referral styles
│   └── account.css        # Account styles
├── js/
│   ├── supabase-client.js # Database config
│   ├── auth.js            # Auth utilities
│   ├── login.js           # Login logic
│   ├── register.js        # Registration logic
│   ├── home.js            # Home page logic
│   ├── pet-details.js     # Pet details logic
│   ├── cart.js            # Cart logic
│   ├── sell-pet.js        # Listing logic
│   ├── refer-earn.js      # Referral logic
│   └── account.js         # Account logic
├── package.json           # Dependencies
├── vite.config.js         # Build config
└── README.md             # Documentation
```

## Key Features Implementation

### Location Detection
- Uses browser Geolocation API
- Calculates distance using Haversine formula
- Sorts results by proximity
- Falls back to default location if denied

### Search Functionality
- Real-time filtering
- Searches name, category, description
- Instant results
- No page reload

### Dark Mode
- CSS variables for theming
- Persisted in localStorage
- Smooth transitions
- System preference detection possible

### Responsive Design
- Mobile-first approach
- Breakpoints at 768px
- Flexible grid layouts
- Touch-friendly buttons

### Security
- Row Level Security (RLS) enabled
- Password hashing (SHA-256)
- Auth state validation
- Protected routes

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Performance

- Lazy loading images
- Optimized queries
- Minimal dependencies
- Fast page loads

## Future Enhancements

- [ ] Payment gateway integration
- [ ] Real-time chat with sellers
- [ ] Advanced filters (price, breed, age range)
- [ ] Pet insurance options
- [ ] Delivery tracking
- [ ] Multilingual support
- [ ] Push notifications
- [ ] Video calls for consultations
- [ ] Pet health records
- [ ] Community forum

## Contributing

This is a demo project. Feel free to fork and customize!

## License

MIT License - Feel free to use for personal or commercial projects.

## Contact

For questions or support, please contact the development team.

---

Made with ❤️ for pet lovers everywhere! 🐾