export interface Product {
  id: string;
  sku: string;
  name: string;
  description: string | null;
  dimensions: string | null;
  price: number;
  image_url: string;
  category: string;
  is_new: boolean;
  is_sold: boolean;
}

export interface CartItem extends Product {
  quantity: 1; // Uvijek strogo 1 komad jer je svaki proizvod unikatan
}
