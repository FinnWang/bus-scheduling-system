import { z } from 'zod'
import { router, publicProcedure } from '../lib/trpc'

const CreateShiftGroupSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  color: z.string().default('#3B82F6'),
  timeSlots: z.array(z.object({
    startTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
    endTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
    dayOfWeek: z.number().min(0).max(6).optional(),
  })).optional(),
})

const UpdateShiftGroupSchema = CreateShiftGroupSchema.partial()

const CreateTimeSlotSchema = z.object({
  shiftGroupId: z.string(),
  startTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
  endTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
  dayOfWeek: z.number().min(0).max(6).optional(),
})

export const shiftGroupsRouter = router({
  list: publicProcedure
    .input(z.object({
      isActive: z.boolean().optional(),
    }))
    .query(async ({ ctx, input }) => {
      const where: any = {}
      
      if (input.isActive !== undefined) {
        where.isActive = input.isActive
      }
      
      return ctx.prisma.shiftGroup.findMany({
        where,
        include: {
          timeSlots: {
            orderBy: { startTime: 'asc' },
          },
          _count: {
            select: { drivers: true },
          },
        },
        orderBy: { name: 'asc' },
      })
    }),

  create: publicProcedure
    .input(CreateShiftGroupSchema)
    .mutation(async ({ ctx, input }) => {
      const { timeSlots, ...shiftGroupData } = input
      
      return ctx.prisma.shiftGroup.create({
        data: {
          ...shiftGroupData,
          timeSlots: timeSlots ? {
            create: timeSlots,
          } : undefined,
        },
        include: {
          timeSlots: true,
        },
      })
    }),

  update: publicProcedure
    .input(z.object({ 
      id: z.string(), 
      data: UpdateShiftGroupSchema 
    }))
    .mutation(async ({ ctx, input }) => {
      const { timeSlots, ...updateData } = input.data
      
      return ctx.prisma.shiftGroup.update({
        where: { id: input.id },
        data: updateData,
        include: {
          timeSlots: true,
        },
      })
    }),

  delete: publicProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      await ctx.prisma.shiftGroup.delete({
        where: { id: input.id },
      })
    }),

  // 時間槽管理
  addTimeSlot: publicProcedure
    .input(CreateTimeSlotSchema)
    .mutation(async ({ ctx, input }) => {
      return ctx.prisma.shiftTimeSlot.create({
        data: input,
      })
    }),

  updateTimeSlot: publicProcedure
    .input(z.object({
      id: z.string(),
      data: CreateTimeSlotSchema.omit({ shiftGroupId: true }).partial(),
    }))
    .mutation(async ({ ctx, input }) => {
      return ctx.prisma.shiftTimeSlot.update({
        where: { id: input.id },
        data: input.data,
      })
    }),

  deleteTimeSlot: publicProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      await ctx.prisma.shiftTimeSlot.delete({
        where: { id: input.id },
      })
    }),
})