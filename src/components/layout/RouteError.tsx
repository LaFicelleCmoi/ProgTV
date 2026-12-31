import { useRouteError } from 'react-router'
import { buttonStyle } from '../ui/button'
import { StateMessage } from '../ui/StateMessage'

export const RouteError = () => {
  const error = useRouteError()
  console.error(error)
  return (
    <div className="page-gutter">
      <StateMessage
        role="alert"
        title="Cette page ne s'est pas affichée"
        action={
          <button type="button" className={buttonStyle.primary} onClick={() => window.location.reload()}>
            Recharger la page
          </button>
        }
      >
        Un problème est survenu pendant l'affichage. Vos favoris sont conservés.
      </StateMessage>
    </div>
  )
}
