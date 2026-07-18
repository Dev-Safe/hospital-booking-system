const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// Represents recurring weekly availability windows for a doctor,
// used by the smart slot-suggestion engine to compute open slots.
const DoctorAvailability = sequelize.define('DoctorAvailability', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  doctorId: {
    type: DataTypes.UUID,
    allowNull: false
  },
  dayOfWeek: {
    // 0 = Sunday ... 6 = Saturday
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: { min: 0, max: 6 }
  },
  startTime: {
    type: DataTypes.TIME,
    allowNull: false
  },
  endTime: {
    type: DataTypes.TIME,
    allowNull: false
  },
  slotLengthMinutes: {
    type: DataTypes.INTEGER,
    defaultValue: 30
  }
}, {
  tableName: 'doctor_availabilities',
  timestamps: true
});

module.exports = DoctorAvailability;
