const { z } = require('zod')

const registerSchema = z.object({
    username: z
        .string({ error: 'Username wajib diisi' })
        .trim()
        // Username selalu disimpan dalam huruf kecil agar "Budi" dan "budi" dianggap sama.
        .toLowerCase()
        .min(3, 'Username minimal 3 karakter')
        .max(50, 'Username maksimal 50 karakter')
        .regex(/^[a-zA-Z0-9_.]+$/, 'Username hanya boleh berisi huruf, angka, titik, dan underscore'),
    // Trim dan huruf kecil dulu, baru format email diperiksa, agar " Budi@Contoh.com " tetap diterima.
    email: z
        .string({ error: 'Email wajib diisi' })
        .trim()
        .toLowerCase()
        .max(255, 'Email maksimal 255 karakter')
        .pipe(z.email({ error: 'Format email tidak valid' })),
    password: z
        .string({ error: 'Password wajib diisi' })
        .min(8, 'Password minimal 8 karakter')
        // bcrypt hanya memakai 72 byte pertama, jadi password lebih panjang ditolak.
        .refine((value) => Buffer.byteLength(value, 'utf8') <= 72, 'Password maksimal 72 byte'),
    // Panjang tidak perlu dicek ulang: nilainya wajib sama dengan password, yang sudah divalidasi di atas.
    confirmPassword: z
        .string({ error: 'Konfirmasi password wajib diisi' })
        .min(1, 'Konfirmasi password wajib diisi'),
    // Jika confirmPassword kosong, cukup pesan "wajib diisi" di atas.
}).refine((data) => !data.confirmPassword || data.password === data.confirmPassword, {
    message: 'Password dan konfirmasi password tidak cocok',
    path: ['confirmPassword'],
})

const loginSchema = z.object({
    identifier: z
        .string({ error: 'Username atau email wajib diisi' })
        .trim()
        // Username dan email disimpan dalam huruf kecil, jadi identifier juga diubah ke huruf kecil.
        .toLowerCase()
        .min(1, 'Username atau email wajib diisi'),
    password: z
        .string({ error: 'Password wajib diisi' })
        .min(1, 'Password wajib diisi'),
})

module.exports = { registerSchema, loginSchema }
