const Joi = require('joi');
const Appointment = require('../models/Appointment');
const { isSlotFree } = require('../services/slotEngine');
const { appointmentsBookedTotal, appointmentsCancelledTotal } = require('../config/metrics');

const bookSchema = Joi.object({
  doctorId: Joi.string().uuid().required(),
  department: Joi.string().required(),
  scheduledAt: Joi.date().iso().required(),
  durationMinutes: Joi.number().integer().min(10).max(180).default(30),
  reasonForVisit: Joi.string().allow('').optional()
});

exports.bookAppointment = async (req, res, next) => {
  try {
    const { error, value } = bookSchema.validate(req.body);
    if (error) return res.status(400).json({ error: error.details[0].message });

    const free = await isSlotFree(value.doctorId, value.scheduledAt);
    if (!free) {
      return res.status(409).json({ error: 'Requested slot is no longer available' });
    }

    const appointment = await Appointment.create({
      ...value,
      patientId: req.user.id,
      status: 'pending'
    });

    appointmentsBookedTotal.inc({ department: value.department });
    res.status(201).json(appointment);
  } catch (err) {
    next(err);
  }
};

exports.listMyAppointments = async (req, res, next) => {
  try {
    const where = req.user.role === 'doctor'
      ? { doctorId: req.user.id }
      : { patientId: req.user.id };
    const appointments = await Appointment.findAll({ where, order: [['scheduledAt', 'ASC']] });
    res.json(appointments);
  } catch (err) {
    next(err);
  }
};

exports.cancelAppointment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const appointment = await Appointment.findByPk(id);
    if (!appointment) return res.status(404).json({ error: 'Appointment not found' });

    const isOwner = appointment.patientId === req.user.id || appointment.doctorId === req.user.id;
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized to cancel this appointment' });
    }

    appointment.status = 'cancelled';
    await appointment.save();
    appointmentsCancelledTotal.inc();
    res.json(appointment);
  } catch (err) {
    next(err);
  }
};

exports.confirmAppointment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const appointment = await Appointment.findByPk(id);
    if (!appointment) return res.status(404).json({ error: 'Appointment not found' });
    if (appointment.doctorId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Only the assigned doctor or an admin can confirm this appointment' });
    }
    appointment.status = 'confirmed';
    await appointment.save();
    res.json(appointment);
  } catch (err) {
    next(err);
  }
};
