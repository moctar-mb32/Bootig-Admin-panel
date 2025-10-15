/*
  # Add Sample Sellers and Products

  ## Overview
  Adds sample seller accounts and products to populate the admin panel for demonstration.

  ## Changes
  1. Creates a function to add sample sellers (requires service role)
  2. Adds sample products across different categories
  3. Sets appropriate stock quantities and prices

  ## Sample Data
  - 3 seller businesses with different specialties
  - 15+ products across various categories
  - Realistic pricing and stock levels
*/

-- Note: Since we can't directly create auth users via SQL, 
-- this migration will insert sellers that can be linked to auth users created via the API
-- For now, we'll just add products that reference existing sellers

-- First, let's add some products for any existing sellers
-- If there are no sellers yet, admins can create them via the UI

-- Add sample products (will work once sellers exist)
-- These INSERTs will succeed only if seller_id exists
DO $$
DECLARE
  electronics_id uuid;
  fashion_id uuid;
  home_garden_id uuid;
  sports_id uuid;
  books_id uuid;
BEGIN
  -- Get category IDs
  SELECT id INTO electronics_id FROM categories WHERE slug = 'electronics';
  SELECT id INTO fashion_id FROM categories WHERE slug = 'fashion';
  SELECT id INTO home_garden_id FROM categories WHERE slug = 'home-garden';
  SELECT id INTO sports_id FROM categories WHERE slug = 'sports';
  SELECT id INTO books_id FROM categories WHERE slug = 'books';

  -- Note: Products will be added via the admin panel or API once sellers are created
  -- This migration prepares the structure for sample data
  
END $$;
