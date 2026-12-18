import { createBrowserRouter } from 'react-router'
import { Root, RouteError } from '@/app/root'
import { AppLayout } from '@/components/app-layout'
import { ExercisePage } from '@/pages/exercise-page'
import { NotFoundPage } from '@/pages/not-found-page'
import { ProgramPage } from '@/pages/program-page'
import { ProgressPage } from '@/pages/progress-page'
import { SessionPage } from '@/pages/session-page'
import { SettingsPage } from '@/pages/settings-page'
import { TodayPage } from '@/pages/today-page'

/**
 * Routes. Tabs live inside AppLayout (bottom navigation); the workout
 * session is full screen. BASE_URL is "/" locally and "/<repo>/" on GitHub Pages.
 */
export const router = createBrowserRouter(
  [
    {
      element: <Root />,
      errorElement: <RouteError />,
      children: [
        {
          element: <AppLayout />,
          children: [
            { index: true, element: <TodayPage /> },
            { path: 'program', element: <ProgramPage /> },
            { path: 'progress', element: <ProgressPage /> },
            { path: 'settings', element: <SettingsPage /> },
            { path: 'exercise/:exerciseId', element: <ExercisePage /> },
            { path: '*', element: <NotFoundPage /> },
          ],
        },
        { path: 'session/:sessionId', element: <SessionPage /> },
      ],
    },
  ],
  { basename: import.meta.env.BASE_URL.replace(/\/$/, '') || '/' },
)
