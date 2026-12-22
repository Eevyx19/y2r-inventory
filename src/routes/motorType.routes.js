const { Router } = require('express')
const validate = require('../middlewares/validate')
const { authenticate, authorize } = require('../middlewares/auth')
const {
    motorTypeIdParamSchema,
    listMotorTypesQuerySchema,
    createMotorTypeSchema,
    updateMotorTypeSchema,
} = require('../validators/motorType.validator')
const motorTypeController = require('../controllers/motorType.controller')

const router = Router()

// Semua endpoint tipe motor wajib login.
router.use(authenticate)

// Admin dan staff boleh melihat.
router.get('/', authorize('admin', 'staff'), validate(listMotorTypesQuerySchema, 'query'), motorTypeController.listMotorTypes)

// Hanya admin yang boleh membuat, mengubah, dan menghapus.
router.post('/', authorize('admin'), validate(createMotorTypeSchema), motorTypeController.createMotorType)
router.patch('/:id', authorize('admin'), validate(motorTypeIdParamSchema, 'params'), validate(updateMotorTypeSchema), motorTypeController.updateMotorType)
router.delete('/:id', authorize('admin'), validate(motorTypeIdParamSchema, 'params'), motorTypeController.deleteMotorType)

module.exports = router
