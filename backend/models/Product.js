const mongoose = require('mongoose')

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    description: { type: String, default: '' },
    // Đường dẫn ảnh, ví dụ: /uploads/1719900000000-ao-thun.jpg
    image: { type: String, default: '' }
  },
  { timestamps: true }
)

module.exports = mongoose.model('Product', productSchema)
