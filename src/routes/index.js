const { Router } = require('express')
const authRoutes = require('./auth.routes')
const userRoutes = require('./user.routes')
const productRoutes = require('./product.routes')
const locationRoutes = require('./location.routes')

const router = Router()

router.use('/auth', authRoutes)
router.use('/users', userRoutes)
router.use('/products', productRoutes)
router.use('/locations', locationRoutes)

module.exports = router
