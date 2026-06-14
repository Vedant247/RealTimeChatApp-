const express = require('express');
const healthRoutes = require('./health.routes');
const authRoutes = require('./auth.routes');
const messageRoutes = require('./message.routes');
const userRoutes = require('./user.routes');
const uploadRoutes = require('./upload.routes');

const router = express.Router();

router.use('/health', healthRoutes);
router.use('/api/auth', authRoutes);
router.use('/api/messages', messageRoutes);
router.use('/api/users', userRoutes);
router.use('/api/upload', uploadRoutes);

module.exports = router;
