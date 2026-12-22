const compatibilityService = require('../services/productCompatibility.service')

const listCompatibilities = async (req, res) => {
    const { productId, id } = req.validated.params
    const motorTypes = await compatibilityService.listCompatibilities(productId, id)
    res.status(200).json({ success: true, message: 'Daftar tipe motor yang cocok', data: motorTypes })
}

const addCompatibilities = async (req, res) => {
    const { productId, id } = req.validated.params
    const result = await compatibilityService.addCompatibilities(productId, id, req.validated.body.motorTypeIds)
    // 201 jika ada hubungan baru yang dibuat, 200 jika semuanya sudah terhubung sebelumnya.
    res.status(result.added.length > 0 ? 201 : 200).json({
        success: true,
        message: result.added.length > 0 ? 'Tipe motor berhasil dihubungkan' : 'Semua tipe motor sudah terhubung sebelumnya',
        data: result,
    })
}

const removeCompatibility = async (req, res) => {
    const { productId, id, motorTypeId } = req.validated.params
    await compatibilityService.removeCompatibility(productId, id, motorTypeId)
    res.status(200).json({ success: true, message: 'Tipe motor berhasil dilepas dari varian' })
}

module.exports = { listCompatibilities, addCompatibilities, removeCompatibility }
