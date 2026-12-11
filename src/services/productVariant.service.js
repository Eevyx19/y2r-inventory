const { Op } = require('sequelize')
const {
    Product,
    ProductVariant,
    Location,
    MotorType,
    StockInItem,
    StockOutItem,
    ProductCompatibility,
} = require('../models')
const AppError = require('../utils/appError')
const escapeLike = require('../utils/escapeLike')

const ensureProductExists = async (productId) => {
    const product = await Product.findByPk(productId, { attributes: ['id'] })
    if (!product) {
        throw new AppError(404, 'Produk tidak ditemukan')
    }
}

const ensureLocationExists = async (locationId) => {
    const location = await Location.findByPk(locationId, { attributes: ['id'] })
    if (!location) {
        throw new AppError(400, 'Data tidak valid', [
            { field: 'locationId', message: 'Lokasi tidak ditemukan' },
        ])
    }
}

// Varian hanya ditemukan jika memang milik produk di URL.
const findVariantOrFail = async (productId, id, options = {}) => {
    await ensureProductExists(productId)
    const variant = await ProductVariant.findOne({
        where: {
            id, productId
        }, ...options
    })

    if (!variant) {
        throw new AppError(404, 'Varian tidak ditemukan pada produk ini')
    }
    return variant
}

const listVariants = async (productId, { page, limit }) => {
    await ensureProductExists(productId)

    const { count, rows } = await ProductVariant.findAndCountAll({
        attributes: [
            'id',
            'brand',
            'specification',
            'stock',
            'minimumStock',
            'sellingPrice',
            'createdAt',
            'updatedAt'
        ],
        where: {
            productId
        },
        include: [
            { model: Location, as: 'location', attributes: ['id', 'rackCode', 'description'] },
            { model: Product, as: 'product', attributes: ['id', 'name'] },
            {
                model: MotorType, as: 'motorTypes', attributes: ['id', 'model', 'engineCode'], through: {
                    attributes: [],
                }, required: true
            }
        ],
        order: [['id', 'ASC']],
        limit,
        offset: (page - 1) * limit,
    })

    return {
        variants: rows,
        meta: { page, limit, total: count, totalPages: Math.ceil(count / limit) },
    }
}

// List varian dari semua produk, untuk halaman daftar varian.
// Setiap baris membawa productId dan nama produk, agar frontend bisa membuka
// detail varian di /products/:productId/variants/:id.
const listAllVariants = async ({ page, limit, search }) => {
    const pattern = search && `%${escapeLike(search)}%`
    const where = search ? {
        [Op.or]: [
            { brand: { [Op.like]: pattern } },
            { specification: { [Op.like]: pattern } },
            // Mencari di kolom tabel products lewat include 'product'.
            { '$product.name$': { [Op.like]: pattern } },
        ],
    } : {}

    const { count, rows } = await ProductVariant.findAndCountAll({
        attributes: [
            'id',
            'brand',
            'specification',
            'stock',
            'minimumStock',
            'sellingPrice',
            'createdAt',
            'updatedAt'
        ],
        where,
        include: [
            { model: Product, as: 'product', attributes: ['id', 'name'] },
            { model: Location, as: 'location', attributes: ['id', 'rackCode'] }
        ],
        order: [['id', 'ASC']],
        limit,
        offset: (page - 1) * limit,
        // Diperlukan agar filter '$product.name$' bisa dipakai bersama limit/offset.
        subQuery: false,
    })

    return {
        variants: rows,
        meta: {
            page,
            limit,
            total: count,
            totalPages: Math.ceil(count / limit)
        },
    }
}

// Detail varian beserta lokasi dan tipe motor yang cocok.
const getVariant = (productId, id) => findVariantOrFail(productId, id, {
    include: [
        { model: Location, as: 'location' },
        // Kolom tabel penghubung (product_compatibilities) tidak perlu ikut di response.
        { model: MotorType, as: 'motorTypes', through: { attributes: [] } },
    ],
    order: [[{ model: MotorType, as: 'motorTypes' }, 'id', 'ASC']],
})

const createVariant = async (productId, data) => {
    await ensureProductExists(productId)
    await ensureLocationExists(data.locationId)

    const variant = await ProductVariant.create({
        productId,
        locationId: data.locationId,
        brand: data.brand,
        specification: data.specification ?? null,
        minimumStock: data.minimumStock,
        sellingPrice: data.sellingPrice,
        // Varian baru selalu mulai dari stok 0. Stok bertambah lewat transaksi stok masuk.
        stock: 0,
    })

    return getVariant(productId, variant.id)
}

const updateVariant = async (productId, id, data) => {
    const variant = await findVariantOrFail(productId, id)
    if (data.locationId !== undefined) {
        await ensureLocationExists(data.locationId)
    }

    const fields = ['locationId', 'brand', 'specification', 'minimumStock', 'sellingPrice']
    const changes = Object.fromEntries(fields.filter((f) => data[f] !== undefined).map((f) => [f, data[f]]))

    await variant.update(changes)
    return getVariant(productId, id)
}

const deleteVariant = async (productId, id) => {
    const variant = await findVariantOrFail(productId, id)

    // Riwayat stok dan kecocokan motor memakai FK tanpa ON DELETE CASCADE.
    const [stockIn, stockOut, compatibilities] = await Promise.all([
        StockInItem.count({ where: { productVariantId: id } }),
        StockOutItem.count({ where: { productVariantId: id } }),
        ProductCompatibility.count({ where: { productVariantId: id } }),
    ])

    const reasons = []
    if (stockIn + stockOut > 0) reasons.push(`${stockIn + stockOut} riwayat transaksi stok`)
    if (compatibilities > 0) reasons.push(`${compatibilities} data kecocokan motor`)
    if (reasons.length > 0) {
        throw new AppError(409, `Varian tidak dapat dihapus karena masih memiliki ${reasons.join(' dan ')}`)
    }

    await variant.destroy()
}

module.exports = { listVariants, listAllVariants, getVariant, createVariant, updateVariant, deleteVariant, findVariantOrFail }
