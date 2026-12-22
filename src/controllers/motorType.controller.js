const motorTypeService = require('../services/motorType.service')

const listMotorTypes = async (req, res) => {
    const { motorTypes, meta } = await motorTypeService.listMotorTypes(req.validated.query)
    res.status(200).json({ success: true, message: 'Daftar tipe motor', data: motorTypes, meta })
}

const createMotorType = async (req, res) => {
    const motorType = await motorTypeService.createMotorType(req.validated.body)
    res.status(201).json({ success: true, message: 'Tipe motor berhasil dibuat', data: motorType })
}

const updateMotorType = async (req, res) => {
    const motorType = await motorTypeService.updateMotorType(req.validated.params.id, req.validated.body)
    res.status(200).json({ success: true, message: 'Tipe motor berhasil diperbarui', data: motorType })
}

const deleteMotorType = async (req, res) => {
    await motorTypeService.deleteMotorType(req.validated.params.id)
    res.status(200).json({ success: true, message: 'Tipe motor berhasil dihapus' })
}

module.exports = { listMotorTypes, createMotorType, updateMotorType, deleteMotorType }
