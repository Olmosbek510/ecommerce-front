export interface CartItemDto {
  productId: number;
  name: string;
  imageUrl: string;
  price: number;
  quantity: number;
  lineTotal: number;
}

export interface CartTotals {
  totalItems: number;
  distinctItems: number;
  totalPrice: number;
}

export interface CartResponse {
  items: CartItemDto[];
  totals: CartTotals;
}

export interface AdjustQuantityRequest {
  delta: -1 | 1;
}
