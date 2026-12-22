const { z } = require('zod')
const { idParam, paginationQuery, requireAtLeastOneField } = require('./common.validator')

const motorTypeIdParamSchema = z.object({
    id: idParam('tipe motor'),
})

const listMotorTypesQuerySchema = z.object(paginationQuery)

const motorTypeFields = {
    model: z
        .string({ error: 'Model motor wajib diisi' })
        .trim()
        .toLowerCase()
        .min(1, 'Model motor wajib diisi')
        .max(255, 'Model motor maksimal 255 karakter'),
    engineCode: z
        .string({ error: 'Kode mesin wajib diisi' })
        .trim()
        .toLowerCase()
        .min(1, 'Kode mesin wajib diisi')
        .max(50, 'Kode mesin maksimal 50 karakter'),
}

const createMotorTypeSchema = z.object(motorTypeFields)

const updateMotorTypeSchema = requireAtLeastOneField(z.object({
    model: motorTypeFields.model.optional(),
    engineCode: motorTypeFields.engineCode.optional(),
}))

module.exports = {
    motorTypeIdParamSchema,
    listMotorTypesQuerySchema,
    createMotorTypeSchema,
    updateMotorTypeSchema,
}
