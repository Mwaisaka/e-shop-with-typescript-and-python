export interface Product {
  id: number;
  name: string;
  description?: string;

  category: string;
  
  price: number | string;
  formatted_price?: string;
  discount_percentage: number | string;
  discounted_price: number | string;
  formatted_discounted_price?: string;
  discount_amount: number | string;
  is_discount_active: boolean;
  image: string | null;
  rating: number;
  stock: number;
  isWishListed: boolean;
  avg_rating: number;
  review_count: number;
  page: number;
}
