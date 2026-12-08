const jwt = require('jsonwebtoken')
const { User } = require('../models')
const AppError = require('../utils/appError')

// Memastikan request membawa token JWT yang valid dan user-nya masih ada.
const authenticate = async (req, res, next) => {
    const header = req.headers.authorization || ''
    const [scheme, token] = header.split(' ')

    if (scheme !== 'Bearer' || !token) {
        throw new AppError(401, 'Token tidak ditemukan')
    }

    let payload
    try {
        payload = jwt.verify(token, process.env.JWT_SECRET)
    } catch {
        throw new AppError(401, 'Token tidak valid atau sudah kedaluwarsa')
    }

    const user = await User.findByPk(payload.sub)
    if (!user) {
        throw new AppError(401, 'User tidak ditemukan')
    }

    req.user = user
    next()
}

// Membatasi akses hanya untuk role tertentu. Dipakai setelah authenticate.
const authorize = (...roles) => (req, res, next) => {
    if (!roles.includes(req.user.role)) {
        throw new AppError(403, 'Anda tidak memiliki akses')
    }
    next()
}

module.exports = { authenticate, authorize }
