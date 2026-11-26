// Pomocnicze funkcje do porównywania komponentów z makietami

export const find = (html: string, selector: string, text?: string) => {
  const page = new DOMParser().parseFromString(html, 'text/html')
  const found = Array.from(page.querySelectorAll(selector)).find(
    (element) => text === undefined || element.textContent?.trim() === text
  )
  // Bez tego błędny selektor dałby test, który niczego nie sprawdza
  if (!found) throw new Error(`No ${selector} "${text ?? ''}" in the mockup`)
  return found
}

export const classes = (element: Element) => Array.from(element.classList).sort()

// Znaczniki i klasy całego drzewa; zawartość ikon nie jest porównywana
export type Shape = { tag: string; classes?: string[]; children?: Shape[] }

export const shape = (element: Element): Shape => {
  const tag = element.tagName.toLowerCase()
  if (tag === 'svg') return { tag }
  return { tag, classes: classes(element), children: Array.from(element.children).map(shape) }
}
