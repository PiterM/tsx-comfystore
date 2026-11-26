// Stany z SPEC.md 3.2: jak z makiety zrobić to, co ma pokazać aplikacja.
// Dane są czytane z samej makiety i podstawiane zamiast API, więc obie strony pokazują to samo.

const USER_ID = 999

// Uruchamiane w przeglądarce, na stronie makiety. Zwraca to, co na niej znajdzie.
export const readMockup = () => {
  const text = (element) => element?.textContent.replace(/\s+/g, ' ').trim() ?? ''
  const all = (selector, root = document) => Array.from(root.querySelectorAll(selector))
  const cents = (price) => String(Math.round(Number(price.replace(/[^\d.]/g, '')) * 100))
  const color = (element) => {
    const [r, g, b] = element.style.backgroundColor.match(/\d+/g).map(Number)
    return `#${[r, g, b].map((part) => part.toString(16).padStart(2, '0')).join('')}`
  }

  const greeting = all('header span')
    .map(text)
    .find((value) => value.startsWith('Hello, '))
  // Filtry poznaje się po suwaku ceny; inne listy wyboru są np. w koszyku
  const priceRange = document.querySelector('main input[type="range"]')
  const [company, category, order] = priceRange ? all('main select') : []
  const options = (select) =>
    select ? all('option', select).map((option) => option.value) : ['all']

  // Karty produktów: w siatce i na liście ceną jest akapit z "$", drugi akapit to firma
  const products = all('main a:has(img):has(h3)').map((card) => {
    const paragraphs = all('p', card).map(text)
    return {
      title: text(card.querySelector('h3')),
      company: paragraphs.find((value) => !value.startsWith('$')) ?? '',
      price: cents(paragraphs.find((value) => value.startsWith('$')) ?? '0'),
      image: card.querySelector('img').src,
    }
  })

  const heading = document.querySelector('main h1')
  const detail = all('main p').some((paragraph) => text(paragraph) === 'Colors')
    ? {
        title: text(heading),
        company: text(heading?.parentElement.children[1]),
        price: cents(text(heading?.parentElement.children[2])),
        description: text(heading?.parentElement.children[3]),
        image: document.querySelector('main img')?.src,
        colors: all('main span[style*="background-color"]').map(color),
        // product-detail-2.html pokazuje wybraną ilość inną niż początkowa
        amount: document.querySelector('main select').value,
      }
    : null

  const lines = all('main div:has(> img):has(> div h3)').map((row, index) => {
    const amount = Number(row.querySelector('select').value)
    const title = text(row.querySelector('h3'))
    const productColor = color(row.querySelector('span[style*="background-color"]'))
    return {
      cartID: `${index + 1}${productColor}`,
      productID: index + 1,
      title,
      company: text(row.querySelector('h3 + p')),
      image: row.querySelector('img').src,
      price: String(Number(cents(text(row.lastElementChild))) / amount),
      productColor,
      amount,
    }
  })

  const MONTHS = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ]
  // Data z tabeli jako czas UTC; przeglądarka aplikacji też działa w UTC
  const iso = (value) => {
    const [, hour, minute, half, month, day, year] = value.match(
      /(\d\d):(\d\d) (am|pm) - (\w{3}) (\d+)\w\w, (\d{4})/
    )
    const hours = (Number(hour) % 12) + (half === 'pm' ? 12 : 0)
    return new Date(Date.UTC(year, MONTHS.indexOf(month), day, hours, minute)).toISOString()
  }
  const orders = all('main tbody tr').map((row, index) => {
    const [name, address, count, orderTotal, date] = all('td', row).map(text)
    const attributes = { name, address, numItemsInCart: Number(count), orderTotal, cartItems: [] }
    return { id: index + 1, attributes: { ...attributes, createdAt: iso(date) } }
  })

  const pageLinks = all('main a').filter((link) => /^\d+$/.test(text(link)))
  const current = pageLinks.find((link) => link.classList.contains('bg-accent'))
  const total = Number(
    text(document.querySelector('main'))
      .match(/(?:Total Orders: |\b)(\d+) products?|Total Orders: (\d+)/)
      ?.slice(1)
      .find(Boolean) ?? 0
  )

  return {
    username: greeting?.slice('Hello, '.length) ?? null,
    products,
    detail,
    lines,
    orders,
    total,
    page: Number(text(current) || 1),
    pageCount: Number(text(pageLinks.at(-1)) || (total ? 1 : 0)),
    companies: options(company),
    categories: options(category),
    filters: priceRange
      ? {
          search: document.querySelector('main input[type="text"]').value,
          company: company.value,
          category: category.value,
          // Makieta ma literówkę "hight"; API i aplikacja znają "high"
          order: order.value.replace('hight', 'high'),
          price: Number(priceRange.value) * 100,
          shipping: document.querySelector('main input[type="checkbox"]').checked,
        }
      : null,
  }
}

// W index.html karuzela pokazuje inne produkty niż pięć pierwszych z siatki. Dane bierze się
// z API (SPEC.md, sekcja 2), więc makieta dostaje je w tej samej kolejności co aplikacja.
const alignCarousel = () => {
  const cards = Array.from(document.querySelectorAll('main section a:has(h3) img'))
  document.querySelectorAll('#hero-carousel-track a').forEach((slide, index) => {
    const image = slide.querySelector('img')
    image.src = cards[index].src
    image.alt = cards[index].alt
    slide.querySelector('span').textContent = cards[index].alt
  })
}

// Przycisk płatności ma wielką literę, inaczej niż na makiecie (SPEC.md 3.6)
const capitaliseOrderButton = () => {
  const button = Array.from(document.querySelectorAll('main button')).at(-1)
  button.textContent = 'Place your order'
}

const toProduct = ({ title, company, price, image, description = '', colors = [] }, index) => ({
  id: index + 1,
  attributes: {
    title,
    company,
    price,
    image,
    description,
    colors,
    category: 'Chairs',
    shipping: false,
    featured: true,
  },
})

// Odpowiedź API dla adresu, o który pyta aplikacja
export const apiReply = (data, url) => {
  const pagination = {
    page: data.page,
    pageSize: 10,
    pageCount: data.pageCount,
    total: data.total,
  }
  if (url.pathname.endsWith('/orders')) return { data: data.orders, meta: { pagination } }
  if (/\/products\/\d+$/.test(url.pathname)) return { data: toProduct(data.detail, 0) }

  return {
    data: data.products.map(toProduct),
    meta: { pagination, categories: data.categories, companies: data.companies },
  }
}

// Zawartość localStorage, z jaką ma wystartować aplikacja
export const storageFor = (data, theme, layout) => {
  const owner = data.username ? USER_ID : 'anonymous'
  const session = data.username && {
    user: { id: USER_ID, username: data.username, email: 'jane@example.com' },
    token: 'fake-token',
  }

  return {
    ...(session && { 'comfystore:session': JSON.stringify(session) }),
    'comfystore:preferences': JSON.stringify({ [owner]: { theme, productsLayout: layout } }),
    'comfystore:carts': JSON.stringify({ [owner]: data.lines }),
  }
}

const filteredPath = ({ filters }) => {
  const { shipping, ...rest } = filters
  const params = new URLSearchParams({ ...rest, ...(shipping && { shipping: 'on' }) })
  return `/products?${params}`
}

const DARK_AUTH = {
  when: ({ theme }) => theme === 'dark',
  reason: 'dark page background (SPEC.md 3.4)',
}
const WRAPPING_TABLE = {
  when: ({ width }) => width >= 640 && width < 1024,
  reason: 'orders table wraps (SPEC.md 9.8)',
}

export const STATES = [
  { mockup: 'index', path: '/', prepare: alignCarousel },
  { mockup: 'about', path: '/about' },
  // Menu mobilne otwarte przyciskiem; od "lg" go nie ma
  { name: 'about-menu', mockup: 'about', path: '/about', openMenu: true, widths: [390, 768] },
  { mockup: 'products', path: '/products' },
  { mockup: 'products-list', path: '/products', layout: 'list' },
  { mockup: 'products-filtered-chairs', path: filteredPath },
  { mockup: 'products-filtered-sofas', path: filteredPath },
  { mockup: 'products-filtered-list', path: filteredPath, layout: 'list' },
  { mockup: 'products-empty', path: filteredPath },
  { mockup: 'product-detail', path: '/products/1' },
  { mockup: 'product-detail-2', path: '/products/1' },
  { mockup: 'cart', path: '/cart' },
  { mockup: 'cart-empty', path: '/cart' },
  // Podsumowanie płatności liczy się z koszyka, który widać na cart.html
  {
    mockup: 'checkout',
    path: '/checkout',
    linesFrom: 'cart',
    prepare: capitaliseOrderButton,
  },
  { mockup: 'checkout-empty', path: '/checkout' },
  { mockup: 'orders', path: '/orders', accept: [WRAPPING_TABLE] },
  { mockup: 'orders-all-page1', path: '/orders', accept: [WRAPPING_TABLE] },
  { mockup: 'orders-all-page3', path: '/orders?page=3', accept: [WRAPPING_TABLE] },
  { mockup: 'login', path: '/login', accept: [DARK_AUTH] },
  { mockup: 'register', path: '/register', accept: [DARK_AUTH] },
]
