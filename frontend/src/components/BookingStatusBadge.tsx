import React from 'react';
import { BookingStatus } from '../store/bookingStore';
import { CheckCircle, Clock, Navigation, Wrench, XCircle, AlertCircle } from 'lucide-react';

interface Props { status: BookingStatus; }

const configs: Record<BookingStatus, { label: string; color: string; bg: string; Icon: any }> = {
  requested:  { label: 'Requested',   color: 'text-amber-600',  bg: 'bg-amber-50 border-amber-200',  Icon: Clock },
  accepted:   { label: 'Accepted',    color: 'text-blue-600',   bg: 'bg-blue-50 border-blue-200',    Icon: CheckCircle },
  on_the_way: { label: 'On the Way',  color: 'text-purple-600', bg: 'bg-purple-50 border-purple-200', Icon: Navigation },
  started:    { label: 'In Progress', color: 'text-orange-600', bg: 'bg-orange-50 border-orange-200', Icon: Wrench },
  completed:  { label: 'Completed',   color: 'text-green-700',  bg: 'bg-green-50 border-green-200',  Icon: CheckCircle },
  cancelled:  { label: 'Cancelled',   color: 'text-gray-500',   bg: 'bg-gray-50 border-gray-200',    Icon: XCircle },
  rejected:   { label: 'Rejected',    color: 'text-red-600',    bg: 'bg-red-50 border-red-200',      Icon: AlertCircle },
};

const BookingStatusBadge: React.FC<Props> = ({ status }) => {
  const { label, color, bg, Icon } = configs[status] || configs['requested'];
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full border ${bg} ${color}`}>
      <Icon size={12} />
      {label}
    </span>
  );
};

export default BookingStatusBadge;
