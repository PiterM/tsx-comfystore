import type { Order, OrdersResponse } from '../../api/types'

// Według przykładu z Postmana, niesprawdzone na żywym API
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
