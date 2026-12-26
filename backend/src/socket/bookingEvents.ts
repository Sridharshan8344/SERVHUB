import { Server as SocketIOServer, Socket } from 'socket.io';

export function registerBookingEvents(io: SocketIOServer): void {
  io.on('connection', (socket: Socket) => {
    console.log(`🔌 Socket connected: ${socket.id}`);

    // Join a booking room for real-time updates
    socket.on('join_booking', (bookingId: number) => {
      socket.join(`booking_${bookingId}`);
    });

    // Provider joins their own room for incoming jobs
    socket.on('join_provider', (providerId: number) => {
      socket.join(`provider_${providerId}`);
      console.log(`📍 Provider ${providerId} joined their room`);
    });

    // Customer joins their room
    socket.on('join_customer', (customerId: number) => {
      socket.join(`customer_${customerId}`);
    });

    // Provider accepts a booking
    socket.on('accept_booking', (data: { bookingId: number; providerId: number; customerId: number }) => {
      io.to(`booking_${data.bookingId}`).emit('booking_status_update', {
        bookingId: data.bookingId,
        status: 'accepted',
      });
      io.to(`customer_${data.customerId}`).emit('booking_status_update', {
        bookingId: data.bookingId,
        status: 'accepted',
        message: 'Your booking has been accepted! Provider is on the way.',
      });
    });

    // Provider rejects a booking
    socket.on('reject_booking', (data: { bookingId: number; customerId: number }) => {
      io.to(`customer_${data.customerId}`).emit('booking_status_update', {
        bookingId: data.bookingId,
        status: 'rejected',
        message: 'Your booking was rejected. Please try another provider.',
      });
    });

    // Provider updates location / status
    socket.on('update_booking_status', (data: { bookingId: number; status: string; customerId: number }) => {
      io.to(`booking_${data.bookingId}`).emit('booking_status_update', data);
      io.to(`customer_${data.customerId}`).emit('booking_status_update', data);
    });

    socket.on('disconnect', () => {
      console.log(`🔌 Socket disconnected: ${socket.id}`);
    });
  });
}
