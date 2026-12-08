const { z } = require('zod')

const listUsersQuerySchema = z.object({
    page: z.coerce.number().int().min(1, 'Page minimal 1').default(1),
    limit: z.coerce.number().int().min(1, 'Limit minimal 1').max(100, 'Limit maksimal 100').default(10),
    role: z.enum(['admin', 'staff'], { error: 'Role harus admin atau staff' }).optional(),
})

module.exports = { listUsersQuerySchema }
