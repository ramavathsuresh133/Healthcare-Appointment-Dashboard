import { logger } from '../utils/logger.js';

const onlineUsers = new Map();

/**
 * Helper to get an active socket ID for a user.
 * Returns the most recently connected socket ID if multiple exist.
 */
const getSocketId = (userId) => {
  const userSockets = onlineUsers.get(userId);
  if (userSockets && userSockets.size > 0) {
    return Array.from(userSockets).pop();
  }
  return null;
};

export const setupSocketHandlers = (io) => {
  io.on('connection', (socket) => {
    logger.info(`New socket connection: ${socket.id}`);

    // ==================== PRESENCE EVENTS ====================
    socket.on('user_online', (userId) => {
      const id = String(userId);
      if (!onlineUsers.has(id)) {
        onlineUsers.set(id, new Set());
      }
      onlineUsers.get(id).add(socket.id);

      io.emit('user_status_changed', {
        userId: id,
        status: 'online',
        onlineCount: onlineUsers.size,
      });
      logger.info(`User online: ${id} (Socket: ${socket.id})`);
    });

    socket.on('user_offline', (userId) => {
      const id = String(userId);
      const userSockets = onlineUsers.get(id);
      if (userSockets) {
        userSockets.delete(socket.id);
        if (userSockets.size === 0) {
          onlineUsers.delete(id);
          io.emit('user_status_changed', {
            userId: id,
            status: 'offline',
            onlineCount: onlineUsers.size,
          });
          logger.info(`User offline: ${id}`);
        }
      }
    });

    socket.on('get_online_users', () => {
      socket.emit('online_users_list', Array.from(onlineUsers.keys()));
    });

    // ==================== CHAT EVENTS ====================
    socket.on('join_conversation', (conversationId) => {
      socket.join(conversationId);
      logger.info(`Socket ${socket.id} joined conversation: ${conversationId}`);
    });

    socket.on('leave_conversation', (conversationId) => {
      socket.leave(conversationId);
      logger.info(`Socket ${socket.id} left conversation: ${conversationId}`);
    });

    socket.on('send_message', (message) => {
      io.to(message.conversationId).emit('receive_message', message);
      logger.info(`Message sent in conversation: ${message.conversationId}`);
    });

    socket.on('message_read', (data) => {
      io.to(data.conversationId).emit('message_marked_read', data);
      logger.info(`Message marked as read: ${data.messageId}`);
    });

    socket.on('typing_start', (data) => {
      io.to(data.conversationId).emit('user_typing', {
        userId: data.userId,
        conversationId: data.conversationId,
      });
    });

    socket.on('typing_stop', (data) => {
      io.to(data.conversationId).emit('user_stopped_typing', {
        userId: data.userId,
        conversationId: data.conversationId,
      });
    });

    // ==================== APPOINTMENT EVENTS ====================
    socket.on('appointment_booked', (appointment) => {
      io.emit('new_appointment_created', appointment);
      logger.info(`Appointment booked: ${appointment._id}`);
    });

    socket.on('appointment_confirmed', (appointment) => {
      io.emit('appointment_status_updated', {
        appointmentId: appointment._id,
        status: 'confirmed',
      });
      logger.info(`Appointment confirmed: ${appointment._id}`);
    });

    socket.on('appointment_cancelled', (data) => {
      io.emit('appointment_status_updated', {
        appointmentId: data.appointmentId,
        status: 'cancelled',
        reason: data.reason,
      });
      logger.info(`Appointment cancelled: ${data.appointmentId}`);
    });

    socket.on('appointment_reminder', (data) => {
      const doctorSocketId = getSocketId(data.doctorId);
      if (doctorSocketId) {
        io.to(doctorSocketId).emit('receive_appointment_reminder', data);
      }
    });

    // ==================== NOTIFICATION EVENTS ====================
    socket.on('send_notification', (notification) => {
      const userSocketId = getSocketId(notification.userId);
      if (userSocketId) {
        io.to(userSocketId).emit('new_notification', notification);
        logger.info(`Notification sent to: ${notification.userId}`);
      }
    });

    socket.on('notification_read', (data) => {
      io.emit('notification_marked_read', data);
    });

    // ==================== VIDEO CALL EVENTS (WebRTC SIGNALING) ====================
    socket.on('call_initiate', (data) => {
      const recipientSocketId = getSocketId(data.recipientId);
      if (recipientSocketId) {
        io.to(recipientSocketId).emit('incoming_call', {
          callerId: data.callerId,
          callerName: data.callerName,
          callId: data.callId,
          type: data.type || 'voice',
        });
        logger.info(`Call initiated from ${data.callerId} to ${data.recipientId} (${data.type || 'voice'})`);
      } else {
        // Notify caller that recipient is offline
        socket.emit('call_rejected_by_user');
        logger.info(`Call to ${data.recipientId} failed - user offline`);
      }
    });

    socket.on('call_offer', (data) => {
      const recipientId = String(data.recipientId);
      const recipientSocketId = getSocketId(recipientId);
      if (recipientSocketId) {
        io.to(recipientSocketId).emit('receive_offer', {
          offer: data.offer,
          callerId: data.callerId,
        });
        logger.info(`Call offer forwarded from ${data.callerId} to ${recipientId}`);
      }
    });

    socket.on('call_answer', (data) => {
      const callerId = String(data.callerId);
      const callerSocketId = getSocketId(callerId);
      if (callerSocketId) {
        io.to(callerSocketId).emit('receive_answer', {
          answer: data.answer,
        });
        logger.info(`Call answer forwarded to ${callerId}`);
      }
    });

    socket.on('ice_candidate', (data) => {
      const targetSocketId = getSocketId(data.targetId);
      if (targetSocketId) {
        io.to(targetSocketId).emit('receive_ice_candidate', {
          candidate: data.candidate,
        });
      }
    });

    socket.on('call_end', (data) => {
      const recipientId = String(data.recipientId);
      const recipientSockets = onlineUsers.get(recipientId);
      if (recipientSockets) {
        recipientSockets.forEach(socketId => {
          io.to(socketId).emit('call_ended');
        });
        logger.info(`Call end signal sent to all sockets of user ${data.recipientId}`);
      }
    });

    socket.on('call_rejected', (data) => {
      const callerId = String(data.callerId);
      const callerSockets = onlineUsers.get(callerId);
      if (callerSockets) {
        callerSockets.forEach(socketId => {
          io.to(socketId).emit('call_rejected_by_user');
        });
        logger.info(`Call rejection signal sent to all sockets of user ${data.callerId}`);
      }
    });

    // ==================== DISCONNECT ====================
    socket.on('disconnect', () => {
      logger.info(`Socket disconnected: ${socket.id}`);
      // Remove specific socket from user's online list
      for (let [userId, userSockets] of onlineUsers.entries()) {
        if (userSockets.has(socket.id)) {
          userSockets.delete(socket.id);
          if (userSockets.size === 0) {
            onlineUsers.delete(userId);
            io.emit('user_status_changed', {
              userId,
              status: 'offline',
              onlineCount: onlineUsers.size,
            });
            logger.info(`User fully offline: ${userId}`);
          }
          break;
        }
      }
    });
  });
};

