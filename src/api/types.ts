export type Product = {
  id: number
  attributes: {
    title: string
    company: string
    description: string
    category: string
    image: string
    price: string // centy, np. "3299" = $32.99
    shipping: boolean
    featured: boolean
    colors: string[] // hex
  }
}

export type PaginationMeta = {
  page: number
  pageSize: number
  pageCount: number
  total: number
}

export type ProductsResponse = {
  data: Product[]
  meta: {
    pagination: PaginationMeta
    categories: string[] // zawiera też "all"
    companies: string[] // zawiera też "all"
  }
}

export type ProductResponse = {
  data: Product
}

export type CartItem = {
  cartID: string // `${productID}${color}`
  productID: number
  title: string
  company: string
  image: string
  price: string // centy
  productColor: string
  amount: number
}

export type User = {
  id: number
  username: string
  email: string
}

export type AuthResponse = {
  jwt: string
  user: User
}

export type OrderPayload = {
  name: string
  address: string
  chargeTotal: number // centy
  orderTotal: string // sformatowana kwota
  cartItems: CartItem[]
  numItemsInCart: number
}

// Kształt zamówień znany tylko z przykładów Postmana, niesprawdzony na żywym API
export type Order = {
  id: number
  // Odpowiedź nie zawiera "chargeTotal"
  attributes: Omit<OrderPayload, 'chargeTotal'> & {
    createdAt: string
  }
}

export type OrdersResponse = {
  data: Order[]
  meta: {
    pagination: PaginationMeta
  }
}

export type ApiErrorResponse = {
  data: null
  error: {
    status: number
    name: string
    message: string
    details?: unknown // brak np. przy 500
  }
}
