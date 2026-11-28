// Adres listy produktów danej kategorii; "all" to cała lista pod "/products"
export const productsPath = (category: string) =>
  category === 'all' ? '/products' : `/products/${encodeURIComponent(category)}`
