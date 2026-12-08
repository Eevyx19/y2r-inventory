module.exports = (sequelize, DataTypes) => {
    const Location = sequelize.define('Location', {
        id: {
            type: DataTypes.INTEGER.UNSIGNED,
            primaryKey: true,
            autoIncrement: true,
        },
        rackCode: {
            type: DataTypes.STRING(50),
            allowNull: true,
        },
        description: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
    }, {
        tableName: 'locations',
        underscored: true,
        timestamps: true,
    })

    Location.associate = (models) => {
        Location.hasMany(models.ProductVariant, { foreignKey: 'locationId', as: 'productVariants' })
    }

    return Location
}
