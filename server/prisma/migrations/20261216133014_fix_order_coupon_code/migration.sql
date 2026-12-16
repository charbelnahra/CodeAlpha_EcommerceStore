/*
  Warnings:

  - You are about to drop the column `coupon_code` on the `coupons` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "coupons" DROP COLUMN "coupon_code";

-- AlterTable
ALTER TABLE "orders" ADD COLUMN     "coupon_code" TEXT;
