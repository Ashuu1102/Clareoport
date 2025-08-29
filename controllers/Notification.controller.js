import Notification from '../models/Notification.model.js';

export const getMyNotifications = async (req, res) => {
  try {
    const { type } = req.query;

    const twoWeeksAgo = new Date();
    twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14); // 14 days back

    const filter = {
      user_id: req.userId,
      created_at: { $gte: twoWeeksAgo },
    };

    if (type) filter.type = type;

    const notifications = await Notification.find(filter).sort({ created_at: -1 });

    res.json({ success: true, data: notifications });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const markNotificationAsRead = async (req, res) => {
  try {
    const { notificationId } = req.params;

    const updated = await Notification.findOneAndUpdate(
      { _id: notificationId, user_id: req.userId },
      { read: true },
      { new: true }
    );

    if (!updated) return res.status(404).json({ message: 'Notification not found' });

    res.json({ success: true, message: 'Marked as read', data: updated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


export const markAllNotificationsAsRead = async (req, res) => {
  try {
    await Notification.updateMany({ user_id: req.userId, read: false }, { read: true });
    res.json({ success: true, message: 'All notifications marked as read' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

