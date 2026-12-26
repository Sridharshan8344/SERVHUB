import React, { useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, FileText, RefreshCw, MapPin } from 'lucide-react';
import { io } from 'socket.io-client';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import BookingStatusBadge from '../components/BookingStatusBadge';
import { useBookingStore, BookingStatus } from '../store/bookingStore';
import { useAuthStore } from '../store/authStore';

const STAGES: { key: BookingStatus; label: string; emoji: string }[] = [
  { key: 'requested',  label: 'Requested',   emoji: '📋' },
  { key: 'accepted',   label: 'Accepted',    emoji: '✅' },
  { key: 'on_the_way', label: 'On the Way',  emoji: '🚗' },
  { key: 'started',    label: 'In Progress', emoji: '🔧' },
  { key: 'completed',  label: 'Completed',   emoji: '🎉' },
];

const ORDER: BookingStatus[] = ['requested', 'accepted', 'on_the_way', 'started', 'completed'];

const BookingTracker: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentBooking, fetchBooking, updateStatus, updateLocalStatus, isLoading } = useBookingStore();
  const { user } = useAuthStore();
  const socketRef = useRef<any>(null);

  useEffect(() => {
    if (id) fetchBooking(parseInt(id));
  }, [id]);

  // Socket.IO real-time updates
  useEffect(() => {
    if (!id) return;
    socketRef.current = io('/', { transports: ['websocket'] });
    socketRef.current.emit('join_booking', parseInt(id));

    socketRef.current.on('booking_status_update', (data: { bookingId: number; status: BookingStatus }) => {
      if (data.bookingId === parseInt(id)) {
        updateLocalStatus(data.bookingId, data.status);
      }
    });

    return () => socketRef.current?.disconnect();
  }, [id]);

  const currentStageIdx = ORDER.indexOf(currentBooking?.status as BookingStatus);
  const isProvider = user?.role === 'provider';

  const nextStatus: Record<BookingStatus, BookingStatus | null> = {
    requested: 'accepted', accepted: 'on_the_way', on_the_way: 'started', started: 'completed', completed: null, cancelled: null, rejected: null,
  };

  const handleNextStatus = () => {
    if (!currentBooking) return;
    const next = nextStatus[currentBooking.status];
    if (next) updateStatus(currentBooking.id, next);
  };

  if (isLoading || !currentBooking) {
    return (
      <div className="min-h-screen bg-white flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <RefreshCw size={32} className="animate-spin text-brand-deepblue" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-2xl mx-auto w-full px-4 sm:px-6 py-8">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-slate-500 hover:text-brand-deepblue transition-colors mb-6 text-sm font-semibold">
          <ArrowLeft size={16} /> Back to dashboard
        </button>

        {/* Header */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 mb-6 shadow-sm">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-xs text-slate-400 font-mono font-bold tracking-wider">{currentBooking.invoice_number}</p>
              <h2 className="text-2xl font-black text-slate-900 mt-1">
                {isProvider ? currentBooking.customer_name : currentBooking.company_name}
              </h2>
              <p className="text-slate-500 text-sm mt-1 flex items-center gap-1 font-medium">
                <MapPin size={13} className="text-brand-green" />
                {isProvider ? currentBooking.customer_location : currentBooking.provider_location || 'Perundurai'}
              </p>
            </div>
            <BookingStatusBadge status={currentBooking.status} />
          </div>
          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-100">
            <div>
              <p className="text-xs text-slate-400 font-medium">Total Amount</p>
              <p className="text-slate-900 font-black text-xl">₹{currentBooking.total_amount?.toLocaleString('en-IN')}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400 font-medium">Booked On</p>
              <p className="text-slate-700 text-sm font-semibold">{new Date(currentBooking.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
            </div>
          </div>
          {currentBooking.notes && (
            <p className="mt-4 text-sm text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200 italic">
              📝 {currentBooking.notes}
            </p>
          )}
        </div>

        {/* Stepper */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 mb-6 shadow-sm">
          <h3 className="text-slate-900 font-black text-lg mb-6">Booking Lifecycle</h3>
          <div className="relative">
            {/* Progress line background */}
            <div className="absolute left-5 top-5 bottom-5 w-0.5 bg-slate-200" />
            <div
              className="absolute left-5 top-5 w-0.5 bg-gradient-to-b from-brand-deepblue to-brand-green transition-all duration-700"
              style={{ height: `${currentStageIdx < 0 ? 0 : (currentStageIdx / (STAGES.length - 1)) * 100}%` }}
            />

            <div className="space-y-5 relative">
              {STAGES.map((stage, i) => {
                const done = ORDER.indexOf(currentBooking.status as BookingStatus) >= i;
                const active = currentBooking.status === stage.key;
                return (
                  <div key={stage.key} className="flex items-center gap-4">
                    <div className={`relative z-10 w-10 h-10 rounded-full flex items-center justify-center text-lg border-2 transition-all ${
                      active
                        ? 'border-brand-deepblue bg-blue-50 scale-110 shadow-md ring-4 ring-blue-100'
                        : done
                        ? 'border-brand-green bg-green-50 text-brand-green'
                        : 'border-slate-200 bg-slate-50 text-slate-400'
                    }`}>
                      {stage.emoji}
                    </div>
                    <div className="flex-1">
                      <p className={`font-bold text-sm transition-colors ${active ? 'text-brand-deepblue' : done ? 'text-slate-900' : 'text-slate-400'}`}>
                        {stage.label}
                      </p>
                      {active && <p className="text-xs text-brand-blue font-semibold mt-0.5 animate-pulse">● In progress now</p>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Provider action: advance status */}
        {isProvider && nextStatus[currentBooking.status as BookingStatus] && (
          <button onClick={handleNextStatus}
            className="w-full py-4 bg-gradient-to-r from-brand-deepblue to-brand-blue text-white font-bold rounded-2xl hover:opacity-95 active:scale-[0.98] transition-all shadow-md mb-4">
            Mark as: {STAGES.find(s => s.key === nextStatus[currentBooking.status as BookingStatus])?.label} →
          </button>
        )}

        {/* Invoice button (completed) */}
        {currentBooking.status === 'completed' && (
          <button onClick={() => navigate(`/invoice/${currentBooking.id}`)}
            className="w-full py-4 border-2 border-brand-deepblue text-brand-deepblue font-bold rounded-2xl hover:bg-brand-deepblue hover:text-white transition-all flex items-center justify-center gap-2 shadow-sm">
            <FileText size={18} /> Download Official Tax Invoice
          </button>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default BookingTracker;
