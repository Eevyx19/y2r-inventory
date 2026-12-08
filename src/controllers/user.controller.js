const userService = require('../services/user.service')

const listUsers = async (req, res) => {
    const { users, meta } = await userService.listUsers(req.validated.query)
    res.status(200).json({ success: true, message: 'Daftar user', data: users, meta })
}

module.exports = { listUsers }
