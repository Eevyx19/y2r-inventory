module.exports = (sequelize, DataTypes) => {
    const MotorType = sequelize.define('MotorType', {
        id: {
            type: DataTypes.INTEGER.UNSIGNED,
            primaryKey: true,
            autoIncrement: true,
        },
        model: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },
        engineCode: {
            type: DataTypes.STRING(50),
            allowNull: false,
        },
    }, {
        tableName: 'motor_types',
        underscored: true,
        timestamps: true,
    })

    MotorType.associate = (models) => {
        MotorType.belongsToMany(models.ProductVariant, {
            through: models.ProductCompatibility,
            foreignKey: 'motorTypeId',
            otherKey: 'productVariantId',
            as: 'productVariants',
        })
        MotorType.hasMany(models.ProductCompatibility, { foreignKey: 'motorTypeId', as: 'compatibilities' })
    }

    return MotorType
}
