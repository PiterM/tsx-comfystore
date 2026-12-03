import ErrorView from '../components/errors/ErrorView'

// Widok błędu 404 jako strona, ładowana na żądanie jak pozostałe. Ustawia też tytuł karty.
const NotFound = () => <ErrorView kind="not-found" />

export default NotFound
