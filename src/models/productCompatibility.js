module.exports = (sequelize, DataTypes) => {
    const ProductCompatibility = sequelize.define('ProductCompatibility', {
        id: {
            type: DataTypes.INTEGER.UNSIGNED,
            primaryKey: true,
            autoIncrement: true,
        },
        productVariantId: {
            type: DataTypes.INTEGER.UNSIGNED,
            allowNull: false,
        },
        motorTypeId: {
            type: DataTypes.INTEGER.UNSIGNED,
            allowNull: false,
        },
    }, {
        tableName: 'product_compatibilities',
        underscored: true,
        timestamps: false,
        indexes: [
            {
                name: 'uq_product_compatibilities_product_variant_motor_type',
                unique: true,
                fields: ['product_variant_id', 'motor_type_id'],
            },
        ],
    })

    ProductCompatibility.associate = (models) => {
        ProductCompatibility.belongsTo(models.ProductVariant, { foreignKey: 'productVariantId', as: 'productVariant' })
        ProductCompatibility.belongsTo(models.MotorType, { foreignKey: 'motorTypeId', as: 'motorType' })
    }

    return ProductCompatibility
}
