CREATE TABLE `Review` (
  `id` VARCHAR(191) NOT NULL,
  `authorId` VARCHAR(191) NOT NULL,
  `firmId` VARCHAR(80) NOT NULL,
  `rating` INTEGER NOT NULL,
  `body` VARCHAR(1200) NOT NULL,
  `approved` BOOLEAN NOT NULL DEFAULT false,
  `created` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  UNIQUE INDEX `Review_authorId_firmId_key`(`authorId`,`firmId`),
  INDEX `Review_approved_created_idx`(`approved`,`created`),
  PRIMARY KEY (`id`),
  CONSTRAINT `Review_authorId_fkey` FOREIGN KEY (`authorId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
