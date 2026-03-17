import { useState, useCallback } from 'react';
import { bookingAPI }            from '../utils/api.js';
import { useSocket }             from './useSocket.js';
import toast from 'react-hot-toast';

export function useBooking() {
  const { joinBooking, leaveBooking, on } = useSocket();
  const [booking,       setBooking]       = useState(null);
  const [loading,       setLoading]       = useState(false);
  const [trackingData,  setTrackingData]  = useState(null);

  /* ── Create a booking ──────────────────────────────────────── */
  const createBooking = useCallback(async (payload) => {
    setLoading(true);
    try {
      const { data } = await bookingAPI.create(payload);
      setBooking(data.booking);
      joinBooking(data.booking._id);

      // Listen for real-time updates
      const off1 = on('booking:accepted', (d) => {
        setBooking(prev => ({ ...prev, status: 'accepted', mechanic: d.mechanic }));
        toast.success(`Mechanic ${d.mechanic.name} accepted! ETA: ${d.eta} 🔧`);
      });
      const off2 = on('booking:statusChanged', (d) => {
        setBooking(prev => ({ ...prev, status: d.status }));
      });
      const off3 = on('mechanic:locationUpdated', (d) => {
        setTrackingData(prev => ({ ...prev, mechanicLocation: { lat: d.latitude, lng: d.longitude } }));
      });

      return { success: true, booking: data.booking, cleanup: () => { off1?.(); off2?.(); off3?.(); } };
    } catch (err) {
      const msg = err.response?.data?.message || 'Booking failed';
      toast.error(msg);
      return { success: false, message: msg };
    } finally {
      setLoading(false);
    }
  }, [joinBooking, on]);

  /* ── Cancel a booking ──────────────────────────────────────── */
  const cancelBooking = useCallback(async (id, reason) => {
    setLoading(true);
    try {
      await bookingAPI.cancel(id, reason);
      setBooking(prev => ({ ...prev, status: 'cancelled' }));
      leaveBooking(id);
      toast.success('Booking cancelled');
      return { success: true };
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cancel failed');
      return { success: false };
    } finally {
      setLoading(false);
    }
  }, [leaveBooking]);

  /* ── Fetch booking list ────────────────────────────────────── */
  const [bookings, setBookings] = useState([]);
  const fetchBookings = useCallback(async (params = {}) => {
    try {
      const { data } = await bookingAPI.getAll(params);
      setBookings(data.bookings);
      return data.bookings;
    } catch { return []; }
  }, []);

  return { booking, setBooking, bookings, loading, trackingData, createBooking, cancelBooking, fetchBookings };
}
