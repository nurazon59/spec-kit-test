import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';

const app = express();
const prisma = new PrismaClient();
const PORT = 3001;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// カテゴリー
app.get('/api/categories', async (req, res) => {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { sortOrder: 'asc' }
    });
    res.json(categories);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

app.post('/api/categories', async (req, res) => {
  try {
    const category = await prisma.category.create({ data: req.body });
    res.json(category);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create category' });
  }
});

// ツール
app.get('/api/tools', async (req, res) => {
  try {
    const includeArchived = req.query.includeArchived === 'true';
    const tools = await prisma.nailTool.findMany({
      where: includeArchived ? {} : { isArchived: false },
      include: {
        category: true,
        images: true,
        tags: true,
        usageHistory: {
          orderBy: { usedAt: 'desc' },
          take: 10
        }
      }
    });
    
    // TypeScript型に合わせてデータを変換
    const transformedTools = tools.map(tool => ({
      ...tool,
      purchaseDate: tool.purchaseDate?.toISOString(),
      expirationDate: tool.expirationDate?.toISOString(),
      createdAt: tool.createdAt.toISOString(),
      updatedAt: tool.updatedAt.toISOString(),
      stock: {
        quantity: tool.stockQuantity,
        unit: tool.stockUnit,
        minimumQuantity: tool.minimumQuantity
      },
      tags: tool.tags.map(t => t.tag),
      usageHistory: tool.usageHistory.map(h => ({
        ...h,
        date: h.usedAt.toISOString()
      }))
    }));
    
    res.json(transformedTools);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch tools' });
  }
});

app.get('/api/tools/:id', async (req, res) => {
  try {
    const tool = await prisma.nailTool.findUnique({
      where: { id: req.params.id },
      include: {
        category: true,
        images: true,
        tags: true,
        usageHistory: {
          orderBy: { usedAt: 'desc' }
        }
      }
    });
    
    if (!tool) {
      return res.status(404).json({ error: 'Tool not found' });
    }
    
    const transformedTool = {
      ...tool,
      purchaseDate: tool.purchaseDate?.toISOString(),
      expirationDate: tool.expirationDate?.toISOString(),
      createdAt: tool.createdAt.toISOString(),
      updatedAt: tool.updatedAt.toISOString(),
      stock: {
        quantity: tool.stockQuantity,
        unit: tool.stockUnit,
        minimumQuantity: tool.minimumQuantity
      },
      tags: tool.tags.map(t => t.tag),
      usageHistory: tool.usageHistory.map(h => ({
        ...h,
        date: h.usedAt.toISOString()
      }))
    };
    
    res.json({ tool: transformedTool });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch tool' });
  }
});

app.post('/api/tools', async (req, res) => {
  try {
    const { stock, tags, images, usageHistory, ...toolData } = req.body;
    
    const tool = await prisma.nailTool.create({
      data: {
        ...toolData,
        stockQuantity: stock?.quantity || 1,
        stockUnit: stock?.unit || '個',
        minimumQuantity: stock?.minimumQuantity || 1,
        purchaseDate: toolData.purchaseDate ? new Date(toolData.purchaseDate) : null,
        expirationDate: toolData.expirationDate ? new Date(toolData.expirationDate) : null,
        images: {
          create: images || []
        },
        tags: {
          create: (tags || []).map((tag: string) => ({ tag }))
        }
      },
      include: {
        category: true,
        images: true,
        tags: true
      }
    });
    
    const transformedTool = {
      ...tool,
      purchaseDate: tool.purchaseDate?.toISOString(),
      expirationDate: tool.expirationDate?.toISOString(),
      createdAt: tool.createdAt.toISOString(),
      updatedAt: tool.updatedAt.toISOString(),
      stock: {
        quantity: tool.stockQuantity,
        unit: tool.stockUnit,
        minimumQuantity: tool.minimumQuantity
      },
      tags: tool.tags.map(t => t.tag),
      usageHistory: []
    };
    
    res.json(transformedTool);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to create tool' });
  }
});

app.put('/api/tools/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { stock, tags, images, ...updates } = req.body;
    
    // 既存のタグを削除
    if (tags) {
      await prisma.toolTag.deleteMany({ where: { toolId: id } });
    }
    
    const tool = await prisma.nailTool.update({
      where: { id },
      data: {
        ...updates,
        stockQuantity: stock?.quantity,
        stockUnit: stock?.unit,
        minimumQuantity: stock?.minimumQuantity,
        purchaseDate: updates.purchaseDate ? new Date(updates.purchaseDate) : undefined,
        expirationDate: updates.expirationDate ? new Date(updates.expirationDate) : undefined,
        tags: tags ? {
          create: tags.map((tag: string) => ({ tag }))
        } : undefined
      },
      include: {
        category: true,
        images: true,
        tags: true,
        usageHistory: {
          orderBy: { usedAt: 'desc' },
          take: 10
        }
      }
    });
    
    const transformedTool = {
      ...tool,
      purchaseDate: tool.purchaseDate?.toISOString(),
      expirationDate: tool.expirationDate?.toISOString(),
      createdAt: tool.createdAt.toISOString(),
      updatedAt: tool.updatedAt.toISOString(),
      stock: {
        quantity: tool.stockQuantity,
        unit: tool.stockUnit,
        minimumQuantity: tool.minimumQuantity
      },
      tags: tool.tags.map(t => t.tag),
      usageHistory: tool.usageHistory.map(h => ({
        ...h,
        date: h.usedAt.toISOString()
      }))
    };
    
    res.json(transformedTool);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to update tool' });
  }
});

app.delete('/api/tools/:id', async (req, res) => {
  try {
    await prisma.nailTool.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete tool' });
  }
});

// 使用履歴
app.post('/api/tools/:id/usage', async (req, res) => {
  try {
    const { quantity, purpose } = req.body;
    const history = await prisma.usageHistory.create({
      data: {
        toolId: req.params.id,
        quantity,
        purpose
      }
    });
    
    // 在庫を減らす
    await prisma.nailTool.update({
      where: { id: req.params.id },
      data: {
        stockQuantity: { decrement: quantity }
      }
    });
    
    res.json({
      ...history,
      date: history.usedAt.toISOString()
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to record usage' });
  }
});

// アラート
app.get('/api/alerts', async (req, res) => {
  try {
    const alerts = await prisma.stockAlert.findMany({
      where: { acknowledged: false },
      include: { tool: true },
      orderBy: { createdAt: 'desc' }
    });
    
    const transformedAlerts = alerts.map(alert => ({
      ...alert,
      createdAt: alert.createdAt.toISOString(),
      acknowledgedAt: alert.acknowledgedAt?.toISOString()
    }));
    
    res.json(transformedAlerts);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch alerts' });
  }
});

app.put('/api/alerts/:id/acknowledge', async (req, res) => {
  try {
    const alert = await prisma.stockAlert.update({
      where: { id: req.params.id },
      data: {
        acknowledged: true,
        acknowledgedAt: new Date()
      }
    });
    res.json({
      ...alert,
      createdAt: alert.createdAt.toISOString(),
      acknowledgedAt: alert.acknowledgedAt?.toISOString()
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to acknowledge alert' });
  }
});

// 設定
app.get('/api/settings', async (req, res) => {
  try {
    let settings = await prisma.userSettings.findUnique({
      where: { id: 'default' }
    });
    
    if (!settings) {
      settings = await prisma.userSettings.create({
        data: { id: 'default' }
      });
    }
    
    const transformedSettings = {
      viewType: settings.viewType,
      sortField: settings.sortField,
      sortOrder: settings.sortOrder,
      alertSettings: {
        lowStockThreshold: settings.lowStockThreshold,
        expirationWarningDays: settings.expirationWarningDays,
        enableNotifications: settings.enableNotifications,
        notificationTime: settings.notificationTime
      },
      displaySettings: {
        showArchived: settings.showArchived,
        itemsPerPage: settings.itemsPerPage,
        defaultCategory: settings.defaultCategoryId
      }
    };
    
    res.json(transformedSettings);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch settings' });
  }
});

app.put('/api/settings', async (req, res) => {
  try {
    const { alertSettings, displaySettings, ...settings } = req.body;
    
    const updated = await prisma.userSettings.upsert({
      where: { id: 'default' },
      create: {
        id: 'default',
        ...settings,
        ...alertSettings,
        ...displaySettings,
        defaultCategoryId: displaySettings?.defaultCategory
      },
      update: {
        ...settings,
        ...alertSettings,
        ...displaySettings,
        defaultCategoryId: displaySettings?.defaultCategory
      }
    });
    
    const transformedSettings = {
      viewType: updated.viewType,
      sortField: updated.sortField,
      sortOrder: updated.sortOrder,
      alertSettings: {
        lowStockThreshold: updated.lowStockThreshold,
        expirationWarningDays: updated.expirationWarningDays,
        enableNotifications: updated.enableNotifications,
        notificationTime: updated.notificationTime
      },
      displaySettings: {
        showArchived: updated.showArchived,
        itemsPerPage: updated.itemsPerPage,
        defaultCategory: updated.defaultCategoryId
      }
    };
    
    res.json(transformedSettings);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to update settings' });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 API Server running at http://localhost:${PORT}`);
});