import express from 'express';
import cors from 'cors';
import cookieParser from "cookie-parser"
import authMiddleware from './middlewares/authMiddleware.js';

const app = express();

app.use(cors({
    origin: process.env.CORS_ORIGIN,
    credentials: true
}))

app.use(express.json({limit: "16kb"}))
app.use(express.urlencoded({extended: true, limit: "16kb"}))
app.use(express.static("public"))
app.use(cookieParser())


//test route for the authmiddleware
app.get('/test-protected', authMiddleware, (req, res) => {
  res.status(200).json({ message: 'Access granted ✅', userId: req.userId });
});

// routes import
import authRoutes from './routes/authRoutes.js';
import investmentRoutes from './routes/investment.route.js';
import investmentTypesRoutes from './routes/investmentTypes.route.js'; 
import closureRoutes from './routes/closure.route.js';
import ticketRoutes from './routes/tickets.route.js';
import blogRoutes from './routes/blog.route.js';
import investorUpdateRoutes from './routes/investorUpdateRoutes.js';
import updateDocumentRoutes from './routes/updateDocumentRoutes.js';
import meetingRoutes from './routes/meetingRoutes.js';
import chatRoutes from './routes/chat.route.js';
import adminRoutes from './routes/admin.route.js';
import publicDocumentRoutes from './routes/publicDocument.route.js'
import notificationRoutes from './routes/notification.route.js'
import fundRoutes from './routes/fundAllocation.routes.js'
import portfolioRoutes from './routes/portfolio.route.js';
import financerDashboardRoutes from './routes/financerDashboard.route.js';
import router from './routes/authRoutes.js';

// routes declaration
app.use('/auth', authRoutes);
app.use('/investment', investmentRoutes);
app.use('/investment-types', investmentTypesRoutes);
app.use('/closure', closureRoutes);
app.use('/tickets', ticketRoutes);
app.use('/blog', blogRoutes);
app.use('/investor-updates', investorUpdateRoutes);
app.use('/update-documents', updateDocumentRoutes);
app.use('/meetings', meetingRoutes);
app.use('/chat', chatRoutes);
app.use('/admin', adminRoutes);
app.use('/public-documents', publicDocumentRoutes);
app.use('/notifications', notificationRoutes)
app.use('/fund', fundRoutes)
app.use('/portfolio', portfolioRoutes);
app.use('/financer-dashboard', financerDashboardRoutes);

export {app}