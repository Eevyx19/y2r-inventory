const { Location, ProductVariant, Product } = require('../models')
const AppError = require('../utils/appError')

const findLocationOrFail = async (id, options = {}) => {
    const location = await Location.findByPk(id, options)
    if (!location) {
        throw new AppError(404, 'Lokasi tidak ditemukan')
    }
    return location
}

const findExistingLocation = async (rackCode) => {
    const existingLocation = await Location.findOne({
        where: { rackCode }
    })

    if (existingLocation) {
        throw new AppError(409, 'Data sudah terdaftar')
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
        meta: { page, limit, total: count, totalPages: Math.ceil(count / limit) },
    }
}

// Detail lokasi beserta varian produk yang disimpan di rak tersebut.
const getLocationById = (id) => findLocationOrFail(id, {
    include: [{
        model: ProductVariant,
        as: 'productVariants',
        include: [{ model: Product, as: 'product' }],
    }],
    order: [[{ model: ProductVariant, as: 'productVariants' }, 'id', 'ASC']],
})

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
    if (!next.rackCode && !next.description) {
        throw new AppError(400, 'Data tidak valid', [
            { field: 'rackCode', message: 'Kode rak atau deskripsi wajib diisi' },
        ])
    }
    
    await findExistingLocation(next.rackCode)

    await location.update(next)
    return location
}

const deleteLocation = async (id) => {
    const location = await findLocationOrFail(id)

    // product_variants.location_id memakai FK tanpa ON DELETE CASCADE.
    const variantCount = await ProductVariant.count({ where: { locationId: id } })
    if (variantCount > 0) {
        throw new AppError(409, `Lokasi tidak dapat dihapus karena masih dipakai oleh ${variantCount} varian produk`)
    }

    await location.destroy()
}

module.exports = { listLocations, getLocationById, createLocation, updateLocation, deleteLocation }
