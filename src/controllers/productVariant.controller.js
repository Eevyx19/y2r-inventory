const variantService = require('../services/productVariant.service')

const listVariants = async (req, res) => {
    const { variants, meta } = await variantService.listVariants(req.validated.params.productId, req.validated.query)
    res.status(200).json({ success: true, message: 'Daftar varian produk', data: variants, meta })
}

const listAllVariants = async (req, res) => {
    const { variants, meta } = await variantService.listAllVariants(req.validated.query)
    res.status(200).json({ success: true, message: 'Daftar semua varian produk', data: variants, meta })
}

const getVariant = async (req, res) => {
    const { productId, id } = req.validated.params
    const variant = await variantService.getVariant(productId, id)
    res.status(200).json({ success: true, message: 'Detail varian produk', data: variant })
}

const createVariant = async (req, res) => {
    const variant = await variantService.createVariant(req.validated.params.productId, req.validated.body)
    res.status(201).json({ success: true, message: 'Varian produk berhasil dibuat', data: variant })
}

const updateVariant = async (req, res) => {
    const { productId, id } = req.validated.params
    const variant = await variantService.updateVariant(productId, id, req.validated.body)
    res.status(200).json({ success: true, message: 'Varian produk berhasil diperbarui', data: variant })
}

const deleteVariant = async (req, res) => {
    const { productId, id } = req.validated.params
    await variantService.deleteVariant(productId, id)
    res.status(200).json({ success: true, message: 'Varian produk berhasil dihapus' })
}

module.exports = { listVariants, listAllVariants, getVariant, createVariant, updateVariant, deleteVariant }
