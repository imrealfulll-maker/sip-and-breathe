/*
  Warnings:

  - You are about to drop the `note_aroma` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE `note_aroma` DROP FOREIGN KEY `note_aroma_aroma_tag_id_fkey`;

-- DropForeignKey
ALTER TABLE `note_aroma` DROP FOREIGN KEY `note_aroma_note_id_fkey`;

-- AlterTable
ALTER TABLE `tasting_note` ADD COLUMN `nose_aromas` JSON NULL;

-- DropTable
DROP TABLE `note_aroma`;
