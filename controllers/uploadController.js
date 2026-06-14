const asyncHandler = require('../middleware/asyncHandler');

const uploadImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No image file provided' });
  }

  const imageUrl = `/uploads/${req.file.filename}`;

  res.status(201).json({
    success: true,
    data: { imageUrl },
  });
});

module.exports = { uploadImage };
