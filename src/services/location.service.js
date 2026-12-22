const { Op } = require('sequelize')
const { Location, ProductVariant } = require('../models')
const AppError = require('../utils/appError')

const findLocationOrFail = async (id, options = {}) => {
    const location = await Location.findByPk(id, options)
    if (!location) {
        throw new AppError(404, 'Lokasi tidak ditemukan')
    }
    return location
}

// Menolak kode rak yang sudah dipakai lokasi lain.
// excludeId diisi saat update, agar lokasi yang sedang diubah tidak dianggap duplikat dirinya sendiri.
const findExistingLocation = async (rackCode, excludeId = null) => {
    // Lokasi tanpa kode rak tidak dianggap duplikat satu sama lain.
    if (!rackCode) return

    const where = { rackCode }
    if (excludeId !== null) {
        where.id = { [Op.ne]: excludeId }
    }

    const existingLocation = await Location.findOne({
        where,
        attributes: ['id']
    })

    if (existingLocation) {
        throw new AppError(409, 'Data sudah terdaftar', [
            { field: 'rackCode', message: 'Kode rak sudah digunakan' },
        ])
    }
}

const listLocations = async ({ page, limit }) => {
    const { count, rows } = await Location.findAndCountAll({
        order: [['id', 'ASC']],
        limit,
        offset: (page - 1) * limit,
    })

    return {
        locations: rows,
        meta: {
            page,
            limit,
            total: count,
            totalPages: Math.ceil(count / limit)
        }
    }
}

const createLocation = async ({ rackCode = null, description = null }) => {
    await findExistingLocation(rackCode)

    return Location.create({ rackCode, description })
}

const updateLocation = async (id, data) => {
    const location = await findLocationOrFail(id)


    const next = {
        rackCode: data.rackCode !== undefined ? data.rackCode : location.rackCode,
        description: data.description !== undefined ? data.description : location.description,
    }
    // Pengaman untuk data lama yang mungkin belum punya kode rak: kode rak wajib ada setelah diubah.
    if (!next.rackCode) {
        throw new AppError(400, 'Data tidak valid', [
            { field: 'rackCode', message: 'Kode rak wajib diisi' },
        ])
    }

    await findExistingLocation(next.rackCode, location.id)

    await location.update(next)
    return location
}

const deleteLocation = async (id) => {
    const location = await findLocationOrFail(id)

    // product_variants.location_id memakai FK tanpa ON DELETE CASCADE.
    const variantCount = await ProductVariant.count({
        where: {
            locationId: id
        }
    })
    
    if (variantCount > 0) {
        throw new AppError(409, `Lokasi tidak dapat dihapus karena masih dipakai oleh ${variantCount} varian produk`)
    }

    await location.destroy()
}

module.exports = { listLocations, createLocation, updateLocation, deleteLocation }
