const { z } = require('zod')
const { idParam, idBody } = require('./common.validator')

const variantParamSchema = z.object({
    productId: idParam('produk'),
    id: idParam('varian'),
})

const variantMotorTypeParamSchema = z.object({
    productId: idParam('produk'),
    id: idParam('varian'),
    motorTypeId: idParam('tipe motor'),
})

const addCompatibilitiesSchema = z.object({
    motorTypeIds: z
        .array(idBody('tipe motor'), { error: 'motorTypeIds wajib diisi dan berupa array' })
        .min(1, 'Minimal satu tipe motor')
        .max(100, 'Maksimal 100 tipe motor sekaligus')
        // ID yang dikirim dobel cukup diproses sekali.
        .transform((ids) => [...new Set(ids)]),
})

module.exports = { variantParamSchema, variantMotorTypeParamSchema, addCompatibilitiesSchema }
