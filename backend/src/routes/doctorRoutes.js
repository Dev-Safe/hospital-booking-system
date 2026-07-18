const express = require('express');
const router = express.Router();
const doctorController = require('../controllers/doctorController');
const { authenticate } = require('../middleware/auth');

router.get('/', authenticate, doctorController.listDoctors);
router.get('/:doctorId/slots', authenticate, doctorController.getDoctorSlots);

module.exports = router;
