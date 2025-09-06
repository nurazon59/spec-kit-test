#!/usr/bin/env tsx

import * as storage from './index';
import { NailTool } from '../../types/models';

const args = process.argv.slice(2);
const command = args[0];

async function main() {
  switch (command) {
    case 'list':
      await listTools();
      break;
    case 'add':
      await addTool();
      break;
    case 'get':
      await getTool();
      break;
    case 'delete':
      await deleteTool();
      break;
    case 'info':
      await storageInfo();
      break;
    case 'cleanup':
      await cleanup();
      break;
    case 'clear':
      await clearAll();
      break;
    default:
      printHelp();
  }
}

function printHelp() {
  console.log(`
nail-storage CLI - LocalStorageストレージ管理

使い方:
  nail-storage list              すべてのツールを表示
  nail-storage add               テストツールを追加
  nail-storage get <id>          IDでツールを取得
  nail-storage delete <id>       ツールを削除
  nail-storage info              ストレージ使用状況を表示
  nail-storage cleanup           古いデータをクリーンアップ
  nail-storage clear             すべてのデータをクリア
  nail-storage --help            このヘルプを表示
  `);
}

async function listTools() {
  const tools = await storage.listTools(true);
  console.log(`\n📦 保存されているツール: ${tools.length}件\n`);
  
  for (const tool of tools) {
    console.log(`ID: ${tool.id}`);
    console.log(`  名前: ${tool.name}`);
    console.log(`  ブランド: ${tool.brand}`);
    console.log(`  在庫: ${tool.stock.quantity}${tool.stock.unit}`);
    console.log(`  アーカイブ: ${tool.isArchived ? '✅' : '❌'}`);
    console.log('');
  }
}

async function addTool() {
  const tool: NailTool = {
    id: `tool-${Date.now()}`,
    name: 'テストツール',
    brand: 'テストブランド',
    categoryId: 'cat-test',
    stock: {
      quantity: 10,
      unit: '個',
      minimumQuantity: 3
    },
    images: [],
    tags: ['テスト'],
    isArchived: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    usageHistory: []
  };
  
  const saved = await storage.saveTool(tool);
  console.log(`\n✅ ツールを追加しました:`);
  console.log(JSON.stringify(saved, null, 2));
}

async function getTool() {
  const id = args[1];
  if (!id) {
    console.error('❌ ツールIDを指定してください');
    return;
  }
  
  const tool = await storage.getTool(id);
  if (tool) {
    console.log(`\n✅ ツールが見つかりました:`);
    console.log(JSON.stringify(tool, null, 2));
  } else {
    console.log(`❌ ツールが見つかりません: ${id}`);
  }
}

async function deleteTool() {
  const id = args[1];
  if (!id) {
    console.error('❌ ツールIDを指定してください');
    return;
  }
  
  const deleted = await storage.deleteTool(id);
  if (deleted) {
    console.log(`✅ ツールを削除しました: ${id}`);
  } else {
    console.log(`❌ ツールが見つかりません: ${id}`);
  }
}

async function storageInfo() {
  const info = await storage.getStorageInfo();
  const usedMB = (info.used / 1024 / 1024).toFixed(2);
  const limitMB = (info.limit / 1024 / 1024).toFixed(0);
  
  console.log(`\n📊 ストレージ使用状況:`);
  console.log(`  使用量: ${usedMB} MB / ${limitMB} MB`);
  console.log(`  使用率: ${info.percentage.toFixed(1)}%`);
  
  const progressBar = '█'.repeat(Math.floor(info.percentage / 2)) + '░'.repeat(50 - Math.floor(info.percentage / 2));
  console.log(`  [${progressBar}]`);
}

async function cleanup() {
  const result = await storage.cleanupStorage();
  console.log(`\n🧹 クリーンアップ完了:`);
  console.log(`  削除した履歴: ${result.historyDeleted}件`);
  console.log(`  削除したアラート: ${result.alertsDeleted}件`);
  console.log(`  解放した容量: ${result.bytesFreed} バイト`);
}

async function clearAll() {
  console.log('⚠️  すべてのデータを削除しますか？ (y/n)');
  
  process.stdin.once('data', async (data) => {
    const answer = data.toString().trim().toLowerCase();
    if (answer === 'y' || answer === 'yes') {
      await storage.clearStorage(true);
      console.log('✅ すべてのデータを削除しました');
    } else {
      console.log('❌ キャンセルしました');
    }
    process.exit(0);
  });
}

if (command === '--help' || command === '-h' || !command) {
  printHelp();
} else {
  main().catch(console.error);
}