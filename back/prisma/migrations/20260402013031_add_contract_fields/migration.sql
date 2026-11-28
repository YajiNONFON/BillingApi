-- AlterTable
ALTER TABLE "contracts" ADD COLUMN     "balance_amount" DECIMAL(65,30),
ADD COLUMN     "currency" TEXT NOT NULL DEFAULT 'FCFA',
ADD COLUMN     "deliverables" TEXT[],
ADD COLUMN     "delivery_delay" TEXT,
ADD COLUMN     "deposit_amount" DECIMAL(65,30),
ADD COLUMN     "description" TEXT,
ADD COLUMN     "issued_at" TEXT,
ADD COLUMN     "maintenance_duration" TEXT,
ADD COLUMN     "maintenance_terms" TEXT,
ADD COLUMN     "portfolio_right" BOOLEAN NOT NULL DEFAULT true;
