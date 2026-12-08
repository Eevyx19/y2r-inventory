const AppError = require('../utils/appError')

// Memvalidasi req[source] dengan skema Zod, lalu menyimpan hasil yang sudah bersih di req.validated[source].
const validate = (schema, source = 'body') => (req, res, next) => {
    const result = schema.safeParse(req[source] ?? {})

    if (!result.success) {
        const details = result.error.issues.map((issue) => ({
            field: issue.path.join('.'),
            message: issue.message,
        }))
        return next(new AppError(400, 'Data tidak valid', details))
    }

    req.validated = { ...req.validated, [source]: result.data }
    next()
}

module.exports = validate
