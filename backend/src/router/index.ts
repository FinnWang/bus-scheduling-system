import { router, publicProcedure } from '../lib/trpc'
import { driversRouter } from './drivers'
import { busesRouter } from './buses'
import { shiftsRouter } from './shifts'
import { schedulesRouter } from './schedules'
import { shiftGroupsRouter } from './shiftGroups'
import { teamsRouter } from './teams'

export const appRouter = router({
  health: publicProcedure.query(() => {
    return { status: 'ok', timestamp: new Date().toISOString() }
  }),
  drivers: driversRouter,
  buses: busesRouter,
  shifts: shiftsRouter,
  schedules: schedulesRouter,
  shiftGroups: shiftGroupsRouter,
  teams: teamsRouter,
})

export type AppRouter = typeof appRouter