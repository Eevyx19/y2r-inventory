const { Router } = require('express')
const validate = require('../middlewares/validate')
const { authenticate, authorize } = require('../middlewares/auth')
const { listUsersQuerySchema } = require('../validators/user.validator')
const userController = require('../controllers/user.controller')

const router = Router()

router.get('/', authenticate, authorize('admin'), validate(listUsersQuerySchema, 'query'), userController.listUsers)

module.exports = router
