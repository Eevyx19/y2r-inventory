const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const { Op } = require('sequelize')
const { User } = require('../models')
const AppError = require('../utils/appError')

const SALT_ROUNDS = 10

const toPublicUser = (user) => ({
    id: user.id,
    username: user.username,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
})

// Kecocokan password dan confirmPassword sudah dipastikan oleh registerSchema sebelum sampai di sini.
const register = async ({ username, email, password }) => {
    const existing = await User.findOne({
        where: { [Op.or]: [{ username }, { email }] },
    })

    if (existing) {
        const errors = []
        if (existing.username.toLowerCase() === username) errors.push({ field: 'username', message: 'Username sudah digunakan' })
        if (existing.email.toLowerCase() === email) errors.push({ field: 'email', message: 'Email sudah digunakan' })
        throw new AppError(409, 'Data sudah terdaftar', errors)
    }

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS)

    // Role tidak diambil dari input: pendaftaran publik selalu menjadi staff.
    const user = await User.create({
        username,
        email,
        password: hashedPassword,
        role: 'staff',
    })

    return toPublicUser(user)
}

// identifier sudah diubah ke huruf kecil oleh loginSchema.
const login = async ({ identifier, password }) => {
    const user = await User.scope('withPassword').findOne({
        where: {
            [Op.or]: [
                { username: identifier },
                { email: identifier },
            ],
        },
    })

    // Pesan yang sama untuk user tidak ditemukan dan password salah, agar tidak membocorkan akun mana yang ada.
    const isValid = user ? await bcrypt.compare(password, user.password) : false
    if (!isValid) {
        throw new AppError(401, 'Username/email atau password salah')
    }

    const token = jwt.sign(
        {
            sub: user.id,
            role: user.role
        },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || '1d'
        },
    )

    return { token, user: toPublicUser(user) }
}

module.exports = { register, login, toPublicUser }
