const productService = require('../services/product.service')

const listProducts = async (req, res) => {
    const { products, meta } = await productService.listProducts(req.validated.query)
    res.status(200).json({ success: true, message: 'Daftar produk', data: products, meta })
}

const getProduct = async (req, res) => {
    const product = await productService.getProductById(req.validated.params.id)
    res.status(200).json({ success: true, message: 'Detail produk', data: product })
}

const createProduct = async (req, res) => {
    const product = await productService.createProduct(req.validated.body)
    res.status(201).json({ success: true, message: 'Produk berhasil dibuat', data: product })
}

const updateProduct = async (req, res) => {
    const product = await productService.updateProduct(req.validated.params.id, req.validated.body)
    res.status(200).json({ success: true, message: 'Produk berhasil diperbarui', data: product })
}

const deleteProduct = async (req, res) => {
    await productService.deleteProduct(req.validated.params.id)
    res.status(200).json({ success: true, message: 'Produk berhasil dihapus' })
}

module.exports = { listProducts, getProduct, createProduct, updateProduct, deleteProduct }
