import { Suspense, useCallback, useEffect, useState } from 'react'
import { Outlet, ScrollRestoration, useLocation } from 'react-router'
import { TabBar } from '../navigation/TabBar'
import { TopBar } from '../navigation/TopBar'
import { ProgramSheet } from '../programs/ProgramSheet'
import { SearchDialog } from '../search/SearchDialog'
import { FavoriteActionsProvider } from './FavoriteActionsProvider'
import { Footer } from './Footer'
import { PageSkeleton } from './PageSkeleton'

export const Shell = () => {
  const [searching, setSearching] = useState(false)
  const { pathname } = useLocation()
  const openSearch = useCallback(() => setSearching(true), [])
  const closeSearch = useCallback(() => setSearching(false), [])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setSearching(true)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <FavoriteActionsProvider>
      <a
        href="#contenu"
        className="fixed top-2 left-2 z-50 -translate-y-20 rounded-lg bg-accent px-4 py-3 font-semibold text-night focus:translate-y-0"
      >
        Aller au contenu
      </a>
      <TopBar onSearch={openSearch} />
      <main id="contenu" tabIndex={-1} className="min-h-[70vh] outline-none">
        <Suspense fallback={<PageSkeleton />}>
          <Outlet />
        </Suspense>
      </main>
      {pathname === '/guide' ? null : <Footer />}
      <TabBar />
      <SearchDialog open={searching} onClose={closeSearch} />
      <ProgramSheet />
      <ScrollRestoration getKey={(location) => location.pathname} />
    </FavoriteActionsProvider>
  )
}
