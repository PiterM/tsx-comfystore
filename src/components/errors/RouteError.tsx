import { useRouteError } from 'react-router'
import ErrorView from './ErrorView'
import { getErrorKind } from './getErrorKind'

// Granica błędu stron z nagłówkiem
const RouteError = () => <ErrorView kind={getErrorKind(useRouteError())} />

export default RouteError
