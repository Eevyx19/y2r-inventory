module.exports = (sequelize, DataTypes) => {
    const ProductVariant = sequelize.define('ProductVariant', {
        id: {
            type: DataTypes.INTEGER.UNSIGNED,
            primaryKey: true,
            autoIncrement: true,
        },
        productId: {
            type: DataTypes.INTEGER.UNSIGNED,
            allowNull: false,
        },
        locationId: {
            type: DataTypes.INTEGER.UNSIGNED,
            allowNull: false,
        },
        brand: {
            type: DataTypes.STRING(50),
            allowNull: false,
        },
        specification: {
            type: DataTypes.STRING(50),
            allowNull: true,
        },
        stock: {
            type: DataTypes.INTEGER.UNSIGNED,
            allowNull: false,
            defaultValue: 0,
        },
        minimumStock: {
            type: DataTypes.INTEGER.UNSIGNED,
            allowNull: false,
            defaultValue: 0,
        },
        sellingPrice: {
            type: DataTypes.DECIMAL(15, 2),
            allowNull: false,
            defaultValue: 0,
        },
    }, {
        tableName: 'product_variants',
        underscored: true,
        timestamps: true,
    })

    ProductVariant.associate = (models) => {
        ProductVariant.belongsTo(models.Product, { foreignKey: 'productId', as: 'product' })
        ProductVariant.belongsTo(models.Location, { foreignKey: 'locationId', as: 'location' })
        ProductVariant.belongsToMany(models.MotorType, {
            through: models.ProductCompatibility,
            foreignKey: 'productVariantId',
            otherKey: 'motorTypeId',
            as: 'motorTypes',
        })
        ProductVariant.hasMany(models.ProductCompatibility, { foreignKey: 'productVariantId', as: 'compatibilities' })
        ProductVariant.hasMany(models.StockInItem, { foreignKey: 'productVariantId', as: 'stockInItems' })
        ProductVariant.hasMany(models.StockOutItem, { foreignKey: 'productVariantId', as: 'stockOutItems' })
    }

    return ProductVariant
}
