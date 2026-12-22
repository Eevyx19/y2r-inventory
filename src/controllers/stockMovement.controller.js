const stockMovementService = require('../services/stockMovement.service')

const listStockMovements = async (req, res) => {
    const { stockMovements, meta } = await stockMovementService.listStockMovements(req.validated.query)
    res.status(200).json({ success: true, message: 'Daftar transaksi stok', data: stockMovements, meta })
}

const getStockMovement = async (req, res) => {
    const stockMovement = await stockMovementService.getStockMovement(req.validated.params.id)
    res.status(200).json({ success: true, message: 'Detail transaksi stok', data: stockMovement })
}

const createStockMovement = async (req, res) => {
    // Pencatat transaksi diambil dari token, bukan dari body.
    const stockMovement = await stockMovementService.createStockMovement(req.user.id, req.validated.body)
    res.status(201).json({ success: true, message: 'Nota transaksi stok berhasil dibuat, silakan tambahkan item', data: stockMovement })
}

const addStockItems = async (req, res) => {
    const stockMovement = await stockMovementService.addStockItems(req.validated.params.id, req.validated.body.items)
    res.status(201).json({ success: true, message: 'Item berhasil ditambahkan ke nota', data: stockMovement })
}

const updateStockItem = async (req, res) => {
    const { id, itemId } = req.validated.params
    const stockMovement = await stockMovementService.updateStockItem(id, itemId, req.validated.body)
    res.status(200).json({ success: true, message: 'Item berhasil diperbarui', data: stockMovement })
}

const deleteStockItem = async (req, res) => {
    const { id, itemId } = req.validated.params
    await stockMovementService.deleteStockItem(id, itemId)
    res.status(200).json({ success: true, message: 'Item berhasil dihapus dari nota' })
}

const updateStockMovementStatus = async (req, res) => {
    const { status } = req.validated.body
    const stockMovement = await stockMovementService.updateStockMovementStatus(req.validated.params.id, status)
    const message = status === 'completed' ? 'Transaksi stok berhasil diselesaikan' : 'Transaksi stok berhasil dibatalkan'
    res.status(200).json({ success: true, message, data: stockMovement })
}

module.exports = {
    listStockMovements,
    getStockMovement,
    createStockMovement,
    addStockItems,
    updateStockItem,
    deleteStockItem,
    updateStockMovementStatus,
}
