require('dotenv').config();
const sequelize = require('./database');
const User = require('../models/User');
const DoctorAvailability = require('../models/DoctorAvailability');

async function seed() {
  await sequelize.sync({ force: true });

  const admin = await User.create({
    fullName: 'System Admin',
    email: 'admin@hospital.com',
    password: 'Admin@12345',
    role: 'admin'
  });

  const doctor1 = await User.create({
    fullName: 'Dr. Amara Ngwa',
    email: 'amara.ngwa@hospital.com',
    password: 'Doctor@12345',
    role: 'doctor',
    specialty: 'Cardiology',
    department: 'Cardiology'
  });

  const doctor2 = await User.create({
    fullName: 'Dr. Paul Tanyi',
    email: 'paul.tanyi@hospital.com',
    password: 'Doctor@12345',
    role: 'doctor',
    specialty: 'Pediatrics',
    department: 'Pediatrics'
  });

  await User.create({
    fullName: 'Kerl Test Patient',
    email: 'patient@hospital.com',
    password: 'Patient@12345',
    role: 'patient'
  });

  // Monday-Friday, 9am-4pm, 30-minute slots for both doctors
  const availabilityRows = [];
  for (let day = 1; day <= 5; day++) {
    availabilityRows.push({ doctorId: doctor1.id, dayOfWeek: day, startTime: '09:00:00', endTime: '16:00:00', slotLengthMinutes: 30 });
    availabilityRows.push({ doctorId: doctor2.id, dayOfWeek: day, startTime: '09:00:00', endTime: '13:00:00', slotLengthMinutes: 20 });
  }
  await DoctorAvailability.bulkCreate(availabilityRows);

  console.log('Seed complete. Admin:', admin.email, '| Doctors:', doctor1.email, doctor2.email);
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
