const User = require('../models/User');
const { getAvailableSlots } = require('../services/slotEngine');

exports.listDoctors = async (req, res, next) => {
  try {
    const { department } = req.query;
    const where = { role: 'doctor', isActive: true };
    if (department) where.department = department;

    const doctors = await User.findAll({
      where,
      attributes: ['id', 'fullName', 'specialty', 'department']
    });
    res.json(doctors);
  } catch (err) {
    next(err);
  }
};

exports.getDoctorSlots = async (req, res, next) => {
  try {
    const { doctorId } = req.params;
    const { date } = req.query;
    if (!date) return res.status(400).json({ error: 'Query param "date" (YYYY-MM-DD) is required' });

    const slots = await getAvailableSlots(doctorId, date);
    res.json({ doctorId, date, availableSlots: slots });
  } catch (err) {
    next(err);
  }
};
