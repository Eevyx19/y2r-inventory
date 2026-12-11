const { z } = require('zod')
const { idParam, idBody, paginationQuery, searchQuery, nullableText, requireAtLeastOneField } = require('./common.validator')

const MAX_UNSIGNED_INT = 4294967295
// DECIMAL(15,2): maksimal 13 digit sebelum koma dan 2 digit sesudah koma.
const MAX_PRICE = 9999999999999.99

const productParamSchema = z.object({
    productId: idParam('produk'),
})

const variantParamSchema = z.object({
    productId: idParam('produk'),
    id: idParam('varian'),
})

const listVariantsQuerySchema = z.object(paginationQuery)

// List semua varian tanpa melalui produk. search mencari di merek, spesifikasi, dan nama produk.
const listAllVariantsQuerySchema = z.object({
    ...paginationQuery,
    search: searchQuery,
})

const variantFields = {
    locationId: idBody('lokasi'),
    brand: z
        .string({ error: 'Merek wajib diisi' })
        .trim()
        .toLowerCase()
        .min(1, 'Merek wajib diisi')
        .max(50, 'Merek maksimal 50 karakter'),
    specification: nullableText(50, 'Spesifikasi'),
    minimumStock: z
        .number({ error: 'Stok minimum harus berupa angka' })
        .int('Stok minimum harus berupa bilangan bulat')
        .min(0, 'Stok minimum tidak boleh negatif')
        .max(MAX_UNSIGNED_INT, 'Stok minimum terlalu besar'),
    sellingPrice: z
        .number({ error: 'Harga jual wajib diisi dan berupa angka' })
        .min(0, 'Harga jual tidak boleh negatif')
        .max(MAX_PRICE, 'Harga jual terlalu besar')
        .refine((value) => Math.abs(value * 100 - Math.round(value * 100)) < 1e-6, 'Harga jual maksimal 2 angka di belakang koma')
        // Membersihkan sisa pembulatan floating point, misalnya 0.1 + 0.2 = 0.30000000000000004.
        .transform((value) => Math.round(value * 100) / 100),
    // Stok hanya boleh berubah lewat transaksi stok masuk/keluar, agar riwayatnya tercatat.
    stock: z
        .never({ error: 'Stok tidak dapat diubah langsung. Gunakan transaksi stok masuk atau keluar' })
        .optional(),
}

const createVariantSchema = z.object({
    locationId: variantFields.locationId,
    brand: variantFields.brand,
    specification: variantFields.specification.optional(),
    minimumStock: variantFields.minimumStock.default(0),
    sellingPrice: variantFields.sellingPrice,
    stock: variantFields.stock,
})

const updateVariantSchema = requireAtLeastOneField(z.object({
    locationId: variantFields.locationId.optional(),
    brand: variantFields.brand.optional(),
    specification: variantFields.specification.optional(),
    minimumStock: variantFields.minimumStock.optional(),
    sellingPrice: variantFields.sellingPrice.optional(),
    stock: variantFields.stock,
}))

module.exports = {
    productParamSchema,
    variantParamSchema,
    listVariantsQuerySchema,
    listAllVariantsQuerySchema,
    createVariantSchema,
    updateVariantSchema,
}
