const { Router } = require('express')
const validate = require('../middlewares/validate')
const { authenticate, authorize } = require('../middlewares/auth')
const {
    locationIdParamSchema,
    listLocationsQuerySchema,
    createLocationSchema,
    updateLocationSchema,
} = require('../validators/location.validator')
const locationController = require('../controllers/location.controller')

const router = Router()

// Semua endpoint lokasi wajib login.
router.use(authenticate)

// Admin dan staff boleh melihat.
router.get('/', authorize('admin', 'staff'), validate(listLocationsQuerySchema, 'query'), locationController.listLocations)
router.get('/:id', authorize('admin', 'staff'), validate(locationIdParamSchema, 'params'), locationController.getLocation)

// Hanya admin yang boleh membuat, mengubah, dan menghapus.
router.post('/', authorize('admin'), validate(createLocationSchema), locationController.createLocation)
router.patch('/:id', authorize('admin'), validate(locationIdParamSchema, 'params'), validate(updateLocationSchema), locationController.updateLocation)
router.delete('/:id', authorize('admin'), validate(locationIdParamSchema, 'params'), locationController.deleteLocation)

module.exports = router
