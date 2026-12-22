const { z } = require('zod')
const { idParam, idBody, paginationQuery, requireAtLeastOneField } = require('./common.validator')

const MAX_UNSIGNED_INT = 4294967295
const MOVEMENT_TYPES = ['in', 'out']
const MOVEMENT_STATUSES = ['pending', 'completed', 'cancelled']
// Status tujuan saat konfirmasi. Transaksi tidak bisa dikembalikan ke pending.
const CONFIRM_STATUSES = ['completed', 'cancelled']
const OUT_REASONS = ['sale', 'internal', 'broken']

const movementTypeField = z.enum(MOVEMENT_TYPES, { error: `Tipe transaksi harus salah satu dari: ${MOVEMENT_TYPES.join(', ')}` })

const stockMovementIdParamSchema = z.object({
    id: idParam('transaksi stok'),
})

const stockItemParamSchema = z.object({
    id: idParam('transaksi stok'),
    itemId: idParam('item'),
})

const listStockMovementsQuerySchema = z.object({
    ...paginationQuery,
    movementType: movementTypeField.optional(),
    status: z.enum(MOVEMENT_STATUSES, { error: `Status harus salah satu dari: ${MOVEMENT_STATUSES.join(', ')}` }).optional(),
})

const itemFields = {
    productVariantId: idBody('varian'),
    quantity: z
        .number({ error: 'Jumlah wajib diisi dan berupa angka' })
        .int('Jumlah harus berupa bilangan bulat')
        .min(1, 'Jumlah minimal 1')
        .max(MAX_UNSIGNED_INT, 'Jumlah terlalu besar'),
}

const sourceField = z
    .string({ error: 'Sumber barang wajib diisi' })
    .trim()
    .toLowerCase()
    .min(1, 'Sumber barang wajib diisi')
    .max(50, 'Sumber barang maksimal 50 karakter')

const reasonField = z.enum(OUT_REASONS, {
    error: `Alasan harus salah satu dari: ${OUT_REASONS.join(', ')}`
})

const noReason = z.never({
    error: 'Alasan hanya untuk stok keluar'
}).optional()

const noSource = z.never({
    error: 'Sumber barang hanya untuk stok masuk'
}).optional()

const stockInItemSchema = z.object({
    ...itemFields,
    source: sourceField,
    reason: noReason
})

const stockOutItemSchema = z.object({
    ...itemFields,
    reason: reasonField.default('sale'),
    source: noSource
})

const itemsBodyOf = (itemSchema) => z.object({
    items: z
        .array(itemSchema, { error: 'items wajib diisi dan berupa array' })
        .min(1, 'Minimal satu item')
        .max(100, 'Maksimal 100 item sekaligus'),
})

// Bentuk item mengikuti movementType nota: "in" wajib source, "out" memakai reason.
const addStockItemsSchemas = {
    in: itemsBodyOf(stockInItemSchema),
    out: itemsBodyOf(stockOutItemSchema),
}

// Mengubah satu item. Field yang tidak dikirim tetap memakai nilai lama.
const optionalItemFields = {
    productVariantId: itemFields.productVariantId.optional(),
    quantity: itemFields.quantity.optional(),
}
const updateStockItemSchemas = {
    in: requireAtLeastOneField(z.object({
        ...optionalItemFields,
        source: sourceField.optional(),
        reason: noReason
    })),
    out: requireAtLeastOneField(z.object({
        ...optionalItemFields,
        reason: reasonField.optional(),
        source: noSource
    })),
}

// Membuat induk nota saja. Item ditambahkan setelahnya lewat POST /stock-movements/:id/items.
const createStockMovementSchema = z.object({
    movementType: movementTypeField,
    // Boleh tidak dikirim: nomor referensi dibuat otomatis oleh service.
    referenceNumber: z
        .string({ error: 'Nomor referensi harus berupa teks' })
        .trim()
        .min(1, 'Nomor referensi tidak boleh kosong')
        .max(50, 'Nomor referensi maksimal 50 karakter')
        .optional(),
    // Boleh tidak dikirim: memakai waktu saat transaksi dibuat.
    movementDate: z.iso
        .datetime({ offset: true, error: 'Tanggal transaksi harus berformat ISO 8601, misalnya 2026-01-31T09:00:00+07:00' })
        .transform((value) => new Date(value))
        .refine((date) => date <= new Date(), 'Tanggal transaksi tidak boleh di masa depan')
        .optional(),
    // Ditolak dengan pesan jelas agar item yang terkirim di sini tidak hilang diam-diam.
    items: z
        .never({ error: 'Item ditambahkan setelah nota dibuat' })
        .optional(),
})

const updateStockMovementStatusSchema = z.object({
    status: z.enum(CONFIRM_STATUSES, {
        error: `Status harus salah satu dari: ${CONFIRM_STATUSES.join(', ')}`
    }),
})

module.exports = {
    stockMovementIdParamSchema,
    stockItemParamSchema,
    listStockMovementsQuerySchema,
    createStockMovementSchema,
    addStockItemsSchemas,
    updateStockItemSchemas,
    updateStockMovementStatusSchema,
}
