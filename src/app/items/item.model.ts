export interface InventoryItem {
  id: string;
  sku: string;
  name: string;
  quantityOnHand: number;
  unitPrice: number;
  version: number;
  createdAt: string;
  updatedAt: string;
}

/** GET /api/v1/items. `page` is 1-based and `total` counts every match, not just this page. */
export interface ItemPage {
  items: InventoryItem[];
  page: number;
  size: number;
  total: number;
}

export interface CreateInventoryItem {
  sku: string;
  name: string;
  quantityOnHand: number;
  unitPrice: number;
}

/** PATCH /api/v1/items/{id}. SKU is stored uppercase; a stale `version` is rejected with 409. */
export interface UpdateInventoryItem {
  sku: string;
  name: string;
  quantityOnHand: number;
  unitPrice: number;
  version: number;
}
