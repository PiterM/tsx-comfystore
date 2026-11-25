// Pozwala bezpiecznie czytać pola z danych o nieznanym kształcie
export const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null
