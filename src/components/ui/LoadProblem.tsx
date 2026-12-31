import { buttonStyle } from './button'
import { StateMessage } from './StateMessage'

export const LoadProblem = ({ onRetry }: { onRetry: () => void }) => (
  <StateMessage
    role="alert"
    title="Ces horaires ne se sont pas chargés"
    action={
      <button type="button" onClick={onRetry} className={buttonStyle.primary}>
        Réessayer
      </button>
    }
  >
    Vérifiez votre connexion, puis réessayez.
  </StateMessage>
)
