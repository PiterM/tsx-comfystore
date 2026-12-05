import type { Product, ProductsResponse } from '../../api/types'

// Kształt jak w publicznym API; dane skrócone, a adresy obrazków sztuczne
export const sofa: Product = {
  id: 1,
  attributes: {
    title: 'Reclining Sectional Sofa',
    company: 'Artifex',
    description: 'A sofa for tests.',
    category: 'Sofas',
    image: 'https://example.com/sofa.jpg',
    price: '12999',
    shipping: true,
    featured: true,
    colors: ['#FF6B6B', '#4ECDC4'],
  },
}

export const barStool: Product = {
  id: 18,
  attributes: {
    title: 'Bar Stool Set',
    company: 'Modenza',
    description: 'A stool for tests.',
    category: 'Chairs',
    image: 'https://example.com/stool.jpg',
    price: '3299',
    shipping: false,
    featured: false,
    colors: ['#FF4500'],
  },
}

export const productsResponse: ProductsResponse = {
  data: [sofa, barStool],
  meta: {
    pagination: { page: 1, pageSize: 10, pageCount: 1, total: 2 },
    categories: ['all', 'Sofas', 'Chairs'],
    companies: ['all', 'Artifex', 'Modenza'],
  },
}

// Lista polecanych o wybranej długości, z różnymi id i tytułami
export const featuredProducts = (count: number): Product[] =>
  Array.from({ length: count }, (_, index) => ({
    id: index + 1,
    attributes: {
      ...sofa.attributes,
      title: `Product ${index + 1}`,
      image: `https://example.com/${index + 1}.jpg`,
    },
  }))
