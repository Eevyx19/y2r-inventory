const { Op } = require('sequelize')
const { Product, ProductVariant, Location } = require('../models')
const AppError = require('../utils/appError')
const escapeLike = require('../utils/escapeLike')

const findProductOrFail = async (id, options = {}) => {
    const product = await Product.findByPk(id, options)
    if (!product) {
        throw new AppError(404, 'Produk tidak ditemukan')
    }
    return product
}

const listProducts = async ({ page, limit, search }) => {
    const where = search ? { name: { [Op.like]: `%${escapeLike(search)}%` } } : {}

    const { count, rows } = await Product.findAndCountAll({
        where,
        order: [['id', 'ASC']],
        limit,
        offset: (page - 1) * limit,
    })

    return {
        products: rows,
        meta: {
            page,
            limit,
            total: count,
            totalPages: Math.ceil(count / limit),
        },
    }
}

const getProductById = (id) => findProductOrFail(id, {
    include: [
        {
            model: ProductVariant,
            as: 'variants',
            include: [
                {
                    model: Location, as: 'location'
                }
            ],
        }
    ],
    order: [
        [
            {
                model: ProductVariant,
                as: 'variants'
            }, 'id', 'ASC'
        ]
    ],
})

const createProduct = ({ name }) => Product.create({ name })

const updateProduct = async (id, { name }) => {
    const product = await findProductOrFail(id)
    await product.update({ name })
    return product
}

const deleteProduct = async (id) => {
    const product = await findProductOrFail(id)

    // Tabel product_variants memakai FK ke products tanpa ON DELETE CASCADE,
    // jadi produk yang masih punya varian tidak boleh dihapus.
    const variantCount = await ProductVariant.count({ where: { productId: id } })
    if (variantCount > 0) {
        throw new AppError(409, `Produk tidak dapat dihapus karena masih memiliki ${variantCount} varian`)
    }

    await product.destroy()
}

module.exports = { listProducts, getProductById, createProduct, updateProduct, deleteProduct }
