const { Op } = require('sequelize')
const { MotorType, ProductCompatibility } = require('../models')
const AppError = require('../utils/appError')

const findMotorTypeOrFail = async (id, options = {}) => {
    const motorType = await MotorType.findByPk(id, options)
    if (!motorType) {
        throw new AppError(404, 'Tipe motor tidak ditemukan')
    }
    return motorType
}

const findExistingMotorTypeModel = async (modelName, excludeId = null) => {
    if (!modelName) return

    const where = { model: modelName }

    if (excludeId !== null) {
        where.id = { [Op.ne]: excludeId }
    }

    const existingMotorModel = await MotorType.findOne({
        where,
        attributes: ['id']
    })

    if (existingMotorModel) {
        throw new AppError(409, 'Data sudah terdaftar', [
            {
                field: 'model',
                message: 'Model sudah di daftarkan'
            }
        ])
    }

}

const listMotorTypes = async ({ page, limit }) => {
    const { count, rows } = await MotorType.findAndCountAll({
        order: [['id', 'ASC']],
        limit,
        offset: (page - 1) * limit,
    })

    return {
        motorTypes: rows,
        meta: {
            page,
            limit,
            total: count,
            totalPages: Math.ceil(count / limit)
        }
    }
}

const createMotorType = async ({ model, engineCode }) => {
    await findExistingMotorTypeModel(model)

    return MotorType.create({
        model,
        engineCode
    })
}

const updateMotorType = async (id, data) => {
    const motorType = await findMotorTypeOrFail(id)
    const changes = Object.fromEntries(
        ['model', 'engineCode']
            .filter((f) => data[f] !== undefined).
            map((f) => [f, data[f]])
    )

    if (changes.model !== undefined) {
        await findExistingMotorTypeModel(changes.model, id)
    }

    await motorType.update(changes)

    return motorType
}

const deleteMotorType = async (id) => {
    const motorType = await findMotorTypeOrFail(id)

    // product_compatibilities.motor_type_id memakai FK tanpa ON DELETE CASCADE.
    const compatibilityCount = await ProductCompatibility.count({ where: { motorTypeId: id } })
    if (compatibilityCount > 0) {
        throw new AppError(409, `Tipe motor tidak dapat dihapus karena masih terhubung dengan ${compatibilityCount} varian produk`)
    }

    await motorType.destroy()
}

module.exports = { listMotorTypes, createMotorType, updateMotorType, deleteMotorType }
