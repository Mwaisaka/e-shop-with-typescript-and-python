
import { Product } from "./product";

export interface HomepageSection {
  id: number;
  section_type:
    | "featured"
    | "trending"
    | "new_arrivals"
    | "special_offers";

  title: string;
  subtitle: string;
  is_active: boolean;
  display_order: number;
  max_products: number;

  products: Product[];
}

export interface HomepageSectionsResponse {
  count: number;
  results: HomepageSection[];
}
