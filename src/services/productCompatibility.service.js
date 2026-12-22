const { Op } = require('sequelize')
const { sequelize, MotorType, ProductCompatibility } = require('../models')
const AppError = require('../utils/appError')
const { findVariantOrFail } = require('./productVariant.service')

const listMotorTypesOfVariant = async (variant) => variant.getMotorTypes({
    // Kolom tabel penghubung (product_compatibilities) tidak perlu ikut di response.
    joinTableAttributes: [],
    order: [['id', 'ASC']],
})

const listCompatibilities = async (productId, variantId) => {
    const variant = await findVariantOrFail(productId, variantId)
    return listMotorTypesOfVariant(variant)
}

// Menambah tipe motor yang cocok untuk varian. Tipe motor yang sudah terhubung dilewati, bukan error.
const addCompatibilities = async (productId, variantId, motorTypeIds) => {
    const variant = await findVariantOrFail(productId, variantId)

    const found = await MotorType.findAll({
        where: {
            id: {
                [Op.in]: motorTypeIds
            }
        },
        attributes: ['id']
    })

    const foundIds = new Set(found.map((m) => m.id))

    const missing = motorTypeIds.filter((id) => !foundIds.has(id))

    if (missing.length > 0) {
        throw new AppError(400, 'Data tidak valid', [
            { field: 'motorTypeIds', message: `Tipe motor tidak ditemukan: ${missing.join(', ')}` },
        ])
    }

    const added = await sequelize.transaction(async (transaction) => {
        const existing = await ProductCompatibility.findAll({
            where: {
                productVariantId: variantId,
                motorTypeId: {
                    [Op.in]: motorTypeIds
                }
            },
            attributes: ['motorTypeId'],
            transaction,
        })

        const existingIds = new Set(existing.map((c) => c.motorTypeId))

        const toAdd = motorTypeIds.filter((id) => !existingIds.has(id))

        await ProductCompatibility.bulkCreate(
            toAdd.map((motorTypeId) => ({ 
                productVariantId: variantId, motorTypeId 
            })),
            { transaction },
        )
        return toAdd
    })

    return {
        added,
        alreadyLinked: motorTypeIds.filter((id) => !added.includes(id)),
        motorTypes: await listMotorTypesOfVariant(variant),
    }
}

const removeCompatibility = async (productId, variantId, motorTypeId) => {
    await findVariantOrFail(productId, variantId)

    const deleted = await ProductCompatibility.destroy({
        where: {
            productVariantId: variantId,
            motorTypeId
        }
    })
    if (deleted === 0) {
        throw new AppError(404, 'Tipe motor tidak terhubung dengan varian ini')
    }
}

module.exports = { listCompatibilities, addCompatibilities, removeCompatibility }
