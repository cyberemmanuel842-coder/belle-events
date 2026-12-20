import { StrictMode, lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { createHashRouter, RouterProvider } from 'react-router-dom'
import '@fontsource-variable/fraunces'
import '@fontsource-variable/inter'
import '@fontsource-variable/oswald'
import '@fontsource/mr-dafoe'
import './styles.css'
import { PlanProvider } from './store'
import Layout from './components/Layout'
import Home from './pages/Home'

const Configurator = lazy(() => import('./pages/Configurator'))
const Decor = lazy(() => import('./pages/Decor'))
const SoundDJ = lazy(() => import('./pages/SoundDJ'))
const Venues = lazy(() => import('./pages/Venues'))
const Entertainment = lazy(() => import('./pages/Entertainment'))
const Planning = lazy(() => import('./pages/Planning'))
const Contact = lazy(() => import('./pages/Contact'))
const NotFound = lazy(() => import('./pages/NotFound'))

const page = (C) => (
  <Suspense fallback={<div className="page-loading"><span className="spinner" /></div>}>
    <C />
  </Suspense>
)

// Hash routing keeps every route working on any static host (no server rewrites needed).
const router = createHashRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'configurator', element: page(Configurator) },
      { path: 'decor', element: page(Decor) },
      { path: 'sound-dj', element: page(SoundDJ) },
      { path: 'venues', element: page(Venues) },
      { path: 'entertainment', element: page(Entertainment) },
      { path: 'planning', element: page(Planning) },
      { path: 'contact', element: page(Contact) },
      { path: '*', element: page(NotFound) },
    ],
  },
])

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <PlanProvider>
      <RouterProvider router={router} />
    </PlanProvider>
  </StrictMode>
)
