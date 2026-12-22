const { UniqueConstraintError, ForeignKeyConstraintError } = require('sequelize')
const AppError = require('../utils/appError')

const notFound = (req, res, next) => {
    next(new AppError(404, `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan`))
}

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
    if (err instanceof AppError) {
        return res.status(err.statusCode).json({
            success: false,
            message: err.message,
            ...(err.details && { errors: err.details }),
        })
    }

    if (err instanceof UniqueConstraintError) {
        return res.status(409).json({
            success: false,
            message: 'Data sudah terdaftar',
            errors: err.errors.map((e) => ({ field: e.path, message: `${e.path} sudah digunakan` })),
        })
    }

    // Pengaman jika ada data terkait yang lolos dari pengecekan di service.
    if (err instanceof ForeignKeyConstraintError) {
        return res.status(409).json({
            success: false,
            message: 'Data tidak dapat diproses karena masih terhubung dengan data lain',
        })
    }

    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({ success: false, message: 'Format JSON tidak valid' })
    }

    console.error(err)
    return res.status(500).json({ success: false, message: 'Terjadi kesalahan pada server' })
}

module.exports = { notFound, errorHandler }
