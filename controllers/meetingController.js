// ----- controllers/meetingController.js -----
import Meeting from '../models/Meeting.js';
import InvestorUpdate from '../models/InvestorUpdate.js';
import sendEmail from '../utils/sendEmail.js';
import User from '../models/user.model.js';
import sendNotification from '../utils/sendNotification.js';
import Investment from '../models/Investment.model.js';

export const scheduleMeetingController = async (req, res) => {
  try {
    const financer_id = req.userId; // from authMiddleware
    const {
      investor_id,
      meeting_date,
      meeting_time,
      meeting_platform,
      meeting_link,
      description
    } = req.body;

    // Debug logs
    console.log('📥 scheduleMeeting payload:', req.body);
    console.log('📥 financer_id from token:', financer_id);

    const meeting = await Meeting.create({
      financer_id,
      investor_id,
      meeting_date,
      meeting_time,
      meeting_platform,
      meeting_link,
      description
    });

    const investor = await User.findById(investor_id);
    if (!investor) {
      return res.status(404).json({ message: 'Investor not found' });
    }

    const emailText = `You have a meeting scheduled on ${new Date(meeting.meeting_date).toDateString()} at ${meeting.meeting_time} via ${meeting.meeting_platform}.\n\nMeeting Link: ${meeting.meeting_link}`;
    await sendEmail(investor.email, 'Meeting Scheduled', emailText);

    await sendNotification(investor._id, {
      type: 'meeting',
      title: 'Meeting Scheduled',
      message: `Meeting on ${new Date(meeting.meeting_date).toDateString()} at ${meeting.meeting_time}`
    });

    res.status(201).json({ message: 'Meeting scheduled successfully', data: meeting });
  } catch (error) {
    console.error('❌ scheduleMeeting error:', error);
    if (error.name === 'ValidationError') {
      // Mongoose validation error
      const errors = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({ error: errors.join(', ') });
    }
    res.status(500).json({ error: error.message });
  }
};

export const markMeetingCompletedController = async (req, res) => {
  try {
    const meeting = await Meeting.findByIdAndUpdate(
      req.params.id,
      { status: 'Completed', updated_at: new Date() },
      { new: true }
    );

    // 🔍 Find one investment by this financer
    const investment = await Investment.findOne({ financer_id: meeting.financer_id });

    if (!investment) {
      return res.status(400).json({ error: 'No investment found for this financer' });
    }

    // 📝 Create update
    await InvestorUpdate.create({
      financer_id: meeting.financer_id,
      investor_id: meeting.investor_id,
      investment_id: investment._id, // ✅ Now valid
      update_description: `Meeting completed on ${meeting.meeting_date}`
    });

    // 🔔 Notify investor
    await sendNotification(meeting.investor_id, {
      type: 'meeting',
      title: 'Meeting Completed',
      message: `Your meeting on ${meeting.meeting_date} has been marked as completed.`
    });

    res.json({ message: 'Meeting marked as completed and update created', data: meeting });
  } catch (error) {
    console.error('❌ Error in markMeetingCompletedController:', error);
    res.status(500).json({ error: error.message });
  }
};

// Edit meeting details by ID
export const editMeetingController = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedData = req.body;

    const updatedMeeting = await Meeting.findByIdAndUpdate(
      id,
      { ...updatedData, updated_at: new Date() },
      { new: true }
    );

    if (!updatedMeeting) {
      return res.status(404).json({ message: 'Meeting not found' });
    }

    const investor = await User.findById(updatedMeeting.investor_id);
    if (!investor) {
      return res.status(404).json({ message: 'Investor not found' });
    }

    const emailText = `Your meeting has been updated.\nNew Date: ${updatedMeeting.meeting_date}\nNew Time: ${updatedMeeting.meeting_time}\nPlatform: ${updatedMeeting.meeting_platform}\nLink: ${updatedMeeting.meeting_link}`;
    await sendEmail(investor.email, 'Meeting Updated', emailText);

    // Notify investor
    await sendNotification(updatedMeeting.investor_id, {
      type: 'meeting',
      title: 'Meeting Updated',
      message: `Your meeting has been updated to ${updatedMeeting.meeting_date} at ${updatedMeeting.meeting_time}.`
    });

    res.json({ message: 'Meeting updated successfully', data: updatedMeeting });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


// ✅ Get all meetings, optionally filter by status via params with the pagination system so response dont have to face extra load while fetching

// Get all meetings, optionally filter by status via params

export const getMeetingHistoryController = async (req, res) => {
  try {
    const { status, page, limit } = req.params;
    const pageInt = parseInt(page);
    const limitInt = parseInt(limit);
    const skip = (pageInt - 1) * limitInt;

    const filter = status === 'all' ? {} : { status };
    const total = await Meeting.countDocuments(filter);

    if (skip >= total) {
      return res.status(404).json({
        message: "Page not found",
        data: [],
        pagination: {
          total,
          page: pageInt,
          limit: limitInt,
          pages: Math.ceil(total / limitInt)
        }
      });
    }

    const meetings = await Meeting.find(filter)
      .sort({ meeting_date: -1 })
      .skip(skip)
      .limit(limitInt);

    res.json({
      message: 'Meetings fetched successfully',
      data: meetings,
      pagination: {
        total,
        page: pageInt,
        limit: limitInt,
        pages: Math.ceil(total / limitInt)
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


// for investor
export const getAllMeetingsForInvestorController = async (req, res) => {
  try {
    const investorId = req.userId;

    const today = new Date();

    // Fetch all meetings for this investor
    const allMeetings = await Meeting.find({ investor_id: investorId })
      .sort({ meeting_date: -1 })
      .populate('financer_id', 'name email');

    // Group them
    const scheduled = [];
    const completed = [];
    const cancelled = [];

    allMeetings.forEach((meeting) => {
      switch (meeting.status) {
        case 'Scheduled':
          if (meeting.meeting_date >= today) {
            scheduled.push(meeting);
          }
          break;
        case 'Completed':
          completed.push(meeting);
          break;
        case 'Cancelled':
          cancelled.push(meeting);
          break;
      }
    });

    res.json({
      success: true,
      data: {
        scheduled,
        completed,
        cancelled
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// get all meeting history associated with specific financer
export const getMeetingsByFinancerController = async (req, res) => {
  try {
    const financer_id = req.userId; // From JWT middleware
    const { status = 'all', page = 1, limit = 10 } = req.query;

    const pageInt = parseInt(page);
    const limitInt = parseInt(limit);
    const skip = (pageInt - 1) * limitInt;

    const filter = { financer_id };
    if (status !== 'all') {
      filter.status = status;
    }

    const total = await Meeting.countDocuments(filter);

    const meetings = await Meeting.find(filter)
      .sort({ meeting_date: -1 })
      .skip(skip)
      .limit(limitInt)
      .populate('investor_id', 'name email') // optional
      .populate('financer_id', 'name email'); // optional

    res.json({
      message: 'Meetings fetched successfully',
      data: meetings,
      pagination: {
        total,
        page: pageInt,
        limit: limitInt,
        pages: Math.ceil(total / limitInt)
      }
    });
  } catch (error) {
    console.error('❌ getMeetingsByFinancerController error:', error);
    res.status(500).json({ error: error.message });
  }
};