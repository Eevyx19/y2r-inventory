const { Router } = require('express')
const authRoutes = require('./auth.routes')
const userRoutes = require('./user.routes')
const productRoutes = require('./product.routes')
const locationRoutes = require('./location.routes')
const motorTypeRoutes = require('./motorType.routes')
const productVariantListRoutes = require('./productVariantList.routes')

const router = Router()

router.use('/auth', authRoutes)
router.use('/users', userRoutes)
router.use('/products', productRoutes)
router.use('/locations', locationRoutes)
router.use('/motor-types', motorTypeRoutes)
router.use('/product-variants', productVariantListRoutes)

module.exports = router
