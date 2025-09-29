import { z } from 'zod'
import { router, publicProcedure } from '../lib/trpc'

const CreateTeamSchema = z.object({
  driverId: z.string(),
  busId: z.string(),
  name: z.string().optional(),
  priority: z.number().default(1),
})

const UpdateTeamSchema = z.object({
  name: z.string().optional(),
  priority: z.number().optional(),
  isActive: z.boolean().optional(),
})

export const teamsRouter = router({
  list: publicProcedure
    .input(z.object({
      isActive: z.boolean().optional(),
      driverId: z.string().optional(),
      busId: z.string().optional(),
    }))
    .query(async ({ ctx, input }) => {
      const where: any = {}
      
      if (input.isActive !== undefined) {
        where.isActive = input.isActive
      }
      
      if (input.driverId) {
        where.driverId = input.driverId
      }
      
      if (input.busId) {
        where.busId = input.busId
      }
      
      return ctx.prisma.driverBusTeam.findMany({
        where,
        include: {
          driver: {
            include: {
              shiftGroup: true,
            },
          },
          bus: true,
        },
        orderBy: [
          { priority: 'asc' },
          { createdAt: 'desc' },
        ],
      })
    }),

  create: publicProcedure
    .input(CreateTeamSchema)
    .mutation(async ({ ctx, input }) => {
      // 檢查司機和公車是否存在
      const driver = await ctx.prisma.driver.findUnique({
        where: { id: input.driverId },
      })
      
      if (!driver) {
        throw new Error('司機不存在')
      }
      
      const bus = await ctx.prisma.bus.findUnique({
        where: { id: input.busId },
      })
      
      if (!bus) {
        throw new Error('公車不存在')
      }
      
      // 檢查是否已存在相同的組合
      const existingTeam = await ctx.prisma.driverBusTeam.findUnique({
        where: {
          driverId_busId: {
            driverId: input.driverId,
            busId: input.busId,
          },
        },
      })
      
      if (existingTeam) {
        throw new Error('此司機和公車的組合已存在')
      }
      
      // 生成組合名稱
      const name = input.name || `${driver.name}-${bus.plateNumber}`
      
      return ctx.prisma.driverBusTeam.create({
        data: {
          ...input,
          name,
        },
        include: {
          driver: {
            include: {
              shiftGroup: true,
            },
          },
          bus: true,
        },
      })
    }),

  update: publicProcedure
    .input(z.object({ 
      id: z.string(), 
      data: UpdateTeamSchema 
    }))
    .mutation(async ({ ctx, input }) => {
      return ctx.prisma.driverBusTeam.update({
        where: { id: input.id },
        data: input.data,
        include: {
          driver: {
            include: {
              shiftGroup: true,
            },
          },
          bus: true,
        },
      })
    }),

  delete: publicProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      await ctx.prisma.driverBusTeam.delete({
        where: { id: input.id },
      })
    }),

  // 批量建立組合
  createBatch: publicProcedure
    .input(z.array(CreateTeamSchema))
    .mutation(async ({ ctx, input }) => {
      const results = []
      
      for (const teamData of input) {
        try {
          // 檢查司機和公車是否存在
          const driver = await ctx.prisma.driver.findUnique({
            where: { id: teamData.driverId },
          })
          
          const bus = await ctx.prisma.bus.findUnique({
            where: { id: teamData.busId },
          })
          
          if (!driver || !bus) {
            results.push({
              success: false,
              error: '司機或公車不存在',
              data: teamData,
            })
            continue
          }
          
          // 檢查是否已存在相同的組合
          const existingTeam = await ctx.prisma.driverBusTeam.findUnique({
            where: {
              driverId_busId: {
                driverId: teamData.driverId,
                busId: teamData.busId,
              },
            },
          })
          
          if (existingTeam) {
            results.push({
              success: false,
              error: '組合已存在',
              data: teamData,
            })
            continue
          }
          
          // 生成組合名稱
          const name = teamData.name || `${driver.name}-${bus.plateNumber}`
          
          const team = await ctx.prisma.driverBusTeam.create({
            data: {
              ...teamData,
              name,
            },
            include: {
              driver: {
                include: {
                  shiftGroup: true,
                },
              },
              bus: true,
            },
          })
          
          results.push({
            success: true,
            data: team,
          })
        } catch (error) {
          results.push({
            success: false,
            error: error instanceof Error ? error.message : '未知錯誤',
            data: teamData,
          })
        }
      }
      
      return results
    }),

  // 更新優先級
  updatePriorities: publicProcedure
    .input(z.array(z.object({
      id: z.string(),
      priority: z.number(),
    })))
    .mutation(async ({ ctx, input }) => {
      const updates = input.map(({ id, priority }) =>
        ctx.prisma.driverBusTeam.update({
          where: { id },
          data: { priority },
        })
      )
      
      await Promise.all(updates)
      
      return { success: true, updated: input.length }
    }),
})