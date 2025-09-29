import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 開始種子資料...')

  // 清除現有資料 (按依賴順序)
  await prisma.schedule.deleteMany()
  await prisma.driverBusTeam.deleteMany()
  await prisma.shiftTimeSlot.deleteMany()
  await prisma.driver.deleteMany()
  await prisma.bus.deleteMany()
  await prisma.shift.deleteMany()
  await prisma.shiftGroup.deleteMany()

  // 1. 建立班別組資料
  const shiftGroups = await Promise.all([
    prisma.shiftGroup.create({
      data: {
        name: 'A班',
        description: '早班 08:00-15:00',
        color: '#3B82F6',
        timeSlots: {
          create: [
            {
              startTime: '08:00',
              endTime: '15:00',
            },
          ],
        },
      },
    }),
    prisma.shiftGroup.create({
      data: {
        name: 'B班',
        description: '晚班 15:00-23:00',
        color: '#EF4444',
        timeSlots: {
          create: [
            {
              startTime: '15:00',
              endTime: '23:00',
            },
          ],
        },
      },
    }),
    prisma.shiftGroup.create({
      data: {
        name: 'C班',
        description: '分段班 08:00-12:00, 15:00-18:00',
        color: '#10B981',
        timeSlots: {
          create: [
            {
              startTime: '08:00',
              endTime: '12:00',
            },
            {
              startTime: '15:00',
              endTime: '18:00',
            },
          ],
        },
      },
    }),
    prisma.shiftGroup.create({
      data: {
        name: '三拆班',
        description: '三段式班次 08:00-10:00, 12:00-14:00, 16:00-18:00',
        color: '#8B5CF6',
        timeSlots: {
          create: [
            {
              startTime: '08:00',
              endTime: '10:00',
            },
            {
              startTime: '12:00',
              endTime: '14:00',
            },
            {
              startTime: '16:00',
              endTime: '18:00',
            },
          ],
        },
      },
    }),
  ])

  // 2. 建立司機資料並分配班別組
  const drivers = await Promise.all([
    prisma.driver.create({
      data: {
        employeeId: 'D001',
        name: '王大明',
        licenseType: 'professional',
        status: 'available',
        shiftGroupId: shiftGroups[0].id, // A班
      },
    }),
    prisma.driver.create({
      data: {
        employeeId: 'D002',
        name: '李小華',
        licenseType: 'professional',
        status: 'available',
        shiftGroupId: shiftGroups[1].id, // B班
      },
    }),
    prisma.driver.create({
      data: {
        employeeId: 'D003',
        name: '張志強',
        licenseType: 'regular',
        status: 'available',
        shiftGroupId: shiftGroups[2].id, // C班
      },
    }),
    prisma.driver.create({
      data: {
        employeeId: 'D004',
        name: '陳美玲',
        licenseType: 'professional',
        status: 'on_leave',
        shiftGroupId: shiftGroups[3].id, // 三拆班
      },
    }),
  ])

  // 3. 建立公車資料
  const buses = await Promise.all([
    prisma.bus.create({
      data: {
        plateNumber: 'ABC-1234',
        model: '金龍客車 XMQ6127',
        seats: 45,
        status: 'available',
      },
    }),
    prisma.bus.create({
      data: {
        plateNumber: 'DEF-5678',
        model: '宇通客車 ZK6128HGA',
        seats: 42,
        status: 'available',
      },
    }),
    prisma.bus.create({
      data: {
        plateNumber: 'GHI-9012',
        model: '金龍客車 XMQ6106G',
        seats: 35,
        status: 'available',
      },
    }),
    prisma.bus.create({
      data: {
        plateNumber: 'JKL-3456',
        model: '宇通客車 ZK6105HGA',
        seats: 38,
        status: 'maintenance',
      },
    }),
  ])

  // 4. 建立班次資料
  const shifts = await Promise.all([
    prisma.shift.create({
      data: {
        name: '早班',
        startTime: '06:00',
        endTime: '14:00',
        shiftType: 'morning',
      },
    }),
    prisma.shift.create({
      data: {
        name: '中班',
        startTime: '14:00',
        endTime: '22:00',
        shiftType: 'afternoon',
      },
    }),
    prisma.shift.create({
      data: {
        name: '晚班',
        startTime: '22:00',
        endTime: '06:00',
        shiftType: 'night',
      },
    }),
    prisma.shift.create({
      data: {
        name: '日班',
        startTime: '08:00',
        endTime: '18:00',
        shiftType: 'morning',
      },
    }),
  ])

  // 5. 建立司機-公車組合
  const driverBusTeams = await Promise.all([
    prisma.driverBusTeam.create({
      data: {
        name: 'A組-王大明-ABC1234',
        driverId: drivers[0].id,
        busId: buses[0].id,
        priority: 1,
      },
    }),
    prisma.driverBusTeam.create({
      data: {
        name: 'B組-李小華-DEF5678',
        driverId: drivers[1].id,
        busId: buses[1].id,
        priority: 1,
      },
    }),
    prisma.driverBusTeam.create({
      data: {
        name: 'C組-張志強-GHI9012',
        driverId: drivers[2].id,
        busId: buses[2].id,
        priority: 1,
      },
    }),
    // 備用組合
    prisma.driverBusTeam.create({
      data: {
        name: '備用-王大明-DEF5678',
        driverId: drivers[0].id,
        busId: buses[1].id,
        priority: 2,
      },
    }),
  ])

  console.log('✅ 種子資料建立完成!')
  console.log(`📊 建立了 ${drivers.length} 位司機`)
  console.log(`🚌 建立了 ${buses.length} 輛公車`)
  console.log(`⏰ 建立了 ${shifts.length} 個班次`)
  console.log(`🏷️ 建立了 ${shiftGroups.length} 個班別組`)
  console.log(`👥 建立了 ${driverBusTeams.length} 個司機-公車組合`)
}

main()
  .catch((e) => {
    console.error('❌ 種子資料建立失敗:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })