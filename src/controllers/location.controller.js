const locationService = require('../services/location.service')

const listLocations = async (req, res) => {
    const { locations, meta } = await locationService.listLocations(req.validated.query)
    res.status(200).json({ success: true, message: 'Daftar lokasi', data: locations, meta })
}

const getLocation = async (req, res) => {
    const location = await locationService.getLocationById(req.validated.params.id)
    res.status(200).json({ success: true, message: 'Detail lokasi', data: location })
}

const createLocation = async (req, res) => {
    const location = await locationService.createLocation(req.validated.body)
    res.status(201).json({ success: true, message: 'Lokasi berhasil dibuat', data: location })
}

const updateLocation = async (req, res) => {
    const location = await locationService.updateLocation(req.validated.params.id, req.validated.body)
    res.status(200).json({ success: true, message: 'Lokasi berhasil diperbarui', data: location })
}

const deleteLocation = async (req, res) => {
    await locationService.deleteLocation(req.validated.params.id)
    res.status(200).json({ success: true, message: 'Lokasi berhasil dihapus' })
}

module.exports = { listLocations, getLocation, createLocation, updateLocation, deleteLocation }
