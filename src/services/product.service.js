const { Op } = require('sequelize')
const { Product, ProductVariant } = require('../models')
const AppError = require('../utils/appError')
const escapeLike = require('../utils/escapeLike')

const findProductOrFail = async (id, options = {}) => {
    const product = await Product.findByPk(id, options)
    if (!product) {
        throw new AppError(404, 'Produk tidak ditemukan')
    }
    return product
}

const findExistingProduct = async (name, excludeId = null) => {
    if (!name) return

    const where = { name }

    if (excludeId !== null) {
        where.id = { [Op.ne]: excludeId }
    }

    const existingProduct = await Product.findOne({
        where,
        attributes: ['id']
    })

    if (existingProduct) {
        throw new AppError(409, 'Data sudah terdaftar', [{
            field: 'name',
            message: 'Nama produk sudah digunakan'
        }])
    }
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

const createProduct = async ({ name }) => {
    await findExistingProduct(name)
    return Product.create({ name })
}

const updateProduct = async (id, { name }) => {
    const product = await findProductOrFail(id)
    if (name !== undefined) {
        await findExistingProduct(name, id)
    }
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

module.exports = { listProducts, createProduct, updateProduct, deleteProduct }
