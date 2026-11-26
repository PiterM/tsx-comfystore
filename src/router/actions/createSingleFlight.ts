// Przycisk wyłącza się dopiero po ponownym narysowaniu, więc szybko powtórzony Enter potrafi
// wysłać formularz kilka razy. Kolejne wysłania czekają na wynik trwającego, zamiast tworzyć
// drugie zamówienie, konto lub logowanie. Router i tak użyje wyniku ostatniego z nich.
export const createSingleFlight = <Result>() => {
  const running = new WeakMap<object, Promise<Result>>()

  // "owner" rozdziela aplikacje (w praktyce: testy), które nie mogą widzieć swoich żądań
  return (owner: object, start: () => Promise<Result>) => {
    const current = running.get(owner)
    if (current) return current

    const next = start().finally(() => running.delete(owner))
    running.set(owner, next)
    return next
  }
}
