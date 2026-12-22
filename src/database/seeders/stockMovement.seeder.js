// Seeder contoh transaksi stok: mengisi stock_movements, stock_in_items, dan stock_out_items,
// lalu menyesuaikan stok di product_variants agar cocok dengan riwayat transaksinya.
// Seeder ini tidak menghapus data apa pun: jika sudah ada transaksi stok, seed dibatalkan.
// Syarat: seed lokasi dan produk sudah dijalankan, dan sudah ada minimal satu user admin.
// Jalankan dengan: node src/database/seeders/stockMovement.seeder.js

const {
  sequelize,
  StockMovement,
  StockInItem,
  StockOutItem,
  ProductVariant,
  User,
} = require("../../models");

// ID varian mengikuti urutan di product.seeder.js, 5 varian per produk:
// 1-5 oli mesin, 6-10 busi, 11-15 kampas rem depan, 16-20 aki, 21-25 ban luar,
// 26-30 v-belt, 31-35 filter udara, 36-40 gear set, 41-45 roller cvt, 46-50 bohlam lampu depan.

// Barang masuk berurutan mulai dari firstVariantId, satu jumlah untuk tiap varian.
const stockInFrom = (firstVariantId, source, quantities) =>
  quantities.map((quantity, index) => ({
    productVariantId: firstVariantId + index,
    quantity,
    source,
  }));

const stockOut = (productVariantId, quantity, reason = "sale") => ({
  productVariantId,
  quantity,
  reason,
});

// Ditulis berurutan menurut tanggal, karena stok dihitung dari transaksi pertama ke terakhir.
// Sumber barang ditulis huruf kecil, sama seperti hasil validasi API.
const STOCK_MOVEMENTS = [
  // Stok awal: semua varian terisi.
  {
    referenceNumber: "SEED-IN-001",
    movementType: "in",
    movementDate: "2026-11-02T09:00:00+07:00",
    items: stockInFrom(
      1,
      "supplier oli dan busi",
      [30, 30, 24, 20, 20, 25, 25, 15, 15, 12],
    ),
  },
  {
    referenceNumber: "SEED-IN-002",
    movementType: "in",
    movementDate: "2026-11-02T10:30:00+07:00",
    items: stockInFrom(
      11,
      "supplier rem dan aki",
      [15, 12, 12, 10, 10, 8, 8, 6, 5, 5],
    ),
  },
  {
    referenceNumber: "SEED-IN-003",
    movementType: "in",
    movementDate: "2026-11-03T09:15:00+07:00",
    items: stockInFrom(
      21,
      "supplier ban dan v-belt",
      [12, 12, 8, 8, 8, 10, 10, 8, 8, 8],
    ),
  },
  {
    referenceNumber: "SEED-IN-004",
    movementType: "in",
    movementDate: "2026-11-03T13:00:00+07:00",
    items: stockInFrom(
      31,
      "supplier filter dan gear set",
      [10, 10, 8, 8, 3, 5, 5, 3, 3, 5],
    ),
  },
  {
    referenceNumber: "SEED-IN-005",
    movementType: "in",
    movementDate: "2026-11-04T09:00:00+07:00",
    items: stockInFrom(
      41,
      "supplier cvt dan lampu",
      [8, 8, 8, 6, 6, 15, 15, 12, 5, 12],
    ),
  },

  {
    referenceNumber: "SEED-OUT-001",
    movementType: "out",
    movementDate: "2026-11-06T10:20:00+07:00",
    items: [stockOut(1, 6), stockOut(7, 5), stockOut(11, 3)],
  },
  {
    referenceNumber: "SEED-OUT-002",
    movementType: "out",
    movementDate: "2026-11-10T14:05:00+07:00",
    items: [stockOut(3, 8), stockOut(26, 2), stockOut(41, 2)],
  },
  // Dipakai sendiri oleh bengkel.
  {
    referenceNumber: "SEED-OUT-003",
    movementType: "out",
    movementDate: "2026-11-13T08:45:00+07:00",
    items: [stockOut(2, 2, "internal"), stockOut(46, 1, "internal")],
  },
  // Varian yang sama boleh muncul dua kali jika alasannya berbeda.
  {
    referenceNumber: "SEED-OUT-004",
    movementType: "out",
    movementDate: "2026-11-18T16:30:00+07:00",
    items: [stockOut(16, 3), stockOut(16, 1, "broken"), stockOut(21, 4)],
  },
  {
    referenceNumber: "SEED-OUT-005",
    movementType: "out",
    movementDate: "2026-11-24T11:10:00+07:00",
    items: [stockOut(1, 14), stockOut(5, 9), stockOut(31, 3)],
  },

  // Isi ulang oli yang mulai menipis.
  {
    referenceNumber: "SEED-IN-006",
    movementType: "in",
    movementDate: "2026-11-27T09:30:00+07:00",
    items: stockInFrom(1, "supplier oli dan busi", [20, 10]),
  },

  {
    referenceNumber: "SEED-OUT-006",
    movementType: "out",
    movementDate: "2026-12-01T13:40:00+07:00",
    items: [stockOut(47, 2, "broken"), stockOut(49, 1, "broken")],
  },
  // Varian 19 dan 24 berakhir di bawah stok minimum, varian 38 habis: contoh untuk peringatan stok.
  {
    referenceNumber: "SEED-OUT-007",
    movementType: "out",
    movementDate: "2026-12-04T15:00:00+07:00",
    items: [stockOut(19, 4), stockOut(24, 6), stockOut(38, 3)],
  },
  {
    referenceNumber: "SEED-OUT-008",
    movementType: "out",
    movementDate: "2026-12-08T10:00:00+07:00",
    items: [stockOut(1, 5), stockOut(8, 4), stockOut(40, 1), stockOut(50, 3)],
  },
];

// Menghitung stockBefore dan stockAfter tiap item. stocks (Map id varian -> stok) ikut diperbarui.
const applyItems = ({ referenceNumber, movementType, items }, stocks) =>
  items.map((item) => {
    const stockBefore = stocks.get(item.productVariantId);
    const stockAfter =
      movementType === "in"
        ? stockBefore + item.quantity
        : stockBefore - item.quantity;
    if (stockAfter < 0) {
      throw new Error(
        `Seed dibatalkan: stok varian ${item.productVariantId} tidak mencukupi pada ${referenceNumber}.`,
      );
    }
    stocks.set(item.productVariantId, stockAfter);
    return { ...item, stockBefore, stockAfter };
  });

const seedStockMovements = async () => {
  await sequelize.transaction(async (transaction) => {
    const movementCount = await StockMovement.count({ transaction });
    if (movementCount > 0) {
      throw new Error(
        `Seed dibatalkan: sudah ada ${movementCount} transaksi stok. Riwayat transaksi tidak akan dihapus oleh seeder.`,
      );
    }

    // Transaksi stok hanya boleh dicatat oleh admin, sama seperti di API.
    const admin = await User.findOne({
      where: { role: "admin" },
      order: [["id", "ASC"]],
      transaction,
    });
    if (!admin) {
      throw new Error(
        "Seed dibatalkan: belum ada user admin. Daftarkan user lalu ubah role-nya menjadi admin terlebih dahulu.",
      );
    }

    const variantIds = [
      ...new Set(
        STOCK_MOVEMENTS.flatMap(({ items }) =>
          items.map((item) => item.productVariantId),
        ),
      ),
    ];
    const variants = await ProductVariant.findAll({
      where: { id: variantIds },
      order: [["id", "ASC"]],
      lock: transaction.LOCK.UPDATE,
      transaction,
    });
    if (variants.length < variantIds.length) {
      throw new Error(
        `Seed dibatalkan: butuh ${variantIds.length} varian produk, ditemukan ${variants.length}. Jalankan npm run seed:products terlebih dahulu.`,
      );
    }

    const stocks = new Map(
      variants.map((variant) => [variant.id, variant.stock]),
    );
    const created = { stockMovements: 0, stockInItems: 0, stockOutItems: 0 };

    for (const data of STOCK_MOVEMENTS) {
      const rows = applyItems(data, stocks);
      const movement = await StockMovement.create(
        {
          userId: admin.id,
          referenceNumber: data.referenceNumber,
          movementType: data.movementType,
          status: "completed",
          movementDate: new Date(data.movementDate),
        },
        { transaction },
      );

      const itemModel = data.movementType === "in" ? StockInItem : StockOutItem;
      await itemModel.bulkCreate(
        rows.map((row) => ({ ...row, stockMovementId: movement.id })),
        { transaction },
      );

      created.stockMovements += 1;
      created[data.movementType === "in" ? "stockInItems" : "stockOutItems"] +=
        rows.length;
    }

    for (const variant of variants) {
      await variant.update({ stock: stocks.get(variant.id) }, { transaction });
    }

    console.log(`Dicatat atas nama admin: ${admin.username}`);
    console.log("Data baru dibuat:", created);
    console.log(`Stok diperbarui: ${variants.length} varian`);
  });
};

if (require.main === module) {
  sequelize.options.logging = false;
  seedStockMovements()
    .catch((error) => {
      console.error(error.message);
      process.exitCode = 1;
    })
    .finally(() => sequelize.close());
}

module.exports = { seedStockMovements };
