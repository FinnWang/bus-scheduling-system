import { z } from 'zod'
import { router, publicProcedure } from '../lib/trpc'

const CreateShiftSchema = z.object({
  name: z.string().min(1),
  startTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
  endTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
  shiftType: z.enum(['MORNING', 'AFTERNOON', 'EVENING', 'NIGHT']),
})

const UpdateShiftSchema = CreateShiftSchema.partial()

export const shiftsRouter = router({
  list: publicProcedure
    .query(async ({ ctx }) => {
      return ctx.prisma.shift.findMany({
        orderBy: { startTime: 'asc' },
      })
    }),

  create: publicProcedure
    .input(CreateShiftSchema)
    .mutation(async ({ ctx, input }) => {
      return ctx.prisma.shift.create({
        data: input,
      })
    }),

  update: publicProcedure
    .input(z.object({ 
      id: z.string(), 
      data: UpdateShiftSchema 
    }))
    .mutation(async ({ ctx, input }) => {
      return ctx.prisma.shift.update({
        where: { id: input.id },
        data: input.data,
      })
    }),

  delete: publicProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      await ctx.prisma.shift.delete({
        where: { id: input.id },
      })
    }),
})