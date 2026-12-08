const { DataTypes } = require('sequelize')
const sequelize = require('../config/db')

const models = {
    User: require('./user')(sequelize, DataTypes),
    EmailVerification: require('./emailVerification')(sequelize, DataTypes),
    Location: require('./location')(sequelize, DataTypes),
    MotorType: require('./motorType')(sequelize, DataTypes),
    Product: require('./product')(sequelize, DataTypes),
    ProductVariant: require('./productVariant')(sequelize, DataTypes),
    ProductCompatibility: require('./productCompatibility')(sequelize, DataTypes),
    StockMovement: require('./stockMovement')(sequelize, DataTypes),
    StockInItem: require('./stockInItem')(sequelize, DataTypes),
    StockOutItem: require('./stockOutItem')(sequelize, DataTypes),
}

Object.values(models).forEach((model) => {
    if (typeof model.associate === 'function') {
        model.associate(models)
    }
})

module.exports = { sequelize, ...models }
