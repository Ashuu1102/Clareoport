import Notification from '../models/Notification.model.js';

const sendNotification = async (userId, { type, title, message }) => {
  try {
    const notif = await Notification.create({
      user_id: userId,
      type,
      title,
      message,
    });

    console.log(`🔔 Notification sent to user ${userId}`);
    return notif;
  } catch (err) {
    console.error('❌ Failed to send notification:', err);
  }
};

export default sendNotification;



// Add this in controllers on which u need to send notifications to investors

// await sendNotification(investorId, {
//   type: 'investment_update',
//   title: 'Investment Approved',
//   message: 'Your investment in X scheme has been approved. 🎉',
// });