import { Dialog } from '../ui/Dialog'
import { SearchPanel } from './SearchPanel'

interface SearchDialogProps {
  open: boolean
  onClose: () => void
}

export const SearchDialog = ({ open, onClose }: SearchDialogProps) => (
  <Dialog open={open} onClose={onClose} label="Rechercher" layout="top">
    <SearchPanel onClose={onClose} />
  </Dialog>
)
