-- inventory_management.locations definition

CREATE TABLE `locations` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `rack_code` varchar(50) DEFAULT NULL,
  `description` text,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


-- inventory_management.motor_types definition

CREATE TABLE `motor_types` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `model` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `engine_code` varchar(50) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


-- inventory_management.products definition

CREATE TABLE `products` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


-- inventory_management.users definition

CREATE TABLE `users` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `username` varchar(50) NOT NULL,
  `email` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('admin','staff') NOT NULL DEFAULT 'staff',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


-- inventory_management.email_verifications definition

CREATE TABLE `email_verifications` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `user_id` int unsigned NOT NULL,
  `new_email` varchar(255) NOT NULL,
  `otp_hash` varchar(64) NOT NULL,
  `expires_at` datetime NOT NULL,
  `attempts` int NOT NULL DEFAULT '0',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_email_verifications_user_id` (`user_id`),
  CONSTRAINT `fk_email_verification_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


-- inventory_management.product_variants definition

CREATE TABLE `product_variants` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `product_id` int unsigned NOT NULL,
  `location_id` int unsigned NOT NULL,
  `brand` varchar(50) NOT NULL,
  `specification` varchar(50) DEFAULT NULL,
  `stock` int unsigned NOT NULL DEFAULT '0',
  `minimum_stock` int unsigned NOT NULL DEFAULT '0',
  `selling_price` decimal(15,2) NOT NULL DEFAULT '0.00',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `fk_product_variants_product_id` (`product_id`),
  KEY `fk_product_variants_location_id` (`location_id`),
  CONSTRAINT `fk_product_variants_location_id` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`),
  CONSTRAINT `fk_product_variants_product_id` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`),
  CONSTRAINT `chk_product_variants_minimum_stock` CHECK ((`minimum_stock` >= 0)),
  CONSTRAINT `chk_product_variants_selling_price` CHECK ((`selling_price` >= 0)),
  CONSTRAINT `chk_product_variants_stock` CHECK ((`stock` >= 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


-- inventory_management.stock_movements definition

CREATE TABLE `stock_movements` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `user_id` int unsigned NOT NULL,
  `reference_number` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `movement_type` enum('in','out') CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `status` enum('pending','completed','cancelled') NOT NULL DEFAULT 'pending',
  `movement_date` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_stock_movements_reference_number` (`reference_number`),
  KEY `fk_stock_movements_user_id` (`user_id`),
  CONSTRAINT `fk_stock_movements_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


-- inventory_management.stock_out_items definition

CREATE TABLE `stock_out_items` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `stock_movement_id` int unsigned NOT NULL,
  `product_variant_id` int unsigned NOT NULL,
  `reason` enum('sale','internal','broken') NOT NULL DEFAULT 'sale',
  `stock_before` int unsigned NOT NULL,
  `quantity` int unsigned NOT NULL DEFAULT '1',
  `stock_after` int unsigned NOT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_stock_out_items_stock_movement_id` (`stock_movement_id`),
  KEY `fk_stock_out_items_product_variant_id` (`product_variant_id`),
  CONSTRAINT `fk_stock_out_items_product_variant_id` FOREIGN KEY (`product_variant_id`) REFERENCES `product_variants` (`id`),
  CONSTRAINT `fk_stock_out_items_stock_movement_id` FOREIGN KEY (`stock_movement_id`) REFERENCES `stock_movements` (`id`),
  CONSTRAINT `chk_stock_out_items_quantity` CHECK ((`quantity` >= 1)),
  CONSTRAINT `chk_stock_out_items_stock_after` CHECK ((`stock_after` = (`stock_before` - `quantity`))),
  CONSTRAINT `chk_stock_out_items_stock_before` CHECK ((`stock_before` >= `quantity`))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


-- inventory_management.product_compatibilities definition

CREATE TABLE `product_compatibilities` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `product_variant_id` int unsigned NOT NULL,
  `motor_type_id` int unsigned NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_product_compatibilities_product_variant_motor_type` (`product_variant_id`,`motor_type_id`),
  KEY `fk_product_compatibilities_motor_type_id` (`motor_type_id`),
  CONSTRAINT `fk_product_compatibilities_motor_type_id` FOREIGN KEY (`motor_type_id`) REFERENCES `motor_types` (`id`),
  CONSTRAINT `fk_product_compatibilities_product_variant_id` FOREIGN KEY (`product_variant_id`) REFERENCES `product_variants` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


-- inventory_management.stock_in_items definition

CREATE TABLE `stock_in_items` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `stock_movement_id` int unsigned NOT NULL,
  `product_variant_id` int unsigned NOT NULL,
  `source` varchar(50) NOT NULL,
  `stock_before` int unsigned NOT NULL,
  `quantity` int unsigned NOT NULL DEFAULT '1',
  `stock_after` int unsigned NOT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_stock_in_items_stock_movement_id` (`stock_movement_id`),
  KEY `fk_stock_in_items_product_variant_id` (`product_variant_id`),
  CONSTRAINT `fk_stock_in_items_product_variant_id` FOREIGN KEY (`product_variant_id`) REFERENCES `product_variants` (`id`),
  CONSTRAINT `fk_stock_in_items_stock_movement_id` FOREIGN KEY (`stock_movement_id`) REFERENCES `stock_movements` (`id`),
  CONSTRAINT `chk_stock_in_items_quantity` CHECK ((`quantity` >= 1)),
  CONSTRAINT `chk_stock_in_items_stock_after` CHECK ((`stock_after` = (`stock_before` + `quantity`)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;