require('dotenv').config()
const express = require('express')
const cors = require('cors')
const path = require('path')
const fs = require('fs')
const mongoose = require('mongoose')

const productRoutes = require('./routes/products')

const app = express()
const PORT = process.env.PORT || 5000

const uploadDir = path.join(__dirname, 'uploads')
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir)

app.use(cors())
app.use(express.json())

app.use('/uploads', express.static(uploadDir))
app.use('/api/products', productRoutes)

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', uptime: process.uptime() })
})

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ Đã kết nối MongoDB')
    app.listen(PORT, () => console.log('🚀 API chạy tại http://localhost:' + PORT))
  })
  .catch((err) => {
    console.error('❌ Không kết nối được MongoDB:', err.message)
    process.exit(1)
  })
