const express = require('express');
const router = express.Router();
const appointmentController = require('../controllers/appointmentController');
const { authenticate, authorize } = require('../middleware/auth');

router.post('/', authenticate, authorize('patient'), appointmentController.bookAppointment);
router.get('/mine', authenticate, appointmentController.listMyAppointments);
router.patch('/:id/cancel', authenticate, appointmentController.cancelAppointment);
router.patch('/:id/confirm', authenticate, authorize('doctor', 'admin'), appointmentController.confirmAppointment);

module.exports = router;
