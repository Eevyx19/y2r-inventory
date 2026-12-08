module.exports = (sequelize, DataTypes) => {
    const StockMovement = sequelize.define('StockMovement', {
        id: {
            type: DataTypes.INTEGER.UNSIGNED,
            primaryKey: true,
            autoIncrement: true,
        },
        userId: {
            type: DataTypes.INTEGER.UNSIGNED,
            allowNull: false,
        },
        referenceNumber: {
            type: DataTypes.STRING(50),
            allowNull: false,
            unique: true,
        },
        movementType: {
            type: DataTypes.ENUM('in', 'out'),
            allowNull: false,
        },
        status: {
            type: DataTypes.ENUM('pending', 'completed', 'cancelled'),
            allowNull: false,
            defaultValue: 'pending',
        },
        movementDate: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: DataTypes.NOW,
        },
    }, {
        tableName: 'stock_movements',
        underscored: true,
        timestamps: true,
    })

    StockMovement.associate = (models) => {
        StockMovement.belongsTo(models.User, { foreignKey: 'userId', as: 'user' })
        StockMovement.hasMany(models.StockInItem, { foreignKey: 'stockMovementId', as: 'stockInItems' })
        StockMovement.hasMany(models.StockOutItem, { foreignKey: 'stockMovementId', as: 'stockOutItems' })
    }

    return StockMovement
}
