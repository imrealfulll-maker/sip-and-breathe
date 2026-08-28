-- CreateTable
CREATE TABLE `app_user` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `login_id` VARCHAR(191) NOT NULL,
    `password_hash` VARCHAR(191) NOT NULL,
    `nickname` VARCHAR(191) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `app_user_login_id_key`(`login_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `drink` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `user_id` INTEGER NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `category` ENUM('WHISKY', 'WINE', 'BEER', 'SAKE', 'BRANDY', 'COCKTAIL', 'ETC') NOT NULL,
    `style` VARCHAR(191) NULL,
    `brand` VARCHAR(191) NULL,
    `abv` DOUBLE NULL,
    `origin` VARCHAR(191) NULL,
    `vintage` INTEGER NULL,
    `price` INTEGER NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `tasting_note` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `drink_id` INTEGER NOT NULL,
    `tasted_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `place` VARCHAR(191) NULL,
    `companions` VARCHAR(191) NULL,
    `serving_style` VARCHAR(191) NULL,
    `food_pairing` VARCHAR(191) NULL,
    `appearance_color` VARCHAR(191) NULL,
    `appearance_clarity` VARCHAR(191) NULL,
    `aroma_intensity` INTEGER NULL,
    `body` INTEGER NULL,
    `sweetness` INTEGER NULL,
    `acidity` INTEGER NULL,
    `bitterness` INTEGER NULL,
    `finish_length` INTEGER NULL,
    `finish_note` VARCHAR(191) NULL,
    `taste_rating` INTEGER NOT NULL,
    `preference_rating` INTEGER NOT NULL,
    `comment` TEXT NULL,
    `would_repeat` BOOLEAN NULL,
    `photo_url` VARCHAR(191) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `aroma_tag` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(191) NOT NULL,
    `group` VARCHAR(191) NOT NULL,

    UNIQUE INDEX `aroma_tag_name_key`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `note_aroma` (
    `note_id` INTEGER NOT NULL,
    `aroma_tag_id` INTEGER NOT NULL,

    PRIMARY KEY (`note_id`, `aroma_tag_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `wishlist` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `user_id` INTEGER NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `category` ENUM('WHISKY', 'WINE', 'BEER', 'SAKE', 'BRANDY', 'COCKTAIL', 'ETC') NULL,
    `memo` VARCHAR(191) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `drink` ADD CONSTRAINT `drink_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `app_user`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `tasting_note` ADD CONSTRAINT `tasting_note_drink_id_fkey` FOREIGN KEY (`drink_id`) REFERENCES `drink`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `note_aroma` ADD CONSTRAINT `note_aroma_note_id_fkey` FOREIGN KEY (`note_id`) REFERENCES `tasting_note`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `note_aroma` ADD CONSTRAINT `note_aroma_aroma_tag_id_fkey` FOREIGN KEY (`aroma_tag_id`) REFERENCES `aroma_tag`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `wishlist` ADD CONSTRAINT `wishlist_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `app_user`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
