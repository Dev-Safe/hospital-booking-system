const { Op } = require('sequelize');
const Appointment = require('../models/Appointment');
const DoctorAvailability = require('../models/DoctorAvailability');

/**
 * Computes the list of open (bookable) time slots for a doctor on a given date,
 * by taking the doctor's recurring weekly availability window and subtracting
 * any slots already booked (status in ['pending', 'confirmed']).
 *
 * This is the "smart" component of the Smart Hospital Booking System: instead
 * of patients guessing free times, the engine derives them deterministically.
 */
async function getAvailableSlots(doctorId, dateISO) {
  const [year, month, day] = dateISO.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  const dayOfWeek = date.getDay();

  const availabilities = await DoctorAvailability.findAll({
    where: { doctorId, dayOfWeek }
  });

  if (availabilities.length === 0) {
    return [];
  }

  const dayStart = new Date(date);
  dayStart.setHours(0, 0, 0, 0);
  const dayEnd = new Date(date);
  dayEnd.setHours(23, 59, 59, 999);

  const existingAppointments = await Appointment.findAll({
    where: {
      doctorId,
      scheduledAt: { [Op.between]: [dayStart, dayEnd] },
      status: { [Op.in]: ['pending', 'confirmed'] }
    }
  });

  const bookedTimes = new Set(
    existingAppointments.map((a) => new Date(a.scheduledAt).toISOString())
  );

  const slots = [];

  for (const availability of availabilities) {
    const [startH, startM] = availability.startTime.split(':').map(Number);
    const [endH, endM] = availability.endTime.split(':').map(Number);
    const slotLength = availability.slotLengthMinutes || 30;

    let cursor = new Date(date);
    cursor.setHours(startH, startM, 0, 0);
    const windowEnd = new Date(date);
    windowEnd.setHours(endH, endM, 0, 0);

    while (cursor < windowEnd) {
      const iso = cursor.toISOString();
      if (!bookedTimes.has(iso) && cursor > new Date()) {
        slots.push(iso);
      }
      cursor = new Date(cursor.getTime() + slotLength * 60000);
    }
  }

  return slots.sort();
}

/**
 * Validates that a requested slot is actually free before committing a booking.
 * Guards against race conditions between two patients booking the same slot.
 */
async function isSlotFree(doctorId, scheduledAtISO) {
  const clash = await Appointment.findOne({
    where: {
      doctorId,
      scheduledAt: scheduledAtISO,
      status: { [Op.in]: ['pending', 'confirmed'] }
    }
  });
  return !clash;
}

module.exports = { getAvailableSlots, isSlotFree };
