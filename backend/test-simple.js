// /backend/test-simple.js
const express = require('express');
const app = express();
const PORT = 5000;

// تست middleware
const testMiddleware = (req, res, next) => {
  console.log('Middleware کار می‌کند');
  next();
};

app.get('/', (req, res) => {
  res.json({ message: 'سرور ساده کار می‌کند!' });
});

app.get('/api/test', testMiddleware, (req, res) => {
  res.json({ 
    success: true,
    message: 'API تست کار می‌کند'
  });
});

app.listen(PORT, () => {
  console.log(`🚀 سرور تست در پورت ${PORT} اجرا شد`);
});