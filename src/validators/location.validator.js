const { z } = require('zod')
const { idParam, paginationQuery, nullableText, requireAtLeastOneField } = require('./common.validator')

const locationIdParamSchema = z.object({
    id: idParam('lokasi'),
})

const listLocationsQuerySchema = z.object(paginationQuery)

const locationFields = {
    // Kode rak selalu wajib, baik saat membuat maupun mengubah lokasi. Tidak boleh kosong atau null.
    rackCode: z
        .string({ error: 'Kode rak wajib diisi' })
        .trim()
        .toLowerCase()
        .min(1, 'Kode rak wajib diisi')
        .max(50, 'Kode rak maksimal 50 karakter'),
    // Kolom TEXT di MySQL menampung maksimal 65.535 byte. Deskripsi boleh dikosongkan.
    description: nullableText(65535, 'Deskripsi'),
}

const createLocationSchema = z.object({
    rackCode: locationFields.rackCode,
    description: locationFields.description.optional(),
})

// rackCode boleh tidak dikirim (nilai lama dipertahankan), tetapi jika dikirim tidak boleh kosong atau null.
const updateLocationSchema = requireAtLeastOneField(z.object({
    rackCode: locationFields.rackCode.optional(),
    description: locationFields.description.optional(),
}))

module.exports = {
    locationIdParamSchema,
    listLocationsQuerySchema,
    createLocationSchema,
    updateLocationSchema,
}
