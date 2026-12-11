const { z } = require('zod')

const productIdParamSchema = z.object({
    id: z.coerce
        .number({ error: 'ID produk harus berupa angka' })
        .int('ID produk harus berupa bilangan bulat')
        .positive('ID produk harus lebih dari 0'),
})

const listProductsQuerySchema = z.object({
    page: z.coerce.number().int().min(1, 'Page minimal 1').default(1),
    limit: z.coerce.number().int().min(1, 'Limit minimal 1').max(100, 'Limit maksimal 100').default(10),
    search: z.string().trim().max(255, 'Pencarian maksimal 255 karakter').optional(),
})

const productBodySchema = z.object({
    name: z
        .string({ error: 'Nama produk wajib diisi' })
        .trim()
        .toLowerCase()
        .min(1, 'Nama produk wajib diisi')
        .max(255, 'Nama produk maksimal 255 karakter'),
})

module.exports = {
    productIdParamSchema,
    listProductsQuerySchema,
    createProductSchema: productBodySchema,
    updateProductSchema: productBodySchema,
}
