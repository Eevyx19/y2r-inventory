// Seeder contoh awal: 10 tipe motor, 10 produk suku cadang, masing-masing 5 varian (total 50 varian),
// lalu tiap varian dihubungkan ke produk, lokasi rak, dan tipe motor yang cocok.
// Isi lama tabel product_compatibilities, product_variants, products, dan motor_types dihapus dulu.
// Tabel locations tidak diubah: jalankan npm run seed:locations lebih dulu jika lokasi belum ada.
// Jalankan dengan: npm run seed:products

const { sequelize, Product, ProductVariant, MotorType, ProductCompatibility, Location, StockInItem, StockOutItem } = require('../../models')

// ID tipe motor sesuai urutan MOTOR_TYPES di bawah.
const M = {
    BEAT: 1,
    VARIO_125: 2,
    VARIO_150: 3,
    SCOOPY: 4,
    PCX: 5,
    CB150R: 6,
    NMAX: 7,
    MIO_M3: 8,
    AEROX: 9,
    VIXION: 10,
}

const HONDA_MATIC_KECIL = [M.BEAT, M.VARIO_125, M.SCOOPY]
const HONDA_MATIC_BESAR = [M.VARIO_150, M.PCX]
const HONDA_MATIC = [...HONDA_MATIC_KECIL, ...HONDA_MATIC_BESAR]
const YAMAHA_MATIC = [M.NMAX, M.MIO_M3, M.AEROX]
const SEMUA_MATIC = [...HONDA_MATIC, ...YAMAHA_MATIC]
const MOTOR_SPORT = [M.CB150R, M.VIXION]
const SEMUA_MOTOR = Object.values(M)

// Kode mesin di bawah adalah contoh untuk data awal. Sesuaikan dengan data bengkel jika berbeda.
const MOTOR_TYPES = [
    { model: 'Honda Beat eSP', engineCode: 'K25' },
    { model: 'Honda Vario 125 eSP', engineCode: 'K60' },
    { model: 'Honda Vario 150 eSP', engineCode: 'K59' },
    { model: 'Honda Scoopy eSP', engineCode: 'K93' },
    { model: 'Honda PCX 150', engineCode: 'K97' },
    { model: 'Honda CB150R StreetFire', engineCode: 'K15' },
    { model: 'Yamaha NMAX 155', engineCode: '2DP' },
    { model: 'Yamaha Mio M3 125', engineCode: '2PH' },
    { model: 'Yamaha Aerox 155 VVA', engineCode: 'B65' },
    { model: 'Yamaha Vixion 150', engineCode: '1PA' },
]

// Nama produk ditulis huruf kecil, sama seperti hasil validasi API saat produk dibuat.
const PRODUCTS = [
    {
        name: 'oli mesin',
        variants: [
            { brand: 'Motul', specification: '5100 10W-40 1L', sellingPrice: 95000, minimumStock: 10, motors: SEMUA_MOTOR },
            { brand: 'Shell', specification: 'Advance AX7 10W-40 0.8L', sellingPrice: 62000, minimumStock: 10, motors: SEMUA_MOTOR },
            { brand: 'Pertamina Enduro', specification: 'Matic 10W-30 0.8L', sellingPrice: 48000, minimumStock: 10, motors: SEMUA_MATIC },
            { brand: 'Yamalube', specification: 'Super Matic 20W-40 0.8L', sellingPrice: 55000, minimumStock: 8, motors: YAMAHA_MATIC },
            { brand: 'AHM Oil', specification: 'MPX2 10W-30 0.8L', sellingPrice: 52000, minimumStock: 8, motors: HONDA_MATIC },
        ],
    },
    {
        name: 'busi',
        variants: [
            { brand: 'NGK', specification: 'CPR8EA-9', sellingPrice: 25000, minimumStock: 10, motors: [M.CB150R, M.VIXION] },
            { brand: 'NGK', specification: 'CPR9EA-9', sellingPrice: 27000, minimumStock: 10, motors: [M.BEAT, M.VARIO_125, M.SCOOPY, M.VARIO_150, M.PCX] },
            { brand: 'NGK', specification: 'MR8E-9', sellingPrice: 32000, minimumStock: 6, motors: [M.NMAX, M.AEROX] },
            { brand: 'Denso', specification: 'U24EPR9', sellingPrice: 24000, minimumStock: 6, motors: [M.CB150R, M.VIXION] },
            { brand: 'NGK', specification: 'CR7HSA', sellingPrice: 22000, minimumStock: 6, motors: [M.MIO_M3] },
        ],
    },
    {
        name: 'kampas rem depan',
        variants: [
            { brand: 'Federal', specification: 'Cakram Beat/Vario/Scoopy', sellingPrice: 45000, minimumStock: 5, motors: HONDA_MATIC_KECIL },
            { brand: 'Aspira', specification: 'Cakram Vario 150/PCX', sellingPrice: 55000, minimumStock: 5, motors: HONDA_MATIC_BESAR },
            { brand: 'Indoparts', specification: 'Cakram NMAX/Aerox', sellingPrice: 50000, minimumStock: 5, motors: [M.NMAX, M.AEROX] },
            { brand: 'Yamaha Genuine Parts', specification: 'Cakram Mio M3', sellingPrice: 60000, minimumStock: 4, motors: [M.MIO_M3] },
            { brand: 'Federal', specification: 'Cakram CB150R/Vixion', sellingPrice: 48000, minimumStock: 4, motors: MOTOR_SPORT },
        ],
    },
    {
        name: 'aki',
        variants: [
            { brand: 'GS Astra', specification: 'GTZ5S MF 12V 3.5Ah', sellingPrice: 230000, minimumStock: 3, motors: [M.BEAT, M.VARIO_125, M.SCOOPY, M.MIO_M3] },
            { brand: 'Yuasa', specification: 'YTZ5S 12V 3.5Ah', sellingPrice: 250000, minimumStock: 3, motors: [M.BEAT, M.VARIO_125, M.SCOOPY, M.MIO_M3] },
            { brand: 'GS Astra', specification: 'GTZ6V MF 12V 5Ah', sellingPrice: 290000, minimumStock: 3, motors: [M.VARIO_150, M.PCX, M.CB150R, M.VIXION] },
            { brand: 'Yuasa', specification: 'YTZ7V 12V 6Ah', sellingPrice: 340000, minimumStock: 2, motors: [M.NMAX, M.AEROX] },
            { brand: 'Motobatt', specification: 'MTZ5S 12V 4Ah', sellingPrice: 270000, minimumStock: 2, motors: [M.BEAT, M.VARIO_125, M.SCOOPY, M.MIO_M3] },
        ],
    },
    {
        name: 'ban luar',
        variants: [
            { brand: 'IRC', specification: 'NR76 80/90-14 Tubeless', sellingPrice: 210000, minimumStock: 4, motors: [M.BEAT, M.VARIO_125, M.MIO_M3] },
            { brand: 'FDR', specification: 'Flemmo 90/90-14 Tubeless', sellingPrice: 240000, minimumStock: 4, motors: [M.BEAT, M.VARIO_125, M.VARIO_150, M.MIO_M3] },
            { brand: 'Corsa', specification: 'R46 100/80-14 Tubeless', sellingPrice: 280000, minimumStock: 3, motors: [M.VARIO_150, M.PCX] },
            { brand: 'IRC', specification: 'SS-560 110/70-13 Tubeless', sellingPrice: 320000, minimumStock: 3, motors: [M.NMAX, M.AEROX] },
            { brand: 'FDR', specification: 'Sport XR 100/80-17 Tubeless', sellingPrice: 300000, minimumStock: 3, motors: MOTOR_SPORT },
        ],
    },
    {
        name: 'v-belt',
        variants: [
            { brand: 'Honda Genuine Parts', specification: 'V-Belt K25 Beat eSP', sellingPrice: 115000, minimumStock: 4, motors: [M.BEAT, M.SCOOPY] },
            { brand: 'Honda Genuine Parts', specification: 'V-Belt K60 Vario 125', sellingPrice: 135000, minimumStock: 4, motors: [M.VARIO_125] },
            { brand: 'Bando', specification: 'V-Belt Vario 150/PCX 150', sellingPrice: 140000, minimumStock: 3, motors: HONDA_MATIC_BESAR },
            { brand: 'Yamaha Genuine Parts', specification: 'V-Belt NMAX/Aerox 155', sellingPrice: 160000, minimumStock: 3, motors: [M.NMAX, M.AEROX] },
            { brand: 'Gates', specification: 'V-Belt Mio M3', sellingPrice: 110000, minimumStock: 3, motors: [M.MIO_M3] },
        ],
    },
    {
        name: 'filter udara',
        variants: [
            { brand: 'Honda Genuine Parts', specification: 'Beat eSP/Scoopy eSP', sellingPrice: 55000, minimumStock: 4, motors: [M.BEAT, M.SCOOPY] },
            { brand: 'Honda Genuine Parts', specification: 'Vario 125/150 eSP', sellingPrice: 65000, minimumStock: 4, motors: [M.VARIO_125, M.VARIO_150] },
            { brand: 'Aspira', specification: 'PCX 150', sellingPrice: 60000, minimumStock: 3, motors: [M.PCX] },
            { brand: 'Yamaha Genuine Parts', specification: 'NMAX/Aerox 155', sellingPrice: 70000, minimumStock: 3, motors: [M.NMAX, M.AEROX] },
            { brand: 'Ferrox', specification: 'Stainless CB150R', sellingPrice: 350000, minimumStock: 1, motors: [M.CB150R] },
        ],
    },
    {
        name: 'gear set',
        variants: [
            { brand: 'SSS', specification: '428 14T-43T rantai 120L', sellingPrice: 260000, minimumStock: 2, motors: [M.CB150R] },
            { brand: 'TK Racing', specification: '428 14T-45T rantai 120L', sellingPrice: 230000, minimumStock: 2, motors: [M.VIXION] },
            { brand: 'Honda Genuine Parts', specification: 'Gear set CB150R original', sellingPrice: 420000, minimumStock: 1, motors: [M.CB150R] },
            { brand: 'Yamaha Genuine Parts', specification: 'Gear set Vixion original', sellingPrice: 400000, minimumStock: 1, motors: [M.VIXION] },
            { brand: 'DID', specification: 'Rantai 428H 120L', sellingPrice: 185000, minimumStock: 2, motors: MOTOR_SPORT },
        ],
    },
    {
        name: 'roller cvt',
        variants: [
            { brand: 'Honda Genuine Parts', specification: '15 gram set isi 6 (Beat)', sellingPrice: 65000, minimumStock: 3, motors: [M.BEAT, M.SCOOPY] },
            { brand: 'Honda Genuine Parts', specification: '18 gram set isi 6 (Vario)', sellingPrice: 75000, minimumStock: 3, motors: [M.VARIO_125, M.VARIO_150, M.PCX] },
            { brand: 'Yamaha Genuine Parts', specification: '13 gram set isi 6 (NMAX)', sellingPrice: 80000, minimumStock: 3, motors: [M.NMAX, M.AEROX] },
            { brand: 'Daytona', specification: '12 gram set isi 6', sellingPrice: 90000, minimumStock: 2, motors: [M.MIO_M3, M.BEAT] },
            { brand: 'Daytona', specification: '14 gram set isi 6', sellingPrice: 90000, minimumStock: 2, motors: [M.BEAT, M.SCOOPY, M.VARIO_125] },
        ],
    },
    {
        name: 'bohlam lampu depan',
        variants: [
            { brand: 'Osram', specification: 'HS1 12V 35/35W', sellingPrice: 45000, minimumStock: 5, motors: [M.MIO_M3, M.VIXION] },
            { brand: 'Philips', specification: 'HS1 12V 35/35W', sellingPrice: 48000, minimumStock: 5, motors: [M.MIO_M3, M.VIXION] },
            { brand: 'Osram', specification: 'T19 12V 25/25W', sellingPrice: 30000, minimumStock: 5, motors: [M.CB150R] },
            { brand: 'Philips', specification: 'LED HS1 6000K', sellingPrice: 150000, minimumStock: 2, motors: [M.MIO_M3, M.VIXION] },
            { brand: 'Stanley', specification: 'T19 12V 25/25W', sellingPrice: 28000, minimumStock: 5, motors: [M.CB150R] },
        ],
    },
]

const VARIANT_COUNT = PRODUCTS.reduce((total, product) => total + product.variants.length, 0)

// locationIds: ID lokasi berurutan; varian ke-n memakai lokasi ke-n agar tiap varian punya rak sendiri.
const buildSeedData = (locationIds) => {
    if (locationIds.length < VARIANT_COUNT) {
        throw new Error(`Seed dibatalkan: butuh minimal ${VARIANT_COUNT} lokasi, tersedia ${locationIds.length}. Jalankan npm run seed:locations terlebih dahulu.`)
    }

    // ID diisi berurutan agar hasil seed selalu sama dan mudah dirujuk.
    const motorTypes = MOTOR_TYPES.map((motorType, index) => ({ id: index + 1, ...motorType }))
    const products = []
    const variants = []
    const compatibilities = []

    PRODUCTS.forEach((product, productIndex) => {
        const productId = productIndex + 1
        products.push({ id: productId, name: product.name })

        product.variants.forEach(({ motors, ...variant }) => {
            const variantId = variants.length + 1
            variants.push({
                id: variantId,
                productId,
                locationId: locationIds[variantId - 1],
                ...variant,
                // Stok hanya boleh berubah lewat transaksi stok masuk/keluar, jadi seed selalu mulai dari 0.
                stock: 0,
            })
            for (const motorTypeId of new Set(motors)) {
                compatibilities.push({ productVariantId: variantId, motorTypeId })
            }
        })
    })

    return { motorTypes, products, variants, compatibilities }
}

const seedProducts = async () => {
    await sequelize.transaction(async (transaction) => {
        // Varian yang sudah punya riwayat stok tidak bisa dihapus (FK tanpa ON DELETE CASCADE).
        const stockItems = await StockInItem.count({ transaction }) + await StockOutItem.count({ transaction })
        if (stockItems > 0) {
            throw new Error(`Seed dibatalkan: ada ${stockItems} item transaksi stok yang memakai varian produk. Data transaksi tidak akan dihapus oleh seeder.`)
        }

        const locations = await Location.findAll({ attributes: ['id'], order: [['id', 'ASC']], transaction })
        const data = buildSeedData(locations.map((location) => location.id))

        // Urutan hapus mengikuti FK: kecocokan motor -> varian -> produk & tipe motor.
        const deleted = {
            compatibilities: await ProductCompatibility.destroy({ where: {}, transaction }),
            variants: await ProductVariant.destroy({ where: {}, transaction }),
            products: await Product.destroy({ where: {}, transaction }),
            motorTypes: await MotorType.destroy({ where: {}, transaction }),
        }

        await MotorType.bulkCreate(data.motorTypes, { transaction })
        await Product.bulkCreate(data.products, { transaction })
        await ProductVariant.bulkCreate(data.variants, { transaction })
        await ProductCompatibility.bulkCreate(data.compatibilities, { transaction })

        console.log('Data lama dihapus:', deleted)
        console.log('Data baru dibuat:', {
            motorTypes: data.motorTypes.length,
            products: data.products.length,
            variants: data.variants.length,
            compatibilities: data.compatibilities.length,
        })
    })
}

if (require.main === module) {
    sequelize.options.logging = false
    seedProducts()
        .catch((error) => {
            console.error(error.message)
            process.exitCode = 1
        })
        .finally(() => sequelize.close())
}

module.exports = { seedProducts, buildSeedData }
