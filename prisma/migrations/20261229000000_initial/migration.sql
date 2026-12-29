CREATE TABLE `User` (
  `id` VARCHAR(191) NOT NULL,
  `email` VARCHAR(254) NOT NULL,
  `password` VARCHAR(191) NOT NULL,
  `role` ENUM('USER','ADMIN') NOT NULL DEFAULT 'USER',
  `created` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  UNIQUE INDEX `User_email_key`(`email`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `Session` (
  `token` CHAR(64) NOT NULL,
  `userId` VARCHAR(191) NOT NULL,
  `expires` DATETIME(3) NOT NULL,
  INDEX `Session_expires_idx`(`expires`),
  INDEX `Session_userId_idx`(`userId`),
  PRIMARY KEY (`token`),
  CONSTRAINT `Session_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `SavedItem` (
  `id` VARCHAR(191) NOT NULL,
  `userId` VARCHAR(191) NOT NULL,
  `kind` VARCHAR(20) NOT NULL,
  `label` VARCHAR(160) NOT NULL,
  `data` JSON NOT NULL,
  `created` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  INDEX `SavedItem_userId_kind_created_idx`(`userId`,`kind`,`created`),
  PRIMARY KEY (`id`),
  CONSTRAINT `SavedItem_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `LoginAttempt` (
  `key` CHAR(64) NOT NULL,
  `count` INTEGER NOT NULL DEFAULT 1,
  `expires` DATETIME(3) NOT NULL,
  INDEX `LoginAttempt_expires_idx`(`expires`),
  PRIMARY KEY (`key`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
