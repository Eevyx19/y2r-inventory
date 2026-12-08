module.exports = (sequelize, DataTypes) => {
    const Product = sequelize.define('Product', {
        id: {
            type: DataTypes.INTEGER.UNSIGNED,
            primaryKey: true,
            autoIncrement: true,
        },
        name: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },
    }, {
        tableName: 'products',
        underscored: true,
        timestamps: true,
    })

    Product.associate = (models) => {
        Product.hasMany(models.ProductVariant, { foreignKey: 'productId', as: 'variants' })
    }

    return Product
}
