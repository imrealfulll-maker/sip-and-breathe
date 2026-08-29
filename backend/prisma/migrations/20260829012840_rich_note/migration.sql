/*
  Warnings:

  - You are about to drop the column `acidity` on the `tasting_note` table. All the data in the column will be lost.
  - You are about to drop the column `appearance_clarity` on the `tasting_note` table. All the data in the column will be lost.
  - You are about to drop the column `appearance_color` on the `tasting_note` table. All the data in the column will be lost.
  - You are about to drop the column `aroma_intensity` on the `tasting_note` table. All the data in the column will be lost.
  - You are about to drop the column `bitterness` on the `tasting_note` table. All the data in the column will be lost.
  - You are about to drop the column `body` on the `tasting_note` table. All the data in the column will be lost.
  - You are about to drop the column `sweetness` on the `tasting_note` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE `tasting_note` DROP COLUMN `acidity`,
    DROP COLUMN `appearance_clarity`,
    DROP COLUMN `appearance_color`,
    DROP COLUMN `aroma_intensity`,
    DROP COLUMN `bitterness`,
    DROP COLUMN `body`,
    DROP COLUMN `sweetness`,
    ADD COLUMN `characters` JSON NULL,
    ADD COLUMN `color` DOUBLE NULL,
    ADD COLUMN `glassware` VARCHAR(191) NULL,
    ADD COLUMN `nose` JSON NULL,
    ADD COLUMN `nose_comment` TEXT NULL,
    ADD COLUMN `palate` JSON NULL,
    ADD COLUMN `palate_comment` TEXT NULL,
    ADD COLUMN `retronasal` JSON NULL;
