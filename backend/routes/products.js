const express = require('express')
const multer = require('multer')
const path = require('path')
const fs = require('fs')
const Product = require('../models/Product')

const router = express.Router()

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '..', 'uploads')),
  filename: (req, file, cb) => {
    const safeName = file.originalname.toLowerCase().replace(/[^a-z0-9.]/g, '-')
    cb(null, Date.now() + '-' + safeName)
  }
})

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true)
    else cb(new Error('Chỉ cho phép upload file ảnh'))
  }
})

// GET /api/products
router.get('/', async (req, res) => {
  const products = await Product.find().sort({ createdAt: -1 })
  res.json(products)
})

// GET /api/products/:id
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
    if (!product) return res.status(404).json({ message: 'Không tìm thấy sản phẩm' })
    res.json(product)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
})

// POST /api/products
router.post('/', upload.single('image'), async (req, res) => {
  try {
    const { name, price, description } = req.body
    const product = await Product.create({
      name,
      price,
      description,
      image: req.file ? '/uploads/' + req.file.filename : ''
    })
    res.status(201).json(product)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
})

// PUT /api/products/:id
router.put('/:id', upload.single('image'), async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
    if (!product) return res.status(404).json({ message: 'Không tìm thấy sản phẩm' })

    const { name, price, description } = req.body
    if (name !== undefined) product.name = name
    if (price !== undefined) product.price = price
    if (description !== undefined) product.description = description

    if (req.file) {
      if (product.image) {
        fs.unlink(path.join(__dirname, '..', product.image), () => {})
      }
      product.image = '/uploads/' + req.file.filename
    }

    await product.save()
    res.json(product)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
})

// DELETE /api/products/:id
router.delete('/:id', async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id)
    if (!product) return res.status(404).json({ message: 'Không tìm thấy sản phẩm' })
    if (product.image) {
      fs.unlink(path.join(__dirname, '..', product.image), () => {})
    }
    res.json({ message: 'Đã xoá', id: product._id })
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
})

module.exports = router
