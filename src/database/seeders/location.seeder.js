// Seeder lokasi rak: menghapus seluruh isi tabel locations, lalu mengisi kode rak R1-A-01 s.d. R1-A-69.
// Kode kelipatan 10 (R1-A-10, R1-A-20, ..., R1-A-60) tidak ada di bengkel, jadi dilewati.
// Jalankan dengan: npm run seed:locations

const { sequelize, Location, ProductVariant } = require('../../models')

const RACK_PREFIX = 'R1-A'
const LAST_NUMBER = 69

const buildLocations = () => {
    const locations = []
    for (let number = 1; number <= LAST_NUMBER; number++) {
        if (number % 10 === 0) continue
        locations.push({
            // ID diisi berurutan agar hasil seed selalu sama dan mudah dirujuk, misalnya oleh seed varian.
            id: locations.length + 1,
            rackCode: `${RACK_PREFIX}-${String(number).padStart(2, '0')}`,
            description: null,
        })
    }
    return locations
}

const seedLocations = async () => {
    const locations = buildLocations()

    await sequelize.transaction(async (transaction) => {
        // Lokasi yang masih dipakai varian tidak bisa dihapus (FK tanpa ON DELETE CASCADE).
        const variantCount = await ProductVariant.count({ transaction })
        if (variantCount > 0) {
            throw new Error(`Seed dibatalkan: ada ${variantCount} varian produk yang masih memakai lokasi. Hapus atau pindahkan varian terlebih dahulu.`)
        }

        const deleted = await Location.destroy({ where: {}, transaction })
        await Location.bulkCreate(locations, { transaction })
        console.log(`Lokasi lama dihapus: ${deleted}`)
        console.log(`Lokasi baru dibuat: ${locations.length} (${locations[0].rackCode} s.d. ${locations[locations.length - 1].rackCode})`)
    })
}

if (require.main === module) {
    sequelize.options.logging = false
    seedLocations()
        .catch((error) => {
            console.error(error.message)
            process.exitCode = 1
        })
        .finally(() => sequelize.close())
}

module.exports = { seedLocations, buildLocations }
