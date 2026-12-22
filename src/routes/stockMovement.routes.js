const { Router } = require('express')
const validate = require('../middlewares/validate')
const { authenticate, authorize } = require('../middlewares/auth')
const {
    stockMovementIdParamSchema,
    stockItemParamSchema,
    listStockMovementsQuerySchema,
    createStockMovementSchema,
    addStockItemsSchemas,
    updateStockItemSchemas,
    updateStockMovementStatusSchema,
} = require('../validators/stockMovement.validator')
const stockMovementController = require('../controllers/stockMovement.controller')
const { findStockMovementOrFail } = require('../services/stockMovement.service')

const router = Router()

// Semua endpoint transaksi stok wajib login dan hanya untuk admin.
router.use(authenticate, authorize('admin'))

// Aturan item bergantung pada movementType, yang tersimpan di nota dan tidak ikut dikirim di body.
const validateByMovementType = (schemas) => async (req, res, next) => {
    const { movementType } = await findStockMovementOrFail(req.validated.params.id)
    validate(schemas[movementType])(req, res, next)
}

router.get('/', validate(listStockMovementsQuerySchema, 'query'), stockMovementController.listStockMovements)
router.get('/:id', validate(stockMovementIdParamSchema, 'params'), stockMovementController.getStockMovement)

// Membuat induk nota dengan items kosong, lalu mengisinya selama nota masih pending.
router.post('/', validate(createStockMovementSchema), stockMovementController.createStockMovement)
router.post('/:id/items', validate(stockMovementIdParamSchema, 'params'), validateByMovementType(addStockItemsSchemas), stockMovementController.addStockItems)
router.patch('/:id/items/:itemId', validate(stockItemParamSchema, 'params'), validateByMovementType(updateStockItemSchemas), stockMovementController.updateStockItem)
router.delete('/:id/items/:itemId', validate(stockItemParamSchema, 'params'), stockMovementController.deleteStockItem)

// Konfirmasi transaksi pending: "completed" menerapkan perubahan stok, "cancelled" membatalkannya.
router.patch('/:id/status', validate(stockMovementIdParamSchema, 'params'), validate(updateStockMovementStatusSchema), stockMovementController.updateStockMovementStatus)

module.exports = router
