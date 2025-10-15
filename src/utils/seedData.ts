import { supabase } from '../lib/supabase';

export async function seedSellers() {
  const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/create-user`;
  const headers = {
    'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
    'Content-Type': 'application/json',
  };

  const sellers = [
    {
      email: 'techstore@example.com',
      password: 'TechStore123!',
      full_name: 'Tech Store Pro',
      role: 'seller',
      business_name: 'Tech Store Pro'
    },
    {
      email: 'fashionboutique@example.com',
      password: 'Fashion123!',
      full_name: 'Fashion Boutique',
      role: 'seller',
      business_name: 'Fashion Boutique'
    },
    {
      email: 'homegoods@example.com',
      password: 'HomeGoods123!',
      full_name: 'Home & Garden Supply',
      role: 'seller',
      business_name: 'Home & Garden Supply'
    }
  ];

  const createdSellers = [];

  for (const seller of sellers) {
    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify(seller)
      });

      const result = await response.json();

      if (response.ok) {
        createdSellers.push(result.user);
        console.log(`Created seller: ${seller.business_name}`);
      } else {
        console.error(`Failed to create seller ${seller.business_name}:`, result.error);
      }
    } catch (error) {
      console.error(`Error creating seller ${seller.business_name}:`, error);
    }
  }

  return createdSellers;
}

export async function seedProducts() {
  const { data: categories } = await supabase.from('categories').select('id, slug');
  const { data: sellers } = await supabase.from('sellers').select('id, business_name');

  if (!sellers || sellers.length === 0) {
    console.error('No sellers found. Please create sellers first.');
    return;
  }

  const categoryMap: Record<string, string> = {};
  categories?.forEach(cat => {
    categoryMap[cat.slug] = cat.id;
  });

  const techSeller = sellers.find(s => s.business_name === 'Tech Store Pro');
  const fashionSeller = sellers.find(s => s.business_name === 'Fashion Boutique');
  const homeSeller = sellers.find(s => s.business_name === 'Home & Garden Supply');

  const products = [
    {
      seller_id: techSeller?.id || sellers[0].id,
      category_id: categoryMap['electronics'],
      name: 'Wireless Bluetooth Headphones',
      description: 'Premium noise-cancelling wireless headphones with 30-hour battery life',
      price: 129.99,
      stock_quantity: 50,
      image_url: 'https://images.pexels.com/photos/3394650/pexels-photo-3394650.jpeg',
      status: 'active',
      featured: true
    },
    {
      seller_id: techSeller?.id || sellers[0].id,
      category_id: categoryMap['electronics'],
      name: 'Smartphone Stand',
      description: 'Adjustable aluminum stand for phones and tablets',
      price: 24.99,
      stock_quantity: 100,
      image_url: 'https://images.pexels.com/photos/1334597/pexels-photo-1334597.jpeg',
      status: 'active'
    },
    {
      seller_id: techSeller?.id || sellers[0].id,
      category_id: categoryMap['electronics'],
      name: 'USB-C Hub Adapter',
      description: '7-in-1 USB-C hub with HDMI, USB 3.0, and SD card reader',
      price: 49.99,
      stock_quantity: 75,
      image_url: 'https://images.pexels.com/photos/4526405/pexels-photo-4526405.jpeg',
      status: 'active'
    },
    {
      seller_id: techSeller?.id || sellers[0].id,
      category_id: categoryMap['electronics'],
      name: 'Wireless Charging Pad',
      description: 'Fast wireless charger compatible with all Qi-enabled devices',
      price: 34.99,
      stock_quantity: 80,
      image_url: 'https://images.pexels.com/photos/4526405/pexels-photo-4526405.jpeg',
      status: 'active'
    },
    {
      seller_id: fashionSeller?.id || sellers[1]?.id || sellers[0].id,
      category_id: categoryMap['fashion'],
      name: 'Cotton T-Shirt',
      description: 'Premium 100% organic cotton t-shirt available in multiple colors',
      price: 29.99,
      stock_quantity: 200,
      image_url: 'https://images.pexels.com/photos/1656684/pexels-photo-1656684.jpeg',
      status: 'active',
      featured: true
    },
    {
      seller_id: fashionSeller?.id || sellers[1]?.id || sellers[0].id,
      category_id: categoryMap['fashion'],
      name: 'Denim Jeans',
      description: 'Classic fit denim jeans with stretch fabric',
      price: 59.99,
      stock_quantity: 150,
      image_url: 'https://images.pexels.com/photos/1598507/pexels-photo-1598507.jpeg',
      status: 'active'
    },
    {
      seller_id: fashionSeller?.id || sellers[1]?.id || sellers[0].id,
      category_id: categoryMap['fashion'],
      name: 'Leather Jacket',
      description: 'Genuine leather jacket with quilted lining',
      price: 199.99,
      stock_quantity: 30,
      image_url: 'https://images.pexels.com/photos/1126993/pexels-photo-1126993.jpeg',
      status: 'active'
    },
    {
      seller_id: fashionSeller?.id || sellers[1]?.id || sellers[0].id,
      category_id: categoryMap['fashion'],
      name: 'Canvas Sneakers',
      description: 'Comfortable canvas sneakers for everyday wear',
      price: 44.99,
      stock_quantity: 120,
      image_url: 'https://images.pexels.com/photos/2529148/pexels-photo-2529148.jpeg',
      status: 'active'
    },
    {
      seller_id: homeSeller?.id || sellers[2]?.id || sellers[0].id,
      category_id: categoryMap['home-garden'],
      name: 'Ceramic Plant Pot Set',
      description: 'Set of 3 handmade ceramic pots with drainage holes',
      price: 39.99,
      stock_quantity: 60,
      image_url: 'https://images.pexels.com/photos/6208086/pexels-photo-6208086.jpeg',
      status: 'active',
      featured: true
    },
    {
      seller_id: homeSeller?.id || sellers[2]?.id || sellers[0].id,
      category_id: categoryMap['home-garden'],
      name: 'Throw Pillow Set',
      description: 'Set of 2 decorative throw pillows with covers',
      price: 34.99,
      stock_quantity: 90,
      image_url: 'https://images.pexels.com/photos/1148955/pexels-photo-1148955.jpeg',
      status: 'active'
    },
    {
      seller_id: homeSeller?.id || sellers[2]?.id || sellers[0].id,
      category_id: categoryMap['home-garden'],
      name: 'LED String Lights',
      description: 'Warm white LED string lights, 33ft length',
      price: 19.99,
      stock_quantity: 150,
      image_url: 'https://images.pexels.com/photos/1261820/pexels-photo-1261820.jpeg',
      status: 'active'
    },
    {
      seller_id: homeSeller?.id || sellers[2]?.id || sellers[0].id,
      category_id: categoryMap['home-garden'],
      name: 'Kitchen Utensil Set',
      description: 'Stainless steel kitchen utensil set with holder',
      price: 54.99,
      stock_quantity: 40,
      image_url: 'https://images.pexels.com/photos/4099238/pexels-photo-4099238.jpeg',
      status: 'active'
    }
  ];

  let successCount = 0;
  let errorCount = 0;

  for (const product of products) {
    const { error } = await supabase.from('products').insert(product);

    if (error) {
      console.error(`Failed to create product ${product.name}:`, error);
      errorCount++;
    } else {
      console.log(`Created product: ${product.name}`);
      successCount++;
    }
  }

  console.log(`\nProducts seeded: ${successCount} successful, ${errorCount} failed`);
  return { successCount, errorCount };
}

export async function seedOrders() {
  const { data: profiles } = await supabase.from('profiles').select('id, role, email');
  const { data: sellers } = await supabase.from('sellers').select('id, user_id');
  const { data: products } = await supabase.from('products').select('*');

  const customers = profiles?.filter(p => p.role === 'customer') || [];

  if (customers.length === 0) {
    const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/create-user`;
    const headers = {
      'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
      'Content-Type': 'application/json',
    };

    const customerData = {
      email: 'customer@example.com',
      password: 'Customer123!',
      full_name: 'John Doe',
      role: 'customer'
    };

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify(customerData)
    });

    if (response.ok) {
      const result = await response.json();
      customers.push({ id: result.user.id, role: 'customer', email: customerData.email });
      console.log('Created sample customer account');
    }
  }

  if (!products || products.length === 0) {
    console.error('No products found. Please create products first.');
    return;
  }

  const sampleOrders = [
    {
      customer_id: customers[0].id,
      order_number: `ORD-${Date.now()}-001`,
      status: 'delivered' as const,
      total_amount: 0,
      shipping_address: {
        name: 'John Doe',
        street: '123 Main St',
        city: 'New York',
        state: 'NY',
        zip: '10001',
        country: 'USA',
        phone: '+1 555-0100'
      }
    },
    {
      customer_id: customers[0].id,
      order_number: `ORD-${Date.now()}-002`,
      status: 'shipped' as const,
      total_amount: 0,
      shipping_address: {
        name: 'John Doe',
        street: '123 Main St',
        city: 'New York',
        state: 'NY',
        zip: '10001',
        country: 'USA',
        phone: '+1 555-0100'
      }
    },
    {
      customer_id: customers[0].id,
      order_number: `ORD-${Date.now()}-003`,
      status: 'processing' as const,
      total_amount: 0,
      shipping_address: {
        name: 'Jane Smith',
        street: '456 Oak Ave',
        city: 'Los Angeles',
        state: 'CA',
        zip: '90001',
        country: 'USA',
        phone: '+1 555-0200'
      }
    }
  ];

  let orderSuccessCount = 0;
  let orderErrorCount = 0;

  for (const orderData of sampleOrders) {
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert(orderData)
      .select()
      .single();

    if (orderError || !order) {
      console.error(`Failed to create order ${orderData.order_number}:`, orderError);
      orderErrorCount++;
      continue;
    }

    const numItems = Math.floor(Math.random() * 3) + 1;
    const selectedProducts = products.sort(() => 0.5 - Math.random()).slice(0, numItems);

    let orderTotal = 0;

    for (const product of selectedProducts) {
      const quantity = Math.floor(Math.random() * 3) + 1;
      const subtotal = product.price * quantity;
      orderTotal += subtotal;

      const seller = sellers?.find(s => s.id === product.seller_id);

      if (seller) {
        const { error: itemError } = await supabase.from('order_items').insert({
          order_id: order.id,
          product_id: product.id,
          seller_id: seller.id,
          quantity,
          price: product.price,
          subtotal,
          status: orderData.status === 'delivered' ? 'delivered' : orderData.status === 'shipped' ? 'shipped' : 'pending'
        });

        if (itemError) {
          console.error(`Failed to create order item:`, itemError);
        }
      }
    }

    const { error: updateError } = await supabase
      .from('orders')
      .update({ total_amount: orderTotal })
      .eq('id', order.id);

    if (updateError) {
      console.error(`Failed to update order total:`, updateError);
    } else {
      console.log(`Created order: ${orderData.order_number} - $${orderTotal.toFixed(2)}`);
      orderSuccessCount++;
    }
  }

  console.log(`\nOrders seeded: ${orderSuccessCount} successful, ${orderErrorCount} failed`);
  return { successCount: orderSuccessCount, errorCount: orderErrorCount };
}
