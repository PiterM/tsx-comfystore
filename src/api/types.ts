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
  // Numer koloru w produkcie od 1, do adresu; pozycje zapisane wcześniej go nie mają
  colorId?: number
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

// Tylko pola, które aplikacja czyta; odpowiedź API ma też np. "updatedAt"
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
