type ColorDotProps = {
  color: string
}

// Kolor to jedyna treść, więc czytnik ekranu dostaje jego zapis
const ColorDot = ({ color }: ColorDotProps) => (
  <span
    role="img"
    aria-label={color}
    className="inline-block h-4 w-4 rounded-full"
    style={{ backgroundColor: color }}
  />
)

export default ColorDot
