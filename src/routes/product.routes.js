const { Router } = require('express')
const validate = require('../middlewares/validate')
const { authenticate, authorize } = require('../middlewares/auth')
const {
    productIdParamSchema,
    listProductsQuerySchema,
    createProductSchema,
    updateProductSchema,
} = require('../validators/product.validator')
const productController = require('../controllers/product.controller')
const variantRoutes = require('./productVariant.routes')

const router = Router()

// Semua endpoint produk wajib login, termasuk varian di bawahnya.
router.use(authenticate)

// Varian produk: /api/products/:productId/variants
router.use('/:productId/variants', variantRoutes)

// Admin dan staff boleh melihat.
router.get('/', authorize('admin', 'staff'), validate(listProductsQuerySchema, 'query'), productController.listProducts)
router.get('/:id', authorize('admin', 'staff'), validate(productIdParamSchema, 'params'), productController.getProduct)

// Hanya admin yang boleh membuat, mengubah, dan menghapus.
router.post('/', authorize('admin'), validate(createProductSchema), productController.createProduct)
router.put('/:id', authorize('admin'), validate(productIdParamSchema, 'params'), validate(updateProductSchema), productController.updateProduct)
router.delete('/:id', authorize('admin'), validate(productIdParamSchema, 'params'), productController.deleteProduct)

module.exports = router
