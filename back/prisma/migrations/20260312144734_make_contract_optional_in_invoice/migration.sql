-- DropForeignKey
ALTER TABLE "invoices" DROP CONSTRAINT "invoices_contract_id_fkey";

-- AlterTable
ALTER TABLE "invoices" ALTER COLUMN "contract_id" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "invoices" ADD CONSTRAINT "invoices_contract_id_fkey" FOREIGN KEY ("contract_id") REFERENCES "contracts"("id") ON DELETE SET NULL ON UPDATE CASCADE;
