module.exports = (sequelize, DataTypes) => {
    const StockInItem = sequelize.define('StockInItem', {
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
        source: {
            type: DataTypes.STRING(50),
            allowNull: false,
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
        tableName: 'stock_in_items',
        underscored: true,
        timestamps: false,
    })

    StockInItem.associate = (models) => {
        StockInItem.belongsTo(models.StockMovement, { foreignKey: 'stockMovementId', as: 'stockMovement' })
        StockInItem.belongsTo(models.ProductVariant, { foreignKey: 'productVariantId', as: 'productVariant' })
    }

    return StockInItem
}
