const { z } = require('zod')
const { idParam, paginationQuery, nullableText, requireAtLeastOneField } = require('./common.validator')

const locationIdParamSchema = z.object({
    id: idParam('lokasi'),
})

const listLocationsQuerySchema = z.object(paginationQuery)

const locationFields = {
    rackCode: nullableText(50, 'Kode rak'),
    // Kolom TEXT di MySQL menampung maksimal 65.535 byte.
    description: nullableText(65535, 'Deskripsi'),
}

// Kedua kolom boleh null di database, tetapi lokasi tanpa kode rak dan tanpa deskripsi tidak berguna.
const createLocationSchema = z.object({
    rackCode: locationFields.rackCode,
    description: locationFields.description.optional(),
}).refine((data) => Boolean(data.rackCode), {
    message: 'Kode rak atau deskripsi wajib diisi',
    path: ['rackCode'],
})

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
