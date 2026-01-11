/*
  # Pet Marketplace Database Schema

  1. New Tables
    - `users`
      - `id` (uuid, primary key)
      - `email` (text, unique, nullable)
      - `phone` (text, unique, nullable)
      - `name` (text)
      - `password_hash` (text)
      - `profile_picture` (text, nullable)
      - `referral_code` (text, unique)
      - `coins` (integer, default 0)
      - `created_at` (timestamp)
    
    - `pets`
      - `id` (uuid, primary key)
      - `name` (text)
      - `category` (text) - Birds, Animals, etc.
      - `age` (text)
      - `price` (decimal)
      - `is_donation` (boolean, default false)
      - `images` (jsonb) - array of image URLs
      - `description` (text)
      - `seller_id` (uuid, foreign key to users)
      - `location` (text)
      - `latitude` (decimal, nullable)
      - `longitude` (decimal, nullable)
      - `rating` (decimal, default 0)
      - `views` (integer, default 0)
      - `is_trending` (boolean, default false)
      - `is_new_arrival` (boolean, default false)
      - `status` (text, default 'available') - available, sold, donated
      - `created_at` (timestamp)
    
    - `shops`
      - `id` (uuid, primary key)
      - `name` (text)
      - `type` (text) - pet_shop, veterinary, toy_store, grooming, learning
      - `location` (text)
      - `latitude` (decimal)
      - `longitude` (decimal)
      - `rating` (decimal, default 0)
      - `is_open` (boolean, default true)
      - `phone` (text)
      - `image` (text, nullable)
      - `created_at` (timestamp)
    
    - `cart_items`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to users)
      - `pet_id` (uuid, foreign key to pets)
      - `quantity` (integer, default 1)
      - `created_at` (timestamp)
    
    - `orders`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to users)
      - `total_price` (decimal)
      - `status` (text, default 'pending') - pending, completed, cancelled
      - `items` (jsonb) - array of order items
      - `created_at` (timestamp)
    
    - `referrals`
      - `id` (uuid, primary key)
      - `referrer_id` (uuid, foreign key to users)
      - `referred_user_id` (uuid, foreign key to users, nullable)
      - `referral_code` (text)
      - `coins_earned` (integer, default 50)
      - `status` (text, default 'pending') - pending, completed
      - `created_at` (timestamp)
    
    - `reviews`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to users)
      - `pet_id` (uuid, foreign key to pets)
      - `rating` (integer) - 1 to 5
      - `comment` (text, nullable)
      - `created_at` (timestamp)
    
    - `wishlist`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to users)
      - `pet_id` (uuid, foreign key to pets)
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to manage their own data
    - Public read access for pets and shops
    - Restricted write access based on ownership
*/

-- Create users table
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE,
  phone text UNIQUE,
  name text NOT NULL,
  password_hash text NOT NULL,
  profile_picture text,
  referral_code text UNIQUE NOT NULL DEFAULT substring(md5(random()::text) from 1 for 8),
  coins integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  CONSTRAINT email_or_phone_required CHECK (email IS NOT NULL OR phone IS NOT NULL)
);

-- Create pets table
CREATE TABLE IF NOT EXISTS pets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category text NOT NULL,
  age text NOT NULL,
  price decimal(10,2) NOT NULL DEFAULT 0,
  is_donation boolean DEFAULT false,
  images jsonb DEFAULT '[]'::jsonb,
  description text,
  seller_id uuid REFERENCES users(id) ON DELETE CASCADE,
  location text NOT NULL,
  latitude decimal(10,6),
  longitude decimal(10,6),
  rating decimal(2,1) DEFAULT 0,
  views integer DEFAULT 0,
  is_trending boolean DEFAULT false,
  is_new_arrival boolean DEFAULT false,
  status text DEFAULT 'available',
  created_at timestamptz DEFAULT now()
);

-- Create shops table
CREATE TABLE IF NOT EXISTS shops (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  type text NOT NULL,
  location text NOT NULL,
  latitude decimal(10,6) NOT NULL,
  longitude decimal(10,6) NOT NULL,
  rating decimal(2,1) DEFAULT 0,
  is_open boolean DEFAULT true,
  phone text,
  image text,
  created_at timestamptz DEFAULT now()
);

-- Create cart_items table
CREATE TABLE IF NOT EXISTS cart_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  pet_id uuid REFERENCES pets(id) ON DELETE CASCADE NOT NULL,
  quantity integer DEFAULT 1,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, pet_id)
);

-- Create orders table
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  total_price decimal(10,2) NOT NULL,
  status text DEFAULT 'pending',
  items jsonb DEFAULT '[]'::jsonb,
  created_at timestamptz DEFAULT now()
);

-- Create referrals table
CREATE TABLE IF NOT EXISTS referrals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  referrer_id uuid REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  referred_user_id uuid REFERENCES users(id) ON DELETE SET NULL,
  referral_code text NOT NULL,
  coins_earned integer DEFAULT 50,
  status text DEFAULT 'pending',
  created_at timestamptz DEFAULT now()
);

-- Create reviews table
CREATE TABLE IF NOT EXISTS reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  pet_id uuid REFERENCES pets(id) ON DELETE CASCADE NOT NULL,
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment text,
  created_at timestamptz DEFAULT now()
);

-- Create wishlist table
CREATE TABLE IF NOT EXISTS wishlist (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  pet_id uuid REFERENCES pets(id) ON DELETE CASCADE NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, pet_id)
);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE pets ENABLE ROW LEVEL SECURITY;
ALTER TABLE shops ENABLE ROW LEVEL SECURITY;
ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE referrals ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE wishlist ENABLE ROW LEVEL SECURITY;

-- Users policies
CREATE POLICY "Users can view all users"
  ON users FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can update own profile"
  ON users FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Pets policies (public read, owner write)
CREATE POLICY "Anyone can view available pets"
  ON pets FOR SELECT
  USING (true);

CREATE POLICY "Users can insert own pets"
  ON pets FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = seller_id);

CREATE POLICY "Users can update own pets"
  ON pets FOR UPDATE
  TO authenticated
  USING (auth.uid() = seller_id)
  WITH CHECK (auth.uid() = seller_id);

CREATE POLICY "Users can delete own pets"
  ON pets FOR DELETE
  TO authenticated
  USING (auth.uid() = seller_id);

-- Shops policies (public read)
CREATE POLICY "Anyone can view shops"
  ON shops FOR SELECT
  USING (true);

-- Cart policies
CREATE POLICY "Users can view own cart"
  ON cart_items FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert into own cart"
  ON cart_items FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own cart"
  ON cart_items FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete from own cart"
  ON cart_items FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Orders policies
CREATE POLICY "Users can view own orders"
  ON orders FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own orders"
  ON orders FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Referrals policies
CREATE POLICY "Users can view own referrals"
  ON referrals FOR SELECT
  TO authenticated
  USING (auth.uid() = referrer_id OR auth.uid() = referred_user_id);

CREATE POLICY "Users can create referrals"
  ON referrals FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = referrer_id);

-- Reviews policies
CREATE POLICY "Anyone can view reviews"
  ON reviews FOR SELECT
  USING (true);

CREATE POLICY "Users can create reviews"
  ON reviews FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own reviews"
  ON reviews FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own reviews"
  ON reviews FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Wishlist policies
CREATE POLICY "Users can view own wishlist"
  ON wishlist FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can add to own wishlist"
  ON wishlist FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can remove from own wishlist"
  ON wishlist FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_pets_category ON pets(category);
CREATE INDEX IF NOT EXISTS idx_pets_status ON pets(status);
CREATE INDEX IF NOT EXISTS idx_pets_seller ON pets(seller_id);
CREATE INDEX IF NOT EXISTS idx_shops_type ON shops(type);
CREATE INDEX IF NOT EXISTS idx_cart_user ON cart_items(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_reviews_pet ON reviews(pet_id);
CREATE INDEX IF NOT EXISTS idx_wishlist_user ON wishlist(user_id);