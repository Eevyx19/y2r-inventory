const { Router } = require('express')
const validate = require('../middlewares/validate')
const { authorize } = require('../middlewares/auth')
const {
    productParamSchema,
    variantParamSchema,
    listVariantsQuerySchema,
    createVariantSchema,
    updateVariantSchema,
} = require('../validators/productVariant.validator')
const variantController = require('../controllers/productVariant.controller')
const {
    variantParamSchema: compatibilityParamSchema,
    variantMotorTypeParamSchema,
    addCompatibilitiesSchema,
} = require('../validators/productCompatibility.validator')
const compatibilityController = require('../controllers/productCompatibility.controller')

// mergeParams agar :productId dari route induk (/products/:productId/variants) ikut terbaca.
// Login sudah diperiksa oleh router produk sebelum masuk ke sini.
const router = Router({ mergeParams: true })

// Admin dan staff boleh melihat.
router.get('/', authorize('admin', 'staff'), validate(productParamSchema, 'params'), validate(listVariantsQuerySchema, 'query'), variantController.listVariants)
router.get('/:id', authorize('admin', 'staff'), validate(variantParamSchema, 'params'), variantController.getVariant)

// Hanya admin yang boleh membuat, mengubah, dan menghapus.
router.post('/', authorize('admin'), validate(productParamSchema, 'params'), validate(createVariantSchema), variantController.createVariant)
router.patch('/:id', authorize('admin'), validate(variantParamSchema, 'params'), validate(updateVariantSchema), variantController.updateVariant)
router.delete('/:id', authorize('admin'), validate(variantParamSchema, 'params'), variantController.deleteVariant)

// Tipe motor yang cocok untuk varian (tabel product_compatibilities).
router.get('/:id/motor-types', authorize('admin', 'staff'), validate(compatibilityParamSchema, 'params'), compatibilityController.listCompatibilities)
router.post('/:id/motor-types', authorize('admin'), validate(compatibilityParamSchema, 'params'), validate(addCompatibilitiesSchema), compatibilityController.addCompatibilities)
router.delete('/:id/motor-types/:motorTypeId', authorize('admin'), validate(variantMotorTypeParamSchema, 'params'), compatibilityController.removeCompatibility)

module.exports = router
