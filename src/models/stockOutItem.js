module.exports = (sequelize, DataTypes) => {
    const StockOutItem = sequelize.define('StockOutItem', {
        id: {
            type: DataTypes.INTEGER.UNSIGNED,
            primaryKey: true,
            autoIncrement: true,
        },
        stockMovementId: {
            type: DataTypes.INTEGER.UNSIGNED,
            allowNull: false,
        },
        productVariantId: {
            type: DataTypes.INTEGER.UNSIGNED,
            allowNull: false,
        },
        reason: {
            type: DataTypes.ENUM('sale', 'internal', 'broken'),
            allowNull: false,
            defaultValue: 'sale',
        },
        stockBefore: {
            type: DataTypes.INTEGER.UNSIGNED,
            allowNull: false,
        },
        quantity: {
            type: DataTypes.INTEGER.UNSIGNED,
            allowNull: false,
            defaultValue: 1,
        },
        stockAfter: {
            type: DataTypes.INTEGER.UNSIGNED,
            allowNull: false,
        },
    }, {
        tableName: 'stock_out_items',
        underscored: true,
        timestamps: false,
    })

    StockOutItem.associate = (models) => {
        StockOutItem.belongsTo(models.StockMovement, { foreignKey: 'stockMovementId', as: 'stockMovement' })
        StockOutItem.belongsTo(models.ProductVariant, { foreignKey: 'productVariantId', as: 'productVariant' })
    }

    return StockOutItem
}
