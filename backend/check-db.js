const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

async function main() {
  console.log('📊 檢查資料庫內容...\n')

  const drivers = await prisma.driver.findMany({
    include: { shiftGroup: true }
  })
  console.log('司機資料:')
  drivers.forEach(d => console.log(`- ${d.name} (${d.employeeId}) - ${d.status} - ${d.shiftGroup?.name || '無班別'}`))

  const buses = await prisma.bus.findMany()
  console.log('\n公車資料:')
  buses.forEach(b => console.log(`- ${b.plateNumber} (${b.model}) - ${b.seats}人座 - ${b.status}`))

  const shifts = await prisma.shift.findMany()
  console.log('\n班次資料:')
  shifts.forEach(s => console.log(`- ${s.name} (${s.startTime}-${s.endTime}) - ${s.shiftType}`))

  const shiftGroups = await prisma.shiftGroup.findMany({
    include: { timeSlots: true }
  })
  console.log('\n班別組資料:')
  shiftGroups.forEach(sg => {
    console.log(`- ${sg.name}: ${sg.description}`)
    sg.timeSlots.forEach(ts => console.log(`  時段: ${ts.startTime}-${ts.endTime}`))
  })

  const teams = await prisma.driverBusTeam.findMany({
    include: { driver: true, bus: true }
  })
  console.log('\n組合資料:')
  teams.forEach(t => console.log(`- ${t.name} (優先級: ${t.priority})`))
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())