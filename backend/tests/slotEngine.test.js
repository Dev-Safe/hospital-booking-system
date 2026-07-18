const { getAvailableSlots, isSlotFree } = require('../src/services/slotEngine');
const Appointment = require('../src/models/Appointment');
const DoctorAvailability = require('../src/models/DoctorAvailability');

jest.mock('../src/models/Appointment');
jest.mock('../src/models/DoctorAvailability');

describe('slotEngine - getAvailableSlots', () => {
  const doctorId = 'doc-123';

  afterEach(() => jest.clearAllMocks());

  it('returns an empty array when the doctor has no availability that day', async () => {
    DoctorAvailability.findAll.mockResolvedValue([]);
    Appointment.findAll.mockResolvedValue([]);

    const futureDate = new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString().split('T')[0];
    const slots = await getAvailableSlots(doctorId, futureDate);

    expect(slots).toEqual([]);
  });

  it('generates 30-minute slots within the availability window, excluding booked ones', async () => {
    const future = new Date(Date.now() + 7 * 24 * 3600 * 1000);
    future.setHours(0, 0, 0, 0);
    const dayOfWeek = future.getDay();

    DoctorAvailability.findAll.mockResolvedValue([
      { doctorId, dayOfWeek, startTime: '09:00:00', endTime: '10:00:00', slotLengthMinutes: 30 }
    ]);

    const bookedSlot = new Date(future);
    bookedSlot.setHours(9, 0, 0, 0);

    Appointment.findAll.mockResolvedValue([
      { doctorId, scheduledAt: bookedSlot, status: 'confirmed' }
    ]);

    const year = future.getFullYear();
    const month = String(future.getMonth() + 1).padStart(2, '0');
    const day = String(future.getDate()).padStart(2, '0');
    const dateISO = `${year}-${month}-${day}`;
    const slots = await getAvailableSlots(doctorId, dateISO);

    // 09:00 slot should be excluded (booked); only 09:30 should remain
    expect(slots.length).toBe(1);
    expect(new Date(slots[0]).getHours()).toBe(9);
    expect(new Date(slots[0]).getMinutes()).toBe(30);
  });
});

describe('slotEngine - isSlotFree', () => {
  afterEach(() => jest.clearAllMocks());

  it('returns true when no clashing appointment exists', async () => {
    Appointment.findOne.mockResolvedValue(null);
    const result = await isSlotFree('doc-1', new Date().toISOString());
    expect(result).toBe(true);
  });

  it('returns false when a clashing appointment exists', async () => {
    Appointment.findOne.mockResolvedValue({ id: 'appt-1' });
    const result = await isSlotFree('doc-1', new Date().toISOString());
    expect(result).toBe(false);
  });
});
