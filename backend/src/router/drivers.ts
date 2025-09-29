import { z } from 'zod'
import { router, publicProcedure } from '../lib/trpc'

const CreateDriverSchema = z.object({
  employeeId: z.string().min(1),
  name: z.string().min(1),
  licenseType: z.enum(['regular', 'professional']),
  status: z.enum(['AVAILABLE', 'ON_LEAVE', 'UNAVAILABLE']).default('AVAILABLE'),
  shiftGroupId: z.string().optional(),
})

const UpdateDriverSchema = CreateDriverSchema.partial()

export const driversRouter = router({
  list: publicProcedure
    .input(z.object({
      status: z.enum(['AVAILABLE', 'ON_LEAVE', 'UNAVAILABLE']).optional(),
      search: z.string().optional(),
      shiftGroupId: z.string().optional(),
    }))
    .query(async ({ ctx, input }) => {
      const where: any = {}
      
      if (input.status) {
        where.status = input.status
      }
      
      if (input.shiftGroupId) {
        where.shiftGroupId = input.shiftGroupId
      }
      
      if (input.search) {
        where.OR = [
          { name: { contains: input.search, mode: 'insensitive' } },
          { employeeId: { contains: input.search, mode: 'insensitive' } },
        ]
      }
      
      return ctx.prisma.driver.findMany({
        where,
        include: {
          shiftGroup: {
            include: {
              timeSlots: true,
            },
          },
          driverBusTeams: {
            include: {
              bus: true,
            },
            orderBy: { priority: 'asc' },
          },
        },
        orderBy: { createdAt: 'desc' },
      })
    }),

  create: publicProcedure
    .input(CreateDriverSchema)
    .mutation(async ({ ctx, input }) => {
      return ctx.prisma.driver.create({
        data: input,
      })
    }),

  update: publicProcedure
    .input(z.object({ 
      id: z.string(), 
      data: UpdateDriverSchema 
    }))
    .mutation(async ({ ctx, input }) => {
      return ctx.prisma.driver.update({
        where: { id: input.id },
        data: input.data,
      })
    }),

  delete: publicProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      await ctx.prisma.driver.delete({
        where: { id: input.id },
      })
    }),

  // 班別組相關路由
  getShiftGroups: publicProcedure
    .query(async ({ ctx }) => {
      return ctx.prisma.shiftGroup.findMany({
        where: { isActive: true },
        include: {
          timeSlots: true,
          _count: {
            select: { drivers: true },
          },
        },
        orderBy: { name: 'asc' },
      })
    }),

  // 司機-公車組合相關路由
  getDriverBusTeams: publicProcedure
    .input(z.object({ driverId: z.string() }))
    .query(async ({ ctx, input }) => {
      return ctx.prisma.driverBusTeam.findMany({
        where: { driverId: input.driverId },
        include: {
          bus: true,
        },
        orderBy: { priority: 'asc' },
      })
    }),

  createDriverBusTeam: publicProcedure
    .input(z.object({
      driverId: z.string(),
      busId: z.string(),
      name: z.string().optional(),
      priority: z.number().default(1),
    }))
    .mutation(async ({ ctx, input }) => {
      const driver = await ctx.prisma.driver.findUnique({
        where: { id: input.driverId },
      })
      const bus = await ctx.prisma.bus.findUnique({
        where: { id: input.busId },
      })
      
      const name = input.name || `${driver?.name}-${bus?.plateNumber}`
      
      return ctx.prisma.driverBusTeam.create({
        data: {
          ...input,
          name,
        },
        include: {
          bus: true,
        },
      })
    }),

  deleteDriverBusTeam: publicProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      await ctx.prisma.driverBusTeam.delete({
        where: { id: input.id },
      })
    }),
})