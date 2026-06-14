const express = require('express');
const upload = require('../middleware/upload');
const { uploadImage } = require('../controllers/uploadController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);
router.post('/image', upload.single('image'), uploadImage);

module.exports = router;
