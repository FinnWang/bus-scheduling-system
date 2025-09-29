import { z } from 'zod'
import { router, publicProcedure } from '../lib/trpc'

const CreateScheduleSchema = z.object({
  date: z.date(),
  driverId: z.string().uuid(),
  busId: z.string().uuid(),
  shiftId: z.string().uuid(),
  startTime: z.date(),
  endTime: z.date(),
})

const UpdateScheduleSchema = CreateScheduleSchema.partial()

const ValidateScheduleSchema = z.object({
  driverId: z.string().uuid(),
  busId: z.string().uuid(),
  startTime: z.date(),
  endTime: z.date(),
  excludeScheduleId: z.string().uuid().optional(),
})

export const schedulesRouter = router({
  list: publicProcedure
    .input(z.object({
      date: z.date(),
      driverId: z.string().optional(),
      busId: z.string().optional(),
    }))
    .query(async ({ ctx, input }) => {
      const where: any = {
        date: input.date,
      }
      
      if (input.driverId) {
        where.driverId = input.driverId
      }
      
      if (input.busId) {
        where.busId = input.busId
      }
      
      return ctx.prisma.schedule.findMany({
        where,
        include: {
          driver: true,
          bus: true,
          shift: true,
        },
        orderBy: { startTime: 'asc' },
      })
    }),

  create: publicProcedure
    .input(CreateScheduleSchema)
    .mutation(async ({ ctx, input }) => {
      return ctx.prisma.schedule.create({
        data: input,
        include: {
          driver: true,
          bus: true,
          shift: true,
        },
      })
    }),

  update: publicProcedure
    .input(z.object({ 
      id: z.string(), 
      data: UpdateScheduleSchema 
    }))
    .mutation(async ({ ctx, input }) => {
      return ctx.prisma.schedule.update({
        where: { id: input.id },
        data: input.data,
        include: {
          driver: true,
          bus: true,
          shift: true,
        },
      })
    }),

  delete: publicProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      await ctx.prisma.schedule.delete({
        where: { id: input.id },
      })
    }),

  validate: publicProcedure
    .input(ValidateScheduleSchema)
    .mutation(async ({ ctx, input }) => {
      const conflicts = []
      
      // Check driver conflicts
      const driverConflicts = await ctx.prisma.schedule.findMany({
        where: {
          driverId: input.driverId,
          id: input.excludeScheduleId ? { not: input.excludeScheduleId } : undefined,
          OR: [
            {
              AND: [
                { startTime: { lte: input.startTime } },
                { endTime: { gt: input.startTime } },
              ],
            },
            {
              AND: [
                { startTime: { lt: input.endTime } },
                { endTime: { gte: input.endTime } },
              ],
            },
            {
              AND: [
                { startTime: { gte: input.startTime } },
                { endTime: { lte: input.endTime } },
              ],
            },
          ],
        },
      })
      
      if (driverConflicts.length > 0) {
        conflicts.push({
          type: 'driver_overlap',
          message: '司機在此時間段已有其他排班',
          scheduleIds: driverConflicts.map(s => s.id),
        })
      }
      
      // Check bus conflicts
      const busConflicts = await ctx.prisma.schedule.findMany({
        where: {
          busId: input.busId,
          id: input.excludeScheduleId ? { not: input.excludeScheduleId } : undefined,
          OR: [
            {
              AND: [
                { startTime: { lte: input.startTime } },
                { endTime: { gt: input.startTime } },
              ],
            },
            {
              AND: [
                { startTime: { lt: input.endTime } },
                { endTime: { gte: input.endTime } },
              ],
            },
            {
              AND: [
                { startTime: { gte: input.startTime } },
                { endTime: { lte: input.endTime } },
              ],
            },
          ],
        },
      })
      
      if (busConflicts.length > 0) {
        conflicts.push({
          type: 'bus_overlap',
          message: '公車在此時間段已有其他排班',
          scheduleIds: busConflicts.map(s => s.id),
        })
      }
      
      return {
        valid: conflicts.length === 0,
        conflicts,
      }
    }),
})