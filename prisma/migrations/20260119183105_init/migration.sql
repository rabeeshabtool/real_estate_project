-- CreateTable
CREATE TABLE "builders" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "builder_id_formatted" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "reg_number" TEXT,
    "ntn" TEXT,
    "strn" TEXT,
    "year_established" INTEGER,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "project_limit" INTEGER NOT NULL DEFAULT 1,
    "bank_name" TEXT,
    "account_title" TEXT,
    "account_number" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "projects" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "project_id_formatted" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "launch_status" TEXT NOT NULL,
    "possession_status" TEXT NOT NULL,
    "noc_status" TEXT,
    "total_land_area" DECIMAL,
    "description" TEXT,
    "city" TEXT NOT NULL,
    "area" TEXT NOT NULL,
    "address" TEXT,
    "builder_id" TEXT NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "projects_builder_id_fkey" FOREIGN KEY ("builder_id") REFERENCES "builders" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "phases" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "project_id" TEXT NOT NULL,
    CONSTRAINT "phases_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "blocks" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "phase_id" TEXT NOT NULL,
    CONSTRAINT "blocks_phase_id_fkey" FOREIGN KEY ("phase_id") REFERENCES "phases" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "inventory" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "unit_id_formatted" TEXT NOT NULL,
    "unit_type" TEXT NOT NULL,
    "unit_number" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'AVAILABLE',
    "attributes" TEXT,
    "price" DECIMAL NOT NULL,
    "booking_amount" DECIMAL NOT NULL,
    "installment_plan" TEXT,
    "project_id" TEXT NOT NULL,
    "builder_id" TEXT NOT NULL,
    "block_id" TEXT,
    "investor_id" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "inventory_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "inventory_builder_id_fkey" FOREIGN KEY ("builder_id") REFERENCES "builders" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "inventory_block_id_fkey" FOREIGN KEY ("block_id") REFERENCES "blocks" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "inventory_investor_id_fkey" FOREIGN KEY ("investor_id") REFERENCES "investors" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "investors" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "investor_id_formatted" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "cnic" TEXT,
    "investment_amount" DECIMAL,
    "share_percentage" DECIMAL,
    "builder_id" TEXT NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "investors_builder_id_fkey" FOREIGN KEY ("builder_id") REFERENCES "builders" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "land_details" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "location" TEXT NOT NULL,
    "area" DECIMAL NOT NULL,
    "price" DECIMAL NOT NULL,
    "date" DATETIME NOT NULL,
    "project_id" TEXT NOT NULL,
    CONSTRAINT "land_details_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "bookings" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "customer_name" TEXT NOT NULL,
    "customer_cnic" TEXT,
    "customer_phone" TEXT,
    "amount_received" DECIMAL NOT NULL,
    "payment_mode" TEXT NOT NULL,
    "receipt_no" TEXT,
    "hold_expires_at" DATETIME,
    "unit_id" TEXT NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "bookings_unit_id_fkey" FOREIGN KEY ("unit_id") REFERENCES "inventory" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "payments" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "amount" DECIMAL NOT NULL,
    "payment_date" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "payment_mode" TEXT NOT NULL,
    "receipt_no" TEXT,
    "description" TEXT,
    "booking_id" TEXT NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "payments_booking_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "bookings" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "transfer_logs" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "from_customer" TEXT NOT NULL,
    "to_customer" TEXT NOT NULL,
    "from_cnic" TEXT,
    "to_cnic" TEXT,
    "transfer_fee" DECIMAL,
    "date" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "unit_id" TEXT NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "transfer_logs_unit_id_fkey" FOREIGN KEY ("unit_id") REFERENCES "inventory" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "installments" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "due_date" DATETIME NOT NULL,
    "amount" DECIMAL NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "paid_amount" DECIMAL NOT NULL DEFAULT 0,
    "booking_id" TEXT NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "installments_booking_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "bookings" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "email" TEXT NOT NULL,
    "password" TEXT,
    "name" TEXT,
    "role" TEXT NOT NULL DEFAULT 'STAFF',
    "builder_id" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "users_builder_id_fkey" FOREIGN KEY ("builder_id") REFERENCES "builders" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "builders_builder_id_formatted_key" ON "builders"("builder_id_formatted");

-- CreateIndex
CREATE UNIQUE INDEX "projects_project_id_formatted_key" ON "projects"("project_id_formatted");

-- CreateIndex
CREATE UNIQUE INDEX "projects_name_builder_id_key" ON "projects"("name", "builder_id");

-- CreateIndex
CREATE UNIQUE INDEX "inventory_unit_id_formatted_key" ON "inventory"("unit_id_formatted");

-- CreateIndex
CREATE UNIQUE INDEX "investors_investor_id_formatted_key" ON "investors"("investor_id_formatted");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");
