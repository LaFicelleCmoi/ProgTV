import { useEffect, useRef, type ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

interface DialogProps {
  open: boolean
  onClose: () => void
  label: string
  layout: 'side' | 'top'
  children: ReactNode
}

const EASE = [0.23, 1, 0.32, 1] as const

const PANELS = {
  side: {
    wide: { x: '100%' },
    className: 'ml-auto h-full w-full max-w-[36rem] overflow-y-auto overscroll-contain bg-panel',
  },
  top: {
    wide: { y: -24, opacity: 0 },
    className: 'mx-auto h-full w-full overflow-hidden bg-panel sm:mt-[9vh] sm:h-auto sm:max-h-[78vh] sm:max-w-3xl sm:rounded-3xl',
  },
}

const DialogContent = ({ onClose, label, layout, children }: Omit<DialogProps, 'open'>) => {
  const ref = useRef<HTMLDialogElement>(null)
  const reduced = useReducedMotion()
  const panel = PANELS[layout]
  const hidden = reduced ? { opacity: 0 } : panel.wide

  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
    return () => dialog?.close()
  }, [])

  return (
    <dialog
      ref={ref}
      aria-label={label}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-hidden bg-transparent text-ink backdrop:bg-transparent"
    >
      <motion.div
        className="absolute inset-0 bg-night/75"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        onClick={onClose}
      />
      <div className="pointer-events-none relative h-full">
        <motion.div
          className={`pointer-events-auto relative ${panel.className}`}
          initial={hidden}
          animate={{ x: 0, y: 0, opacity: 1 }}
          exit={{ ...hidden, transition: { duration: 0.2, ease: EASE } }}
          transition={{ duration: 0.36, ease: EASE }}
        >
          {children}
        </motion.div>
      </div>
    </dialog>
  )
}

export const Dialog = ({ open, ...content }: DialogProps) => (
  <AnimatePresence>{open ? <DialogContent key="dialog" {...content} /> : null}</AnimatePresence>
)
