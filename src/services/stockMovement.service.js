const crypto = require('crypto');
const { Op } = require('sequelize');
const {
  sequelize,
  StockMovement,
  StockInItem,
  StockOutItem,
  ProductVariant,
  Product,
  User,
} = require('../models');
const AppError = require('../utils/appError');

const MAX_STOCK = 4294967295;

// movementType "in" disimpan ke stock_in_items, "out" ke stock_out_items.
const itemModelOf = (movementType) => movementType === 'in' ? StockInItem : StockOutItem;

// Contoh: IN-20260131-9F3A1C2B
const generateReferenceNumber = (movementType) => {
  const date = new Date().toISOString().slice(0, 10).replaceAll('-', '');
  const suffix = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `${movementType.toUpperCase()}-${date}-${suffix}`;
};

const ensureReferenceNumberAvailable = async (referenceNumber) => {
  const existing = await StockMovement.findOne({
    where: { referenceNumber },
    attributes: ['id'],
  });
  if (existing) {
    throw new AppError(409, 'Data sudah terdaftar', [
      { field: 'referenceNumber', message: 'Nomor referensi sudah digunakan' },
    ]);
  }
};

const listStockMovements = async ({ page, limit, movementType, status }) => {
  const { count, rows } = await StockMovement.findAndCountAll({
    where: {
      ...(movementType && { movementType }), 
      ...(status && { status })
    },
    attributes: { exclude: ['userId']},
    order: [['id', 'DESC']],
    limit,
    offset: (page - 1) * limit,
  });

  return {
    stockMovements: rows,
    meta: { page, limit, total: count, totalPages: Math.ceil(count / limit) },
  };
};

const findStockMovementOrFail = async (id, options = {}) => {
  const movement = await StockMovement.findByPk(id, options);
  if (!movement) {
    throw new AppError(404, 'Transaksi stok tidak ditemukan');
  }
  return movement;
};

// Mengunci nota agar penambahan item dan konfirmasi yang bersamaan diproses bergantian.
const lockPendingMovement = async (id, transaction) => {
  const movement = await findStockMovementOrFail(id, {
    lock: transaction.LOCK.UPDATE,
    transaction,
  });
  if (movement.status !== 'pending') {
    throw new AppError(
      409,
      `Transaksi tidak dapat diubah karena sudah ${movement.status}`,
    );
  }
  return movement;
};

const getStockMovement = async (id) => {
  const movement = await findStockMovementOrFail(id, {
    include: [{ model: User, as: 'user', attributes: ['id', 'username'] }],
    attributes: {exclude: ['userId']}
  });

  const items = await itemModelOf(movement.movementType).findAll({
    where: { stockMovementId: id },
    attributes: { exclude: ['stockMovementId'] },
    include: [
      {
        model: ProductVariant,
        as: 'productVariant',
        attributes: ['id', 'brand', 'specification'],
        include: [
          { model: Product, as: 'product', attributes: ['id', 'name'] },
        ],
      },
    ],
    order: [['id', 'ASC']],
  });

  return { ...movement.toJSON(), items };
};

// Mengunci baris varian agar transaksi lain yang bersamaan menunggu dan membaca stok terbaru.
// Diurutkan berdasarkan ID agar urutan kunci selalu sama dan tidak saling mengunci (deadlock).
const lockVariants = (items, transaction) =>
  ProductVariant.findAll({
    where: {
      id: {
        [Op.in]: [...new Set(items.map((item) => item.productVariantId))],
      },
    },
    order: [["id", "ASC"]],
    lock: transaction.LOCK.UPDATE,
    transaction,
  });

const stocksOf = (variants) =>
  new Map(variants.map((variant) => [variant.id, variant.stock]));

// Perkiraan stok varian setelah dikurangi atau ditambah item lain yang sudah ada di nota,
// agar total nota tidak melebihi stok. excludeItemId: item yang sedang diubah, jadi tidak ikut dihitung.
const estimateStocks = async (movement, items, transaction, excludeItemId) => {
  const stocks = stocksOf(await lockVariants(items, transaction));

  const existingItems = await itemModelOf(movement.movementType).findAll({
    where: {
      stockMovementId: movement.id,
      productVariantId: [...stocks.keys()],
      ...(excludeItemId && { id: { [Op.ne]: excludeItemId } }),
    },
    transaction,
  });
  for (const { productVariantId, quantity } of existingItems) {
    const change = movement.movementType === "in" ? quantity : -quantity;
    stocks.set(productVariantId, stocks.get(productVariantId) + change);
  }

  return stocks;
};

const itemsField = (index, name) => `items.${index}.${name}`;

// Menghitung stok sebelum dan sesudah tiap item, mulai dari stocks (Map id varian -> stok).
// Varian yang sama boleh muncul lebih dari sekali (misalnya sebagian terjual, sebagian rusak),
// jadi stok berjalan dibawa dari item ke item. stocks ikut diperbarui menjadi stok akhir.
// fieldOf: nama field untuk pesan error, mengikuti bentuk body request.
const applyItems = (movementType, items, stocks, fieldOf = itemsField) => {
  const missing = items.flatMap(({ productVariantId }, index) =>
    stocks.has(productVariantId)
      ? []
      : [
        {
          field: fieldOf(index, "productVariantId"),
          message: "Varian tidak ditemukan",
        },
      ],
  );
  if (missing.length > 0) {
    throw new AppError(400, "Data tidak valid", missing);
  }

  const errors = [];
  const rows = items.map((item, index) => {
    const stockBefore = stocks.get(item.productVariantId);
    const stockAfter =
      movementType === "in"
        ? stockBefore + item.quantity
        : stockBefore - item.quantity;

    if (stockAfter < 0) {
      errors.push({
        field: fieldOf(index, "quantity"),
        message: `Stok tidak mencukupi, tersedia ${Math.max(stockBefore, 0)}`,
      });
    } else if (stockAfter > MAX_STOCK) {
      errors.push({
        field: fieldOf(index, "quantity"),
        message: "Stok melebihi batas maksimal",
      });
    } else {
      stocks.set(item.productVariantId, stockAfter);
    }
    return { stockBefore, stockAfter };
  });
  if (errors.length > 0) {
    throw new AppError(409, "Stok tidak dapat diproses", errors);
  }

  return rows;
};

// Membuat induk nota saja, dengan items kosong. Item diisi setelahnya lewat addStockItems.
const createStockMovement = async (
  userId,
  { movementType, referenceNumber, movementDate },
) => {
  if (referenceNumber) {
    await ensureReferenceNumberAvailable(referenceNumber);
  }

  const movement = await StockMovement.create({
    userId,
    referenceNumber: referenceNumber ?? generateReferenceNumber(movementType),
    movementType,
    status: "pending",
    movementDate,
  });

  return getStockMovement(movement.id);
};

// Menambahkan item ke nota pending: stock_in_items atau stock_out_items sesuai movementType nota.
// Stok varian belum berubah. stockBefore dan stockAfter masih perkiraan sampai nota diselesaikan.
const addStockItems = async (id, items) => {
  await sequelize.transaction(async (transaction) => {
    const movement = await lockPendingMovement(id, transaction);
    const stocks = await estimateStocks(movement, items, transaction);
    const rows = applyItems(movement.movementType, items, stocks);

    await itemModelOf(movement.movementType).bulkCreate(
      items.map((item, index) => ({
        ...item,
        ...rows[index],
        stockMovementId: id,
      })),
      { transaction },
    );
  });

  return getStockMovement(id);
};

// Item hanya ditemukan jika memang milik nota di URL.
const findItemOrFail = async (movement, itemId, transaction) => {
  const item = await itemModelOf(movement.movementType).findOne({
    where: { id: itemId, stockMovementId: movement.id },
    transaction,
  });
  if (!item) {
    throw new AppError(404, "Item tidak ditemukan pada transaksi ini");
  }
  return item;
};

// Mengubah satu item selama nota masih pending. Perkiraan stoknya ikut dihitung ulang.
const updateStockItem = async (id, itemId, changes) => {
  await sequelize.transaction(async (transaction) => {
    const movement = await lockPendingMovement(id, transaction);
    const item = await findItemOrFail(movement, itemId, transaction);

    const updated = {
      productVariantId: changes.productVariantId ?? item.productVariantId,
      quantity: changes.quantity ?? item.quantity,
    };
    const stocks = await estimateStocks(
      movement,
      [updated],
      transaction,
      itemId,
    );
    const [row] = applyItems(
      movement.movementType,
      [updated],
      stocks,
      (_, name) => name,
    );

    await item.update({ ...changes, ...row }, { transaction });
  });

  return getStockMovement(id);
};

// Menghapus satu item selama nota masih pending. Stok varian belum berubah, jadi tidak perlu dikembalikan.
const deleteStockItem = async (id, itemId) => {
  await sequelize.transaction(async (transaction) => {
    const movement = await lockPendingMovement(id, transaction);
    const item = await findItemOrFail(movement, itemId, transaction);
    await item.destroy({ transaction });
  });
};

// Menerapkan transaksi ke stok varian, memakai stok saat ini dan bukan stok saat transaksi dibuat.
const applyMovementToStock = async (movement, transaction) => {
  const items = await itemModelOf(movement.movementType).findAll({
    where: { stockMovementId: movement.id },
    order: [["id", "ASC"]],
    transaction,
  });
  if (items.length === 0) {
    throw new AppError(
      409,
      "Transaksi tidak dapat diselesaikan karena belum memiliki item",
    );
  }

  const variants = await lockVariants(items, transaction);
  const stocks = stocksOf(variants);
  const rows = applyItems(movement.movementType, items, stocks);

  for (const [index, item] of items.entries()) {
    await item.update(rows[index], { transaction });
  }
  for (const variant of variants) {
    await variant.update({ stock: stocks.get(variant.id) }, { transaction });
  }
};

// Konfirmasi transaksi pending menjadi completed atau cancelled. Hanya bisa dilakukan sekali.
// Status, item, dan stok disimpan dalam satu transaksi: jika stok tidak cukup, status tetap pending.
const updateStockMovementStatus = async (id, status) => {
  await sequelize.transaction(async (transaction) => {
    const movement = await lockPendingMovement(id, transaction);

    if (status === "completed") {
      await applyMovementToStock(movement, transaction);
    }
    await movement.update({ status }, { transaction });
  });

  return getStockMovement(id);
};

module.exports = {
  findStockMovementOrFail,
  listStockMovements,
  getStockMovement,
  createStockMovement,
  addStockItems,
  updateStockItem,
  deleteStockItem,
  updateStockMovementStatus,
};
