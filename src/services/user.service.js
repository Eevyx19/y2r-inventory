const { User } = require('../models')

const listUsers = async ({ page, limit, role }) => {
    const where = role ? { role } : {}

    const { count, rows } = await User.findAndCountAll({
        where,
        attributes: ['id', 'username', 'email', 'role', 'createdAt', 'updatedAt'],
        order: [['id', 'ASC']],
        limit,
        offset: (page - 1) * limit,
    })

    return {
        users: rows,
        meta: {
            page,
            limit,
            total: count,
            totalPages: Math.ceil(count / limit),
        },
    }
}

module.exports = { listUsers }
