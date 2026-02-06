
export interface Product {
  id: string;
  name: string;
  description: string;
  categoryId: string;
  originalPrice: number;
  discountedPrice: number;
  images: string[];
  variants: Variant[];
  featured: boolean;
  reviews: Review[];
}

export interface Variant {
  id: string;
  size: string;
  color: string;
  stock: number;
  sku?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  image?: string;
}

export interface Review {
  id: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  date: string;
}

export interface CartItem {
  productId: string;
  variantId: string;
  quantity: number;
  price: number;
  name: string;
  image: string;
  size: string;
  color: string;
}

export interface Order {
  id: string;
  userId: string;
  items: CartItem[];
  totalAmount: number;
  shippingCharge: number;
  taxAmount: number;
  discountAmount: number;
  couponCode?: string;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  paymentId: string;
  address: Address;
  createdAt: string;
}

export interface Address {
  id: string;
  name: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  isDefault: boolean;
}

export interface Banner {
  id: string;
  imageUrl: string;
  link: string;
  type: 'hero' | 'shop-hero' | 'scrolling' | 'middle-offer' | 'footer-above';
  text?: string;
}

export interface Config {
  shippingCharges: number;
  taxPercent: number;
  logoUrl: string;
}

export interface Coupon {
  id: string;
  code: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  minOrderValue: number;
  expiryDate: string;
  active: boolean;
}
