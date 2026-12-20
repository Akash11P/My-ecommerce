export interface FallbackOrderItem {
  id: string;
  order_id: string;
  product_id: string;
  quantity: number;
  price: number;
  products?: {
    id: string;
    name: string;
    image_url: string;
    category: string;
    slug?: string;
  };
}

export interface FallbackOrder {
  id: string;
  user_id: string;
  status: string;
  total_amount: number;
  shipping_name: string | null;
  shipping_address: string | null;
  shipping_city: string | null;
  shipping_postal_code: string | null;
  shipping_phone: string | null;
  razorpay_order_id?: string | null;
  razorpay_payment_id?: string | null;
  created_at: string;
  order_items: FallbackOrderItem[];
}

const globalForOrders = globalThis as typeof globalThis & {
  __fallbackOrdersStore?: FallbackOrder[];
};

function getStore(): FallbackOrder[] {
  if (!globalForOrders.__fallbackOrdersStore) {
    globalForOrders.__fallbackOrdersStore = [];
  }
  return globalForOrders.__fallbackOrdersStore;
}

export function saveFallbackOrder(order: FallbackOrder): FallbackOrder {
  const store = getStore();
  store.unshift(order);
  return order;
}

export function getFallbackOrderById(idOrRazorpayId: string): FallbackOrder | undefined {
  return getStore().find(
    (o) => o.id === idOrRazorpayId || o.razorpay_order_id === idOrRazorpayId
  );
}

export function getFallbackOrdersByUser(userId: string): FallbackOrder[] {
  return getStore().filter((o) => o.user_id === userId);
}

export function updateFallbackOrder(
  idOrRazorpayId: string,
  patch: Partial<FallbackOrder>
): FallbackOrder | undefined {
  const order = getFallbackOrderById(idOrRazorpayId);
  if (!order) return undefined;
  Object.assign(order, patch);
  return order;
}
