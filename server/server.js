import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import session from 'express-session';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from './models/User.js';
import Ride from './models/Ride.js';
import Booking from './models/Booking.js';
import Notification from './models/Notification.js';

dotenv.config();

const app = express();

// ─── Middleware ────────────────────────────────────────────────────────────────
app.use(cors({
    origin: ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:5175'],
    credentials: true
}));
app.use(express.json());

// Session (only needed for Passport OAuth flow — not for storing logged-in state)
app.use(session({
    secret: process.env.SESSION_SECRET || 'waymate_secret_key',
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false } // false = works over http (localhost)
}));

app.use(passport.initialize());
app.use(passport.session());

// ─── MongoDB Connection ────────────────────────────────────────────────────────
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/waymate';
mongoose.connect(MONGO_URI)
    .then(() => console.log('✅ MongoDB Connected Successfully'))
    .catch(err => console.error('❌ MongoDB Connection Error:', err.message));

// ─── JWT Helper ────────────────────────────────────────────────────────────────
const JWT_SECRET = process.env.JWT_SECRET || 'waymate_jwt_fallback_secret';

function generateToken(user) {
    return jwt.sign(
        { id: user._id, name: user.name, email: user.email, role: user.role },
        JWT_SECRET,
        { expiresIn: '7d' }
    );
}

async function createNotification({ userId, type, title, message, rideId }) {
    try {
        const n = new Notification({
            userId,
            type,
            title,
            message,
            rideId: rideId || undefined
        });
        await n.save();
    } catch (e) {
        console.error('createNotification:', e.message);
    }
}

// ─── Passport Config ──────────────────────────────────────────────────────────
passport.serializeUser((user, done) => done(null, user.id));

passport.deserializeUser(async (id, done) => {
    try {
        const user = await User.findById(id);
        done(null, user);
    } catch (err) {
        done(err, null);
    }
});

passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: 'http://localhost:5000/auth/google/callback'
},
    async (accessToken, refreshToken, profile, done) => {
        try {
            // Check if user already exists by googleId
            let user = await User.findOne({ googleId: profile.id });

            if (!user) {
                // Also check if an email-based account exists with same email
                user = await User.findOne({ email: profile.emails[0].value });

                if (user) {
                    // Link Google to existing email account
                    user.googleId = profile.id;
                    user.authProvider = 'google';
                    await user.save();
                } else {
                    // Brand new user — create them
                    user = new User({
                        googleId: profile.id,
                        name: profile.displayName,
                        email: profile.emails[0].value,
                        authProvider: 'google'
                    });
                    await user.save();
                }
            }

            return done(null, user);
        } catch (err) {
            console.error('Google Auth Strategy Error:', err.message);
            return done(err, null);
        }
    }
));

// ─── AUTHENTICATION ROUTES ─────────────────────────────────────────────────────

// ── Email Signup ──
app.post('/api/auth/signup', async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ error: 'All fields are required' });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ error: 'Email already registered. Please log in instead.' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = new User({
            name,
            email,
            password: hashedPassword,
            authProvider: 'email'
        });

        await user.save();
        console.log('✅ New user registered:', email);

        const token = generateToken(user);

        res.status(201).json({
            message: 'Account created successfully',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (err) {
        console.error('Signup Error:', err.message);
        res.status(500).json({ error: 'Server error during signup. Please try again.' });
    }
});

// ── Email Login ──
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password are required' });
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        // Block Google-only accounts from logging in with password
        if (user.authProvider === 'google' && !user.password) {
            return res.status(401).json({ error: 'This account uses Google Sign-In. Please click "Continue with Google".' });
        }

        const isValidPassword = await bcrypt.compare(password, user.password);
        if (!isValidPassword) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        console.log('✅ User logged in:', email);

        const token = generateToken(user);

        res.status(200).json({
            message: 'Login successful',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (err) {
        console.error('Login Error:', err.message);
        res.status(500).json({ error: 'Server error during login. Please try again.' });
    }
});

// ── Get Current User (JWT protected) ──
app.get('/api/auth/me', async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ error: 'No token provided' });
        }

        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, JWT_SECRET);

        const user = await User.findById(decoded.id).select('-password');
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json({ user });
    } catch (err) {
        res.status(401).json({ error: 'Invalid or expired token' });
    }
});

// ── Update User Profile (JWT protected) ──
app.put('/api/auth/profile', async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ error: 'No token provided' });
        }

        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, JWT_SECRET);

        const allowed = [
            'name', 'phone', 'gender', 'dob', 'license', 'bank', 'vehicles',
            'emergencyContact', 'homeAddress', 'workAddress'
        ];
        const updates = {};
        for (const key of allowed) {
            if (req.body[key] !== undefined) {
                updates[key] = req.body[key];
            }
        }

        const user = await User.findByIdAndUpdate(
            decoded.id,
            { $set: updates },
            { new: true, runValidators: true }
        ).select('-password');

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.status(200).json({
            message: 'Profile updated successfully',
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                phone: user.phone,
                gender: user.gender,
                dob: user.dob,
                license: user.license,
                bank: user.bank,
                vehicles: user.vehicles,
                emergencyContact: user.emergencyContact,
                homeAddress: user.homeAddress,
                workAddress: user.workAddress
            }
        });

    } catch (err) {
        console.error('Profile Update Error:', err.message);
        if (err.name === 'JsonWebTokenError') {
             return res.status(401).json({ error: 'Invalid token' });
        }
        res.status(500).json({ error: 'Failed to update profile' });
    }
});

// ─── RIDE & BOOKING ROUTES ──────────────────────────────────────────────────

// ── Offer a Ride (Driver) ──
app.post('/api/rides', async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ error: 'No token provided' });
        }

        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, JWT_SECRET);

        const { from, to, date, time, seatsAvailable, price, vehicleId } = req.body;

        if (!from || !to || !date || !time || !seatsAvailable || !price || !vehicleId) {
            return res.status(400).json({ error: 'All fields are required' });
        }

        const newRide = new Ride({
            driverId: decoded.id,
            vehicleId,
            from,
            to,
            date: new Date(date),
            time,
            seatsAvailable,
            price
        });

        await newRide.save();
        res.status(201).json({ message: 'Ride offered successfully', ride: newRide });
    } catch (err) {
        console.error('Offer Ride Error:', err.message);
        res.status(500).json({ error: 'Failed to offer ride' });
    }
});

// ── Get Driver Rides ──
app.get('/api/rides/driver', async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ error: 'No token provided' });
        }

        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, JWT_SECRET);

        const rides = await Ride.find({ driverId: decoded.id }).sort({ date: 1, time: 1 });
        res.json({ rides });
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch rides' });
    }
});

// ── Search Rides (Rider) ──
app.get('/api/rides/search', async (req, res) => {
    try {
        const { from, to, date } = req.query;
        let query = { status: 'scheduled', seatsAvailable: { $gt: 0 } };

        if (from) query.from = { $regex: from, $options: 'i' };
        if (to) query.to = { $regex: to, $options: 'i' };
        if (date) {
            const searchDate = new Date(date);
            const startOfDay = new Date(searchDate.setHours(0,0,0,0));
            const endOfDay = new Date(searchDate.setHours(23,59,59,999));
            query.date = { $gte: startOfDay, $lte: endOfDay };
        }

        const rides = await Ride.find(query).populate('driverId', 'name rating').sort({ date: 1, time: 1 });
        res.json({ rides });
    } catch (err) {
        res.status(500).json({ error: 'Search failed' });
    }
});

// ── Book a Ride & Payment (Rider) — pending until driver accepts ──
app.post('/api/bookings', async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ error: 'No token provided' });
        }

        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, JWT_SECRET);

        const { rideId, amount, seatsBooked, paymentMethod } = req.body;

        const ride = await Ride.findById(rideId);
        if (!ride) return res.status(404).json({ error: 'Ride not found' });
        if (ride.status !== 'scheduled') {
            return res.status(400).json({ error: 'This ride is not open for booking' });
        }
        if (ride.seatsAvailable < seatsBooked) return res.status(400).json({ error: 'Not enough seats available' });

        const booking = new Booking({
            riderId: decoded.id,
            rideId,
            amount,
            seatsBooked,
            paymentMethod,
            paymentStatus: 'paid',
            status: 'pending'
        });

        await booking.save();

        ride.seatsAvailable -= seatsBooked;
        await ride.save();

        const rider = await User.findById(decoded.id).select('name');
        await createNotification({
            userId: ride.driverId,
            type: 'ride_request',
            title: 'New ride request',
            message: `${rider?.name || 'A rider'} requested to join your ride (${ride.from} → ${ride.to}).`,
            rideId: ride._id
        });

        res.status(201).json({
            message: 'Booking request sent! The driver will confirm shortly.',
            booking
        });
    } catch (err) {
        console.error('Booking Error:', err.message);
        res.status(500).json({ error: 'Booking failed' });
    }
});

// ── Single ride (for booking page / details) ──
app.get('/api/rides/:rideId', async (req, res) => {
    try {
        const ride = await Ride.findById(req.params.rideId).populate('driverId', 'name email phone vehicles');
        if (!ride) return res.status(404).json({ error: 'Ride not found' });
        res.json({ ride });
    } catch (err) {
        res.status(500).json({ error: 'Failed to load ride' });
    }
});

// ── Driver: bookings on my rides (ride requests) ──
app.get('/api/bookings/driver', async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ error: 'No token provided' });
        }
        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, JWT_SECRET);

        const myRides = await Ride.find({ driverId: decoded.id }).select('_id');
        const rideIds = myRides.map((r) => r._id);

        const status = req.query.status;
        const query = { rideId: { $in: rideIds } };
        if (status === 'pending') query.status = 'pending';

        const bookings = await Booking.find(query)
            .populate('riderId', 'name email phone')
            .populate('rideId')
            .sort({ bookingDate: -1 });

        res.json({ bookings });
    } catch (err) {
        console.error('Driver bookings error:', err.message);
        res.status(500).json({ error: 'Failed to fetch bookings' });
    }
});

// ── Driver: accept booking request ──
app.patch('/api/bookings/:bookingId/accept', async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ error: 'No token provided' });
        }
        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, JWT_SECRET);

        const booking = await Booking.findById(req.params.bookingId).populate('rideId');
        if (!booking) return res.status(404).json({ error: 'Booking not found' });
        if (String(booking.rideId.driverId) !== String(decoded.id)) {
            return res.status(403).json({ error: 'Not your ride' });
        }
        if (booking.status !== 'pending') {
            return res.status(400).json({ error: 'Booking is not pending' });
        }

        booking.status = 'confirmed';
        await booking.save();

        const driver = await User.findById(decoded.id).select('name');
        const riderTargetId = booking.riderId._id || booking.riderId;
        const r = booking.rideId;
        await createNotification({
            userId: riderTargetId,
            type: 'booking_confirmed',
            title: 'Booking confirmed',
            message: `${driver?.name || 'Your driver'} confirmed your ride (${r.from} → ${r.to}).`,
            rideId: r._id
        });

        res.json({ message: 'Booking accepted', booking });
    } catch (err) {
        console.error('Accept booking error:', err.message);
        res.status(500).json({ error: 'Failed to accept booking' });
    }
});

// ── Driver: reject booking request (restores seats) ──
app.patch('/api/bookings/:bookingId/reject', async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ error: 'No token provided' });
        }
        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, JWT_SECRET);

        const booking = await Booking.findById(req.params.bookingId).populate('rideId');
        if (!booking) return res.status(404).json({ error: 'Booking not found' });
        if (String(booking.rideId.driverId) !== String(decoded.id)) {
            return res.status(403).json({ error: 'Not your ride' });
        }
        if (booking.status !== 'pending') {
            return res.status(400).json({ error: 'Only pending requests can be rejected' });
        }

        const ride = await Ride.findById(booking.rideId._id);
        ride.seatsAvailable += booking.seatsBooked;
        await ride.save();

        booking.status = 'cancelled';
        await booking.save();

        const driver = await User.findById(decoded.id).select('name');
        const riderTargetId = booking.riderId._id || booking.riderId;
        const r = booking.rideId;
        await createNotification({
            userId: riderTargetId,
            type: 'booking_declined',
            title: 'Booking request declined',
            message: `${driver?.name || 'The driver'} declined your booking request (${r.from} → ${r.to}).`,
            rideId: r._id
        });

        res.json({ message: 'Booking declined', booking });
    } catch (err) {
        console.error('Reject booking error:', err.message);
        res.status(500).json({ error: 'Failed to reject booking' });
    }
});

// ── Driver: start ride (scheduled → active) ──
app.patch('/api/rides/:rideId/start', async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ error: 'No token provided' });
        }
        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, JWT_SECRET);

        const ride = await Ride.findById(req.params.rideId).populate('driverId', 'name');
        if (!ride) return res.status(404).json({ error: 'Ride not found' });
        if (String(ride.driverId._id || ride.driverId) !== String(decoded.id)) {
            return res.status(403).json({ error: 'Not your ride' });
        }
        if (ride.status !== 'scheduled') {
            return res.status(400).json({ error: 'Only scheduled rides can be started' });
        }

        ride.status = 'active';
        ride.rideStartedAt = new Date();
        await ride.save();

        const driverName = ride.driverId?.name || 'Driver';
        const confirmed = await Booking.find({ rideId: ride._id, status: 'confirmed' });
        for (const b of confirmed) {
            await createNotification({
                userId: b.riderId,
                type: 'ride_started',
                title: 'Ride started',
                message: `${driverName} started your ride (${ride.from} → ${ride.to}). Open live tracking to follow along.`,
                rideId: ride._id
            });
        }

        res.json({ message: 'Ride started', ride });
    } catch (err) {
        console.error('Start ride error:', err.message);
        res.status(500).json({ error: 'Failed to start ride' });
    }
});

// ── Driver: complete ride (active → completed, mark bookings) ──
app.patch('/api/rides/:rideId/complete', async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ error: 'No token provided' });
        }
        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, JWT_SECRET);

        const ride = await Ride.findById(req.params.rideId).populate('driverId', 'name');
        if (!ride) return res.status(404).json({ error: 'Ride not found' });
        if (String(ride.driverId._id || ride.driverId) !== String(decoded.id)) {
            return res.status(403).json({ error: 'Not your ride' });
        }
        if (ride.status !== 'active') {
            return res.status(400).json({ error: 'Only an ongoing ride can be completed' });
        }

        const driverName = ride.driverId?.name || 'Driver';
        const driverUserId = ride.driverId._id || ride.driverId;

        ride.status = 'completed';
        await ride.save();

        await Booking.updateMany(
            { rideId: ride._id, status: 'confirmed' },
            { $set: { status: 'completed' } }
        );

        const completedBookings = await Booking.find({ rideId: ride._id, status: 'completed' });
        for (const b of completedBookings) {
            await createNotification({
                userId: b.riderId,
                type: 'ride_completed',
                title: 'Ride completed',
                message: `Your ride with ${driverName} (${ride.from} → ${ride.to}) is completed.`,
                rideId: ride._id
            });
        }

        await createNotification({
            userId: driverUserId,
            type: 'ride_completed_driver',
            title: 'Ride completed',
            message: `You completed a ride: ${ride.from} → ${ride.to}.`,
            rideId: ride._id
        });

        res.json({ message: 'Ride completed', ride });
    } catch (err) {
        console.error('Complete ride error:', err.message);
        res.status(500).json({ error: 'Failed to complete ride' });
    }
});

// ── Get Rider Bookings ──
app.get('/api/bookings/rider', async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ error: 'No token provided' });
        }

        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, JWT_SECRET);

        const bookings = await Booking.find({ riderId: decoded.id })
            .populate({
                path: 'rideId',
                populate: { path: 'driverId', select: 'name' }
            })
            .sort({ bookingDate: -1 });
            
        res.json({ bookings });
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch bookings' });
    }
});

// ── Get Driver Stats (Aggregation) ──
app.get('/api/driver/stats', async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ error: 'No token provided' });
        }
        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, JWT_SECRET);

        const rides = await Ride.find({ driverId: decoded.id });
        const totalRides = rides.length;
        const completedRides = rides.filter((r) => r.status === 'completed').length;

        const rideIds = rides.map((r) => r._id);
        const totalRiders = await Booking.countDocuments({
            rideId: { $in: rideIds },
            status: { $in: ['confirmed', 'completed'] }
        });

        const earningsAgg = await Booking.aggregate([
            {
                $match: {
                    rideId: { $in: rideIds },
                    status: 'completed'
                }
            },
            { $group: { _id: null, total: { $sum: '$amount' } } }
        ]);
        const totalEarnings = earningsAgg[0]?.total || 0;

        res.json({
            totalRides,
            completedRides,
            totalEarnings,
            totalRiders,
            rating: 4.8
        });
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch stats' });
    }
});

// ─── GOOGLE OAUTH ROUTES ───────────────────────────────────────────────────────

// Step 1: Redirect user to Google
app.get('/auth/google',
    passport.authenticate('google', { scope: ['profile', 'email'] })
);

// Step 2: Google redirects back here
app.get('/auth/google/callback',
    passport.authenticate('google', { failureRedirect: 'http://localhost:5173/login?error=google_failed' }),
    (req, res) => {
        try {
            // Generate JWT for the authenticated Google user
            const token = generateToken(req.user);

            // Redirect to frontend with token in query string
            // Frontend will read this, save to localStorage, then remove from URL
            res.redirect(`http://localhost:5173/role-select?token=${token}`);
        } catch (err) {
            console.error('Google callback error:', err.message);
            res.redirect('http://localhost:5173/login?error=token_failed');
        }
    }
);

// Logout
app.get('/auth/logout', (req, res) => {
    req.logout(() => {
        res.redirect('http://localhost:5173/');
    });
});

// ─── Notifications ───────────────────────────────────────────────────────────
app.get('/api/notifications', async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ error: 'No token provided' });
        }
        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, JWT_SECRET);
        const notifications = await Notification.find({ userId: decoded.id })
            .sort({ createdAt: -1 })
            .limit(100)
            .lean();
        res.json({ notifications });
    } catch (err) {
        res.status(500).json({ error: 'Failed to load notifications' });
    }
});

app.get('/api/notifications/unread-count', async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ error: 'No token provided' });
        }
        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, JWT_SECRET);
        const count = await Notification.countDocuments({ userId: decoded.id, read: false });
        res.json({ count });
    } catch (err) {
        res.status(500).json({ error: 'Failed to count notifications' });
    }
});

app.patch('/api/notifications/:id/read', async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ error: 'No token provided' });
        }
        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, JWT_SECRET);
        const n = await Notification.findOneAndUpdate(
            { _id: req.params.id, userId: decoded.id },
            { $set: { read: true } },
            { new: true }
        );
        if (!n) return res.status(404).json({ error: 'Notification not found' });
        res.json({ notification: n });
    } catch (err) {
        res.status(500).json({ error: 'Failed to update notification' });
    }
});

app.patch('/api/notifications/read-all', async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ error: 'No token provided' });
        }
        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, JWT_SECRET);
        await Notification.updateMany({ userId: decoded.id, read: false }, { $set: { read: true } });
        res.json({ message: 'All marked as read' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to update notifications' });
    }
});

app.delete('/api/notifications/:id', async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ error: 'No token provided' });
        }
        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, JWT_SECRET);
        const r = await Notification.deleteOne({ _id: req.params.id, userId: decoded.id });
        if (r.deletedCount === 0) return res.status(404).json({ error: 'Not found' });
        res.json({ message: 'Removed' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to delete notification' });
    }
});

// ─── Health Check ──────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
    });
});

// ─── Live driver location (driver updates; riders with booking can read) ─────
app.patch('/api/rides/:rideId/location', async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ error: 'No token provided' });
        }
        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, JWT_SECRET);
        const { lat, lng } = req.body;
        if (lat == null || lng == null || Number.isNaN(Number(lat)) || Number.isNaN(Number(lng))) {
            return res.status(400).json({ error: 'lat and lng are required' });
        }
        const ride = await Ride.findById(req.params.rideId);
        if (!ride) return res.status(404).json({ error: 'Ride not found' });
        if (String(ride.driverId) !== String(decoded.id)) {
            return res.status(403).json({ error: 'Only the driver can update location' });
        }
        if (ride.status !== 'active') {
            return res.status(400).json({ error: 'Live location is shared only after you start the ride' });
        }
        ride.lastLocation = {
            lat: Number(lat),
            lng: Number(lng),
            updatedAt: new Date()
        };
        await ride.save();
        res.json({ message: 'Location updated', lastLocation: ride.lastLocation });
    } catch (err) {
        console.error('Ride location update error:', err.message);
        res.status(500).json({ error: 'Failed to update location' });
    }
});

app.get('/api/rides/:rideId/tracking', async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ error: 'No token provided' });
        }
        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, JWT_SECRET);

        const ride = await Ride.findById(req.params.rideId)
            .populate('driverId', 'name');
        if (!ride) return res.status(404).json({ error: 'Ride not found' });

        const booking = await Booking.findOne({
            rideId: ride._id,
            riderId: decoded.id
        });
        if (!booking) {
            return res.status(403).json({ error: 'You do not have a booking for this ride' });
        }

        res.json({
            ride: {
                _id: ride._id,
                from: ride.from,
                to: ride.to,
                date: ride.date,
                time: ride.time,
                status: ride.status,
                driverName: ride.driverId?.name || 'Driver',
                lastLocation: ride.lastLocation || null
            }
        });
    } catch (err) {
        console.error('Tracking fetch error:', err.message);
        res.status(500).json({ error: 'Failed to load tracking' });
    }
});

// ─── Start Server ──────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));