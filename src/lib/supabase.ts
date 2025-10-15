import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          role: 'admin' | 'seller' | 'customer';
          created_at: string;
          updated_at: string;
        };
      };
      sellers: {
        Row: {
          id: string;
          user_id: string;
          business_name: string;
          description: string;
          status: 'pending' | 'active' | 'suspended';
          commission_rate: number;
          total_sales: number;
          rating: number;
          created_at: string;
          updated_at: string;
        };
      };
      products: {
        Row: {
          id: string;
          seller_id: string;
          category_id: string | null;
          name: string;
          description: string;
          price: number;
          stock_quantity: number;
          image_url: string;
          status: 'draft' | 'active' | 'out_of_stock' | 'discontinued';
          featured: boolean;
          created_at: string;
          updated_at: string;
        };
      };
      orders: {
        Row: {
          id: string;
          customer_id: string;
          order_number: string;
          status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
          total_amount: number;
          shipping_address: any;
          created_at: string;
          updated_at: string;
        };
      };
      categories: {
        Row: {
          id: string;
          name: string;
          slug: string;
          description: string;
          parent_id: string | null;
          created_at: string;
        };
      };
    };
  };
};
