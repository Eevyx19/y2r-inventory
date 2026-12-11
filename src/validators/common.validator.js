const { z } = require('zod')

// ID positif dari URL, misalnya /products/:id. label dipakai di pesan error.
const idParam = (label) => z.coerce
    .number({ error: `ID ${label} harus berupa angka` })
    .int(`ID ${label} harus berupa bilangan bulat`)
    .positive(`ID ${label} harus lebih dari 0`)

// ID positif dari body JSON. Harus berupa angka, bukan string.
const idBody = (label) => z
    .number({ error: `ID ${label} wajib diisi dan berupa angka` })
    .int(`ID ${label} harus berupa bilangan bulat`)
    .positive(`ID ${label} harus lebih dari 0`)

const paginationQuery = {
    page: z.coerce.number().int().min(1, 'Page minimal 1').default(1),
    limit: z.coerce.number().int().min(1, 'Limit minimal 1').max(100, 'Limit maksimal 100').default(10),
}

const searchQuery = z.string().trim().max(255, 'Pencarian maksimal 255 karakter').optional()

// Teks opsional yang boleh null. String kosong setelah trim dianggap null.
const nullableText = (max, label) => z
    .string({ error: `${label} harus berupa teks` })
    .trim()
    .toLowerCase()
    .max(max, `${label} maksimal ${max} karakter`)
    .nullable()
    .transform((value) => (value === '' ? null : value))

// PATCH harus mengirim minimal satu field.
const requireAtLeastOneField = (schema) => schema.refine(
    (data) => Object.values(data).some((value) => value !== undefined),
    { message: 'Minimal satu field harus diisi' },
)

module.exports = { idParam, idBody, paginationQuery, searchQuery, nullableText, requireAtLeastOneField }
