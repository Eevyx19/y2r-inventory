require('dotenv').config()
const sequelize = require('./config/db')
const app = require('./app')
const PORT = process.env.PORT || 3000

const startServer = async () => {
    try {
        await sequelize.authenticate()
        console.log('MySQL and Sequelize are connected')
    } catch (error) {
        console.error('Gagal terhubung ke database. Periksa konfigurasi DB_* di file .env.')
        console.error(`Penyebab: ${error.message}`)
        process.exit(1)
    }

    app.listen(PORT, () => {
        console.log(`Server is running on http://localhost:${PORT}`)
    })
}

startServer()
