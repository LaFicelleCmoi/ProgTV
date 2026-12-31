import { Link } from 'react-router'
import { buttonStyle } from '../components/ui/button'
import { StateMessage } from '../components/ui/StateMessage'

export const NotFoundPage = () => (
  <div className="page-gutter">
    <StateMessage title="Cette page n'existe pas" action={<Link to="/" className={buttonStyle.primary}>Revenir à l'accueil</Link>}>
      L'adresse est peut-être incomplète. Le guide et les programmes du soir restent accessibles depuis le menu.
    </StateMessage>
  </div>
)
