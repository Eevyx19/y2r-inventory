module.exports = (sequelize, DataTypes) => {
    const User = sequelize.define('User', {
        id: {
            type: DataTypes.INTEGER.UNSIGNED,
            primaryKey: true,
            autoIncrement: true,
        },
        username: {
            type: DataTypes.STRING(50),
            allowNull: false,
            unique: true,
        },
        email: {
            type: DataTypes.STRING(255),
            allowNull: false,
            unique: true,
        },
        password: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },
        role: {
            type: DataTypes.ENUM('admin', 'staff'),
            allowNull: false,
            defaultValue: 'staff',
        },
    }, {
        tableName: 'users',
        underscored: true,
        timestamps: true,
        defaultScope: {
            attributes: { exclude: ['password'] },
        },
        scopes: {
            withPassword: { attributes: { include: ['password'] } },
        },
    })

    User.associate = (models) => {
        User.hasOne(models.EmailVerification, { 
            foreignKey: 'userId', 
            as: 'emailVerification' 
        })
        User.hasMany(models.StockMovement, { 
            foreignKey: 'userId', 
            as: 'stockMovements' 
        })
    }

    return User
}
