module.exports = (sequelize, DataTypes) => {
    const EmailVerification = sequelize.define('EmailVerification', {
        id: {
            type: DataTypes.INTEGER.UNSIGNED,
            primaryKey: true,
            autoIncrement: true,
        },
        userId: {
            type: DataTypes.INTEGER.UNSIGNED,
            allowNull: false,
            unique: true,
        },
        newEmail: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },
        otpHash: {
            type: DataTypes.STRING(64),
            allowNull: false,
        },
        expiresAt: {
            type: DataTypes.DATE,
            allowNull: false,
        },
        attempts: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 0,
        },
    }, {
        tableName: 'email_verifications',
        underscored: true,
        timestamps: true,
    })

    EmailVerification.associate = (models) => {
        EmailVerification.belongsTo(models.User, { 
            foreignKey: 'userId', 
            as: 'user' 
        })
    }

    return EmailVerification
}
