-- Add demo data for pets, shops, and learning content

-- Insert demo pets (Birds and Animals)
INSERT INTO pets (name, category, age, price, is_donation, images, description, seller_id, location, latitude, longitude, rating, is_trending, is_new_arrival, status) VALUES
-- Birds
('Golden Parakeet', 'Birds', '2 years', 5000, false, '["https://images.pexels.com/photos/1661179/pexels-photo-1661179.jpeg"]', 'Beautiful golden parakeet, very friendly and talkative. Comes with cage and accessories.', (SELECT id FROM users LIMIT 1), 'Mumbai', 19.0760, 72.8777, 4.5, true, false, 'available'),
('Blue Macaw', 'Birds', '3 years', 15000, false, '["https://images.pexels.com/photos/1661179/pexels-photo-1661179.jpeg"]', 'Stunning blue macaw, well-trained and social. Perfect for experienced bird owners.', (SELECT id FROM users LIMIT 1), 'Delhi', 28.6139, 77.2090, 4.8, true, true, 'available'),
('Cockatiel Pair', 'Birds', '1 year', 3000, false, '["https://images.pexels.com/photos/1661179/pexels-photo-1661179.jpeg"]', 'Lovely cockatiel pair, bonded and healthy. Great for beginners.', (SELECT id FROM users LIMIT 1), 'Bangalore', 12.9716, 77.5946, 4.2, false, true, 'available'),
('Canary Yellow', 'Birds', '6 months', 2000, false, '["https://images.pexels.com/photos/1661179/pexels-photo-1661179.jpeg"]', 'Beautiful singing canary, excellent health and vibrant color.', (SELECT id FROM users LIMIT 1), 'Pune', 18.5204, 73.8567, 4.0, false, false, 'available'),

-- Animals (Dogs, Cats, etc.)
('Golden Retriever Puppy', 'Animals', '3 months', 25000, false, '["https://images.pexels.com/photos/1108099/pexels-photo-1108099.jpeg"]', 'Adorable golden retriever puppy, vaccinated and dewormed. Very playful and friendly.', (SELECT id FROM users LIMIT 1), 'Mumbai', 19.0760, 72.8777, 4.9, true, true, 'available'),
('Persian Cat', 'Animals', '1 year', 12000, false, '["https://images.pexels.com/photos/1108099/pexels-photo-1108099.jpeg"]', 'Beautiful Persian cat, purebred with papers. Calm and affectionate.', (SELECT id FROM users LIMIT 1), 'Delhi', 28.6139, 77.2090, 4.7, true, false, 'available'),
('Labrador Puppy', 'Animals', '2 months', 20000, false, '["https://images.pexels.com/photos/1108099/pexels-photo-1108099.jpeg"]', 'Healthy labrador puppy, all vaccinations done. Great family pet.', (SELECT id FROM users LIMIT 1), 'Bangalore', 12.9716, 77.5946, 4.8, true, true, 'available'),
('Siamese Cat', 'Animals', '8 months', 10000, false, '["https://images.pexels.com/photos/1108099/pexels-photo-1108099.jpeg"]', 'Elegant Siamese cat, playful and intelligent. Perfect indoor companion.', (SELECT id FROM users LIMIT 1), 'Pune', 18.5204, 73.8567, 4.6, false, true, 'available'),
('Beagle Puppy', 'Animals', '4 months', 18000, false, '["https://images.pexels.com/photos/1108099/pexels-photo-1108099.jpeg"]', 'Cute beagle puppy, very energetic and friendly. Great with kids.', (SELECT id FROM users LIMIT 1), 'Mumbai', 19.0760, 72.8777, 4.5, false, false, 'available'),
('British Shorthair', 'Animals', '1.5 years', 15000, false, '["https://images.pexels.com/photos/1108099/pexels-photo-1108099.jpeg"]', 'Charming British shorthair, calm and gentle. Perfect for apartments.', (SELECT id FROM users LIMIT 1), 'Delhi', 28.6139, 77.2090, 4.7, false, false, 'available')
ON CONFLICT DO NOTHING;

-- Insert demo shops (Doctors, Toys, Learning)
INSERT INTO shops (name, type, location, latitude, longitude, rating, is_open, phone, image) VALUES
-- Veterinary Clinics
('Paws & Claws Veterinary', 'veterinary', 'Mumbai', 19.0760, 72.8777, 4.8, true, '+91 98765 43210', 'https://images.pexels.com/photos/3845555/pexels-photo-3845555.jpeg'),
('Pet Care Clinic', 'veterinary', 'Delhi', 28.6139, 77.2090, 4.6, true, '+91 98765 43211', 'https://images.pexels.com/photos/3845555/pexels-photo-3845555.jpeg'),
('Animal Hospital', 'veterinary', 'Bangalore', 12.9716, 77.5946, 4.9, true, '+91 98765 43212', 'https://images.pexels.com/photos/3845555/pexels-photo-3845555.jpeg'),
-- Jaipur Pet Clinics and Veterinary Hospitals
('JAIPUR PET HOSPITAL', 'veterinary', 'Jaipur', 26.9124, 75.7873, 4.7, true, '+91 98290 12345', 'https://images.pexels.com/photos/3845555/pexels-photo-3845555.jpeg'),
('VET 24 MULTISPECIALITY ANIMAL HOSPITAL', 'veterinary', 'Jaipur', 26.9124, 75.7873, 4.9, true, '+91 98290 12346', 'https://images.pexels.com/photos/3845555/pexels-photo-3845555.jpeg'),
('PHOENIX PET HOSPITAL JAIPUR', 'veterinary', 'Jaipur', 26.9124, 75.7873, 4.8, true, '+91 98290 12347', 'https://images.pexels.com/photos/3845555/pexels-photo-3845555.jpeg'),
('SHARMA''S PET CARE HOSPITAL', 'veterinary', 'Jaipur', 26.9124, 75.7873, 4.6, true, '+91 98290 12348', 'https://images.pexels.com/photos/3845555/pexels-photo-3845555.jpeg'),
('VET GO', 'veterinary', 'Jaipur', 26.9124, 75.7873, 4.5, true, '+91 98290 12349', 'https://images.pexels.com/photos/3845555/pexels-photo-3845555.jpeg'),

-- Pet Shops
('Pet Paradise', 'pet_shop', 'Mumbai', 19.0760, 72.8777, 4.7, true, '+91 98765 43213', 'https://images.pexels.com/photos/3845555/pexels-photo-3845555.jpeg'),
('Happy Pets Store', 'pet_shop', 'Delhi', 28.6139, 77.2090, 4.5, true, '+91 98765 43214', 'https://images.pexels.com/photos/3845555/pexels-photo-3845555.jpeg'),

-- Toy Stores
('Pet Toys Galore', 'toy_store', 'Bangalore', 12.9716, 77.5946, 4.6, true, '+91 98765 43215', 'https://images.pexels.com/photos/3845555/pexels-photo-3845555.jpeg'),
('Fun & Play Pet Toys', 'toy_store', 'Pune', 18.5204, 73.8567, 4.4, true, '+91 98765 43216', 'https://images.pexels.com/photos/3845555/pexels-photo-3845555.jpeg'),

-- Grooming Centers
('Pampered Paws Grooming', 'grooming', 'Mumbai', 19.0760, 72.8777, 4.8, true, '+91 98765 43217', 'https://images.pexels.com/photos/3845555/pexels-photo-3845555.jpeg'),
('Furry Friends Spa', 'grooming', 'Delhi', 28.6139, 77.2090, 4.7, true, '+91 98765 43218', 'https://images.pexels.com/photos/3845555/pexels-photo-3845555.jpeg'),

-- Learning Centers
('Pet Training Academy', 'learning', 'Bangalore', 12.9716, 77.5946, 4.9, true, '+91 98765 43219', 'https://images.pexels.com/photos/3845555/pexels-photo-3845555.jpeg'),
('Smart Pet School', 'learning', 'Pune', 18.5204, 73.8567, 4.6, true, '+91 98765 43220', 'https://images.pexels.com/photos/3845555/pexels-photo-3845555.jpeg')
ON CONFLICT DO NOTHING;

-- Create learning_content table for videos and books
CREATE TABLE IF NOT EXISTS learning_content (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  type text NOT NULL CHECK (type IN ('video', 'book')),
  category text NOT NULL,
  description text,
  url text NOT NULL,
  thumbnail text,
  duration text, -- For videos: "5:30", for books: "200 pages"
  author text,
  rating decimal(2,1) DEFAULT 0,
  views integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS for learning_content
ALTER TABLE learning_content ENABLE ROW LEVEL SECURITY;

-- Policy: Anyone can view learning content
CREATE POLICY "Anyone can view learning content"
  ON learning_content FOR SELECT
  USING (true);

-- Insert demo learning content (Videos for animals)
INSERT INTO learning_content (title, type, category, description, url, thumbnail, duration, author, rating) VALUES
-- Videos for Animals
('Dog Training Basics', 'video', 'Animals', 'Learn the fundamentals of training your dog with positive reinforcement techniques.', 'https://www.youtube.com/embed/dQw4w9WgXcQ', 'https://images.pexels.com/photos/1108099/pexels-photo-1108099.jpeg', '15:30', 'Dr. Sarah Johnson', 4.8),
('Cat Behavior Explained', 'video', 'Animals', 'Understand your cat''s behavior and learn how to communicate better with your feline friend.', 'https://www.youtube.com/embed/dQw4w9WgXcQ', 'https://images.pexels.com/photos/1108099/pexels-photo-1108099.jpeg', '12:45', 'Dr. Michael Chen', 4.7),
('Puppy Care Guide', 'video', 'Animals', 'Complete guide to caring for your new puppy, from feeding to training.', 'https://www.youtube.com/embed/dQw4w9WgXcQ', 'https://images.pexels.com/photos/1108099/pexels-photo-1108099.jpeg', '20:00', 'Pet Care Experts', 4.9),
('Bird Training Techniques', 'video', 'Birds', 'Learn how to train and bond with your pet birds effectively.', 'https://www.youtube.com/embed/dQw4w9WgXcQ', 'https://images.pexels.com/photos/1661179/pexels-photo-1661179.jpeg', '18:20', 'Bird Specialist', 4.6),
('Pet Health & Nutrition', 'video', 'Animals', 'Essential guide to keeping your pets healthy with proper nutrition.', 'https://www.youtube.com/embed/dQw4w9WgXcQ', 'https://images.pexels.com/photos/1108099/pexels-photo-1108099.jpeg', '25:15', 'Dr. Emily Davis', 4.8),

-- Books for Pet Owners
('Complete Guide to Dog Training', 'book', 'Animals', 'Comprehensive book covering all aspects of dog training from basic commands to advanced tricks.', 'https://example.com/book1', 'https://images.pexels.com/photos/1108099/pexels-photo-1108099.jpeg', '350 pages', 'John Smith', 4.7),
('Cat Owner''s Handbook', 'book', 'Animals', 'Everything you need to know about caring for your cat, from health to behavior.', 'https://example.com/book2', 'https://images.pexels.com/photos/1108099/pexels-photo-1108099.jpeg', '280 pages', 'Jane Doe', 4.6),
('Bird Care Essentials', 'book', 'Birds', 'Complete guide to bird care, feeding, and training for all bird owners.', 'https://example.com/book3', 'https://images.pexels.com/photos/1661179/pexels-photo-1661179.jpeg', '220 pages', 'Robert Wilson', 4.5),
('Pet Health & Wellness Guide', 'book', 'Animals', 'Medical guide for pet owners covering common health issues and preventive care.', 'https://example.com/book4', 'https://images.pexels.com/photos/1108099/pexels-photo-1108099.jpeg', '400 pages', 'Dr. Lisa Anderson', 4.8),
('Understanding Your Pet''s Behavior', 'book', 'Animals', 'Learn to understand and respond to your pet''s behavioral cues and needs.', 'https://example.com/book5', 'https://images.pexels.com/photos/1108099/pexels-photo-1108099.jpeg', '320 pages', 'Dr. Mark Thompson', 4.7)
ON CONFLICT DO NOTHING;

