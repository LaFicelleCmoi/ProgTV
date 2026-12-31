import { useEffect } from 'react'
import { createBrowserRouter, RouterProvider } from 'react-router'
import { PageSkeleton } from './components/layout/PageSkeleton'
import { RouteError } from './components/layout/RouteError'
import { Shell } from './components/layout/Shell'
import { buttonStyle } from './components/ui/button'
import { StateMessage } from './components/ui/StateMessage'
import { useGuideStore } from './context/guide'
import { HomePage } from './pages/HomePage'
import { startGuide } from './services/guideStore'

const router = createBrowserRouter([
  {
    element: <Shell />,
    errorElement: <RouteError />,
    hydrateFallbackElement: <PageSkeleton />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'guide', lazy: async () => ({ Component: (await import('./pages/GuidePage')).GuidePage }) },
      { path: 'films-series', lazy: async () => ({ Component: (await import('./pages/FilmsPage')).FilmsPage }) },
      { path: 'ce-soir', lazy: async () => ({ Component: (await import('./pages/TonightPage')).TonightPage }) },
      { path: 'favoris', lazy: async () => ({ Component: (await import('./pages/FavoritesPage')).FavoritesPage }) },
      { path: 'profil', lazy: async () => ({ Component: (await import('./pages/ProfilePage')).ProfilePage }) },
      { path: 'chaine/:channelId', lazy: async () => ({ Component: (await import('./pages/ChannelPage')).ChannelPage }) },
      { path: '*', lazy: async () => ({ Component: (await import('./pages/NotFoundPage')).NotFoundPage }) },
    ],
  },
])

const PROBLEMS = {
  network: {
    title: "Les programmes ne se sont pas chargés",
    text: 'Vérifiez votre connexion, puis réessayez. Vos favoris sont conservés sur cet appareil.',
  },
  outdated: {
    title: 'Les programmes du jour ne sont pas encore disponibles',
    text: 'La grille est mise à jour chaque jour. Réessayez dans quelques minutes.',
  },
}

export const App = () => {
  const { status, problem } = useGuideStore()

  useEffect(() => {
    void startGuide()
  }, [])

  if (status === 'loading') return <PageSkeleton />

  if (status === 'error') {
    const { title, text } = PROBLEMS[problem ?? 'network']
    return (
      <main className="page-gutter">
        <StateMessage
          role="alert"
          title={title}
          action={
            <button type="button" onClick={() => void startGuide()} className={buttonStyle.primary}>
              Réessayer
            </button>
          }
        >
          {text}
        </StateMessage>
      </main>
    )
  }

  return <RouterProvider router={router} />
}
