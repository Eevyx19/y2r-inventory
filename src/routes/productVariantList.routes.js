const { Router } = require('express')
const validate = require('../middlewares/validate')
const { authenticate, authorize } = require('../middlewares/auth')
const { listAllVariantsQuerySchema } = require('../validators/productVariant.validator')
const variantController = require('../controllers/productVariant.controller')

// List semua varian tanpa melalui produk: /api/product-variants
// Hanya untuk list. Detail, tambah, ubah, dan hapus tetap lewat /api/products/:productId/variants.
const router = Router()

router.use(authenticate)

router.get('/', authorize('admin', 'staff'), validate(listAllVariantsQuerySchema, 'query'), variantController.listAllVariants)

module.exports = router
