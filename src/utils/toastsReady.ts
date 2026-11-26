// react-toastify gubi powiadomienie wywołane przed zamontowaniem kontenera, gdy działa StrictMode:
// oddaje je pierwszemu kontenerowi, który zaraz jest odmontowywany. Dotyczy to przekierowań
// przy pierwszym wejściu, więc takie powiadomienia czekają tutaj.
let isReady = false
let waiting: Array<() => void> = []

export const whenToastsReady = (show: () => void) => {
  if (isReady) show()
  else waiting.push(show)
}

export const setToastsReady = (ready: boolean) => {
  isReady = ready
  if (!ready) return

  waiting.forEach((show) => show())
  waiting = []
}
