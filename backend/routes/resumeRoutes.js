const express = require('express');
const path = require('path');
const router = express.Router();

router.get('/resume/:filename', (req, res) => {
  const filename = req.params.filename;
  const filePath = path.join(__dirname, '..', 'uploads', filename);
  res.download(filePath, filename, (err) => {
    if (err) {
      return res.status(404).send('File not found');
    }
  });
});

module.exports = router;
