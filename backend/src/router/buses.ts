import { z } from 'zod'
import { router, publicProcedure } from '../lib/trpc'

const CreateBusSchema = z.object({
  plateNumber: z.string().min(1),
  model: z.string().min(1),
  seats: z.number().min(1),
  status: z.enum(['AVAILABLE', 'MAINTENANCE', 'UNAVAILABLE']).default('AVAILABLE'),
})

const UpdateBusSchema = CreateBusSchema.partial()

export const busesRouter = router({
  list: publicProcedure
    .input(z.object({
      status: z.enum(['AVAILABLE', 'MAINTENANCE', 'UNAVAILABLE']).optional(),
      search: z.string().optional(),
    }))
    .query(async ({ ctx, input }) => {
      const where: any = {}
      
      if (input.status) {
        where.status = input.status
      }
      
      if (input.search) {
        where.OR = [
          { plateNumber: { contains: input.search, mode: 'insensitive' } },
          { model: { contains: input.search, mode: 'insensitive' } },
        ]
      }
      
      return ctx.prisma.bus.findMany({
        where,
        orderBy: { createdAt: 'desc' },
      })
    }),

  create: publicProcedure
    .input(CreateBusSchema)
    .mutation(async ({ ctx, input }) => {
      return ctx.prisma.bus.create({
        data: input,
      })
    }),

  update: publicProcedure
    .input(z.object({ 
      id: z.string(), 
      data: UpdateBusSchema 
    }))
    .mutation(async ({ ctx, input }) => {
      return ctx.prisma.bus.update({
        where: { id: input.id },
        data: input.data,
      })
    }),

  delete: publicProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      await ctx.prisma.bus.delete({
        where: { id: input.id },
      })
    }),
})