import type { Order, OrdersResponse } from '../../api/types'

// Kształt jak w odpowiedzi API (bez pól, których aplikacja nie czyta)
export const order: Order = {
  id: 45,
  attributes: {
    name: 'Jane',
    address: 'Main Street 1',
    orderTotal: '$285.98',
    numItemsInCart: 2,
    cartItems: [
      {
        cartID: '1#FF6B6B',
        productID: 1,
        title: 'Reclining Sectional Sofa',
        company: 'Artifex',
        image: 'https://example.com/sofa.jpg',
        price: '12999',
        productColor: '#FF6B6B',
        amount: 2,
      },
    ],
    createdAt: '2026-11-22T21:49:00.000Z',
  },
}

export const ordersResponse: OrdersResponse = {
  data: [order],
  meta: { pagination: { page: 1, pageSize: 10, pageCount: 1, total: 1 } },
}

// Strona listy z "count" zamówieniami; "meta" można nadpisać, żeby udawać kolejne strony
export const ordersPageOf = (
  count: number,
  pagination: Partial<OrdersResponse['meta']['pagination']> = {}
): OrdersResponse => ({
  data: Array.from({ length: count }, (_, index) => ({
    ...order,
    id: order.id + index,
    attributes: { ...order.attributes, name: `Customer ${index + 1}` },
  })),
  meta: { pagination: { page: 1, pageSize: 10, pageCount: 1, total: count, ...pagination } },
})
