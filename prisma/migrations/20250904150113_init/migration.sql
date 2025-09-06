-- CreateTable
CREATE TABLE "categories" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "icon" TEXT,
    "color" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "nail_tools" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "brand" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "description" TEXT,
    "color" TEXT,
    "colorCode" TEXT,
    "purchaseDate" DATETIME,
    "expirationDate" DATETIME,
    "stockQuantity" INTEGER NOT NULL DEFAULT 1,
    "stockUnit" TEXT NOT NULL DEFAULT '個',
    "minimumQuantity" INTEGER NOT NULL DEFAULT 1,
    "isArchived" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "nail_tools_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "categories" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "tool_images" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "toolId" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "thumbnail" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "tool_images_toolId_fkey" FOREIGN KEY ("toolId") REFERENCES "nail_tools" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "tool_tags" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "toolId" TEXT NOT NULL,
    "tag" TEXT NOT NULL,
    CONSTRAINT "tool_tags_toolId_fkey" FOREIGN KEY ("toolId") REFERENCES "nail_tools" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "usage_history" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "toolId" TEXT NOT NULL,
    "usedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "purpose" TEXT,
    CONSTRAINT "usage_history_toolId_fkey" FOREIGN KEY ("toolId") REFERENCES "nail_tools" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "stock_alerts" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "toolId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "severity" TEXT NOT NULL,
    "acknowledged" BOOLEAN NOT NULL DEFAULT false,
    "acknowledgedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "stock_alerts_toolId_fkey" FOREIGN KEY ("toolId") REFERENCES "nail_tools" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "user_settings" (
    "id" TEXT NOT NULL PRIMARY KEY DEFAULT 'default',
    "viewType" TEXT NOT NULL DEFAULT 'grid',
    "sortField" TEXT NOT NULL DEFAULT 'name',
    "sortOrder" TEXT NOT NULL DEFAULT 'asc',
    "lowStockThreshold" INTEGER NOT NULL DEFAULT 3,
    "expirationWarningDays" INTEGER NOT NULL DEFAULT 7,
    "enableNotifications" BOOLEAN NOT NULL DEFAULT true,
    "notificationTime" TEXT NOT NULL DEFAULT '09:00',
    "showArchived" BOOLEAN NOT NULL DEFAULT false,
    "itemsPerPage" INTEGER NOT NULL DEFAULT 20,
    "defaultCategoryId" TEXT,
    "updatedAt" DATETIME NOT NULL
);

-- CreateIndex
CREATE INDEX "nail_tools_categoryId_idx" ON "nail_tools"("categoryId");

-- CreateIndex
CREATE INDEX "nail_tools_brand_idx" ON "nail_tools"("brand");

-- CreateIndex
CREATE INDEX "nail_tools_isArchived_idx" ON "nail_tools"("isArchived");

-- CreateIndex
CREATE INDEX "tool_images_toolId_idx" ON "tool_images"("toolId");

-- CreateIndex
CREATE INDEX "tool_tags_toolId_idx" ON "tool_tags"("toolId");

-- CreateIndex
CREATE INDEX "tool_tags_tag_idx" ON "tool_tags"("tag");

-- CreateIndex
CREATE UNIQUE INDEX "tool_tags_toolId_tag_key" ON "tool_tags"("toolId", "tag");

-- CreateIndex
CREATE INDEX "usage_history_toolId_idx" ON "usage_history"("toolId");

-- CreateIndex
CREATE INDEX "usage_history_usedAt_idx" ON "usage_history"("usedAt");

-- CreateIndex
CREATE INDEX "stock_alerts_toolId_idx" ON "stock_alerts"("toolId");

-- CreateIndex
CREATE INDEX "stock_alerts_type_idx" ON "stock_alerts"("type");

-- CreateIndex
CREATE INDEX "stock_alerts_acknowledged_idx" ON "stock_alerts"("acknowledged");
