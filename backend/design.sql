-- create database for application
CREATE DATABASE IF NOT EXISTS ` my_project` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE `my_project`;

-- users table
CREATE TABLE IF NOT EXISTS `users` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `full-name` VARCHAR(100) NOT NULL,
  `email` VARCHAR(255) NOT NULL UNIQUE,
  `phone`VARCHAR(10)
  `password` VARCHAR(255) NOT NULL,
  `role` ENUM('customer','supplier','admin') NOT NULL DEFAULT 'customer',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- todos table
CREATE TABLE IF NOT EXISTS `materials` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `name` VARCHAR(255) NOT NULL,
 
  `description` TEXT,
   `price` DECIMAL(10,2) NOT NULL
  `image_url` VARCHAR(500),
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
 
 --inventory table
 CREATE TABLE IF NOT EXISTS `inventory` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `material_id` INT NOT NULL,
    `quantity`  INT NOT NULL DEFAULT 0,
  `reoder_level`  INT DEFAULT 10
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (`material_id`)
  REFERENCES `materials`(`id`)
  ON DELETE CASCADE
  
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--order table
 CREATE TABLE IF NOT EXISTS `orders` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `customer_id` INT NOT NULL,
    `total_amount`  DECIMAL (12,2) DEFAULT 0.00,
  `status`  ENUM(
	'pending',
	'confirmed',
	'processing',
	'shipped',
	'derivered',
	'cancelled',
  ) DEFAULT 'pending',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`customer_id`)
  REFERENCES `user`(`id`)
  ON DELETE CASCADE
  
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;          

--  order item  table
 CREATE TABLE IF NOT EXISTS `order_items` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `order_id` INT NOT NULL
  `material_id` INT NOT NULL,
    `quantity`  INT NOT NULL ,
  `unit_price`  DECIMAL (10,2) NOT NULL
  `subtotal`DECIMAL(10,2) NOT NULL

  FOREIGN KEY (`order_id`)
  REFERENCES `order`(`id`)
  ON DELETE CASCADE,

  FOREIGN KEY (`material_id`)
  REFERENCES `materials`(`id`)
  ON DELETE CASCADE
  
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- notification
 CREATE TABLE IF NOT EXISTS `notification` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `user_id` INT NOT NULL
  `order_id` INT  NULL,
    `title`  VARCHAR(255) NOT NULL,
  `message`  TEXT NOT NULL

  `type` ENUM(
	'order',
	'derivery',
	'inventory',
	'system'
  ) NOT NULL

  `status` ENUM(
	'read',
	'unread'
  ) DEFAULT 'unread',

  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `read_at` TIMESTAMP NULL

  FOREIGN KEY (`user_id`)
  REFERENCES `user`(`id`)
  ON DELETE CASCADE,

  FOREIGN KEY (`order_id`)
  REFERENCES `order`(`id`)
  ON DELETE SET NULL
  
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- reports  table
CREATE TABLE IF NOT EXISTS `reports` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `generated _by` INT NOT NULL,
    `report_type`  VARCHAR(100) NOT NULL
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  FOREIGN KEY (`generated_by`)
  REFERENCES `user`(`id`)
  ON DELETE CASCADE
  
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;



 
 
 