import { useEffect } from 'react'

// Tytuł karty przeglądarki: nazywa bieżącą stronę także czytnikom ekranu (SPEC.md 12)
export const useDocumentTitle = (page: string) => {
  useEffect(() => {
    document.title = `${page} · ComfyStore`
  }, [page])
}
