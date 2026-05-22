const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export async function fetchCategories() {
  const res = await fetch(`${API_URL}/menu/categories`);
  if (!res.ok) throw new Error('Failed to fetch categories');
  return res.json();
}

export async function fetchMenuItems(category?: string) {
  const url = category && category !== 'all' 
    ? `${API_URL}/menu/items?category=${category}` 
    : `${API_URL}/menu/items`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to fetch menu items');
  return res.json();
}

export async function fetchOrders() {
  const res = await fetch(`${API_URL}/orders`);
  if (!res.ok) throw new Error('Failed to fetch orders');
  return res.json();
}

export async function createOrder(orderData: any) {
  const res = await fetch(`${API_URL}/orders`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(orderData),
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.details || errorData.error || 'Failed to create order');
  }
  return res.json();
}
