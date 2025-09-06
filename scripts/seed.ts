#!/usr/bin/env tsx

import { NailTool, Category, UsageHistory } from '../src/types/models';
import * as storage from '../src/lib/nail-storage';

async function seed() {
  console.log('🌱 シードデータの作成を開始します...');

  // 既存のデータをクリア
  await storage.clearStorageData();
  console.log('✅ 既存データをクリアしました');

  // カテゴリーを作成
  const categories: Category[] = [
    {
      id: 'cat-polish',
      name: 'マニキュア・ポリッシュ',
      icon: '💅',
      color: '#FF69B4',
      sortOrder: 1,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'cat-gel',
      name: 'ジェルネイル',
      icon: '✨',
      color: '#FFB6C1',
      sortOrder: 2,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'cat-tools',
      name: 'ネイルケアツール',
      icon: '🔧',
      color: '#DDA0DD',
      sortOrder: 3,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'cat-art',
      name: 'ネイルアート用品',
      icon: '🎨',
      color: '#E6E6FA',
      sortOrder: 4,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'cat-care',
      name: 'ケア用品',
      icon: '🧴',
      color: '#F0E68C',
      sortOrder: 5,
      createdAt: new Date().toISOString(),
    },
  ];

  for (const category of categories) {
    await storage.saveCategory(category);
    console.log(`✅ カテゴリー追加: ${category.name}`);
  }

  // ネイル道具を作成
  const tools: NailTool[] = [
    // マニキュア・ポリッシュ
    {
      id: 'tool-001',
      name: 'OPI ネイルラッカー NLT02',
      brand: 'OPI',
      categoryId: 'cat-polish',
      description: '速乾性の高品質ネイルラッカー。発色が良く、持続性も抜群。',
      color: 'レッド',
      colorCode: '#DC143C',
      purchaseDate: '2024-10-15',
      expirationDate: '2025-10-15',
      stock: {
        quantity: 3,
        unit: '本',
        minimumQuantity: 1,
      },
      images: [
        {
          id: 'img-001',
          url: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyMDAiIGhlaWdodD0iMjAwIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iI0ZGQjZDMSIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LXNpemU9IjI0IiBmaWxsPSIjZmZmIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iLjNlbSI+T1BJPC90ZXh0Pjwvc3ZnPg==',
          thumbnail: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyMDAiIGhlaWdodD0iMjAwIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iI0ZGQjZDMSIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LXNpemU9IjI0IiBmaWxsPSIjZmZmIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iLjNlbSI+T1BJPC90ZXh0Pjwvc3ZnPg==',
          createdAt: new Date().toISOString(),
        },
      ],
      tags: ['赤', 'ポリッシュ', 'OPI', 'プロ用'],
      isArchived: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      usageHistory: [],
    },
    {
      id: 'tool-002',
      name: 'CHANEL LE VERNIS 505',
      brand: 'CHANEL',
      categoryId: 'cat-polish',
      description: 'シャネルの高級ネイルカラー。上品な仕上がりで特別な日に。',
      color: 'ピンクベージュ',
      colorCode: '#F5DEB3',
      purchaseDate: '2024-09-20',
      expirationDate: '2025-09-20',
      stock: {
        quantity: 1,
        unit: '本',
        minimumQuantity: 1,
      },
      images: [],
      tags: ['ピンク', 'ベージュ', 'CHANEL', '高級'],
      isArchived: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      usageHistory: [],
    },
    // ジェルネイル
    {
      id: 'tool-003',
      name: 'プリジェル カラーEX PG-CE100',
      brand: 'PREGEL',
      categoryId: 'cat-gel',
      description: 'サロン品質のカラージェル。硬化時間が短く、発色も良い。',
      color: 'クリア',
      colorCode: '#FFFFFF',
      purchaseDate: '2024-11-01',
      expirationDate: '2026-11-01',
      stock: {
        quantity: 5,
        unit: '個',
        minimumQuantity: 2,
      },
      images: [],
      tags: ['ジェル', 'クリア', 'ベースコート', 'プロ用'],
      isArchived: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      usageHistory: [],
    },
    {
      id: 'tool-004',
      name: 'ジェルミーワン GM-58',
      brand: 'Gel Me 1',
      categoryId: 'cat-gel',
      description: 'セルフネイルに最適なカラージェル。初心者でも扱いやすい。',
      color: 'ミントグリーン',
      colorCode: '#98FB98',
      purchaseDate: '2024-10-10',
      expirationDate: '2026-10-10',
      stock: {
        quantity: 2,
        unit: '個',
        minimumQuantity: 1,
      },
      images: [],
      tags: ['ジェル', 'グリーン', 'セルフ用'],
      isArchived: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      usageHistory: [],
    },
    // ネイルケアツール
    {
      id: 'tool-005',
      name: 'ニッパー型爪切り',
      brand: 'SUWADA',
      categoryId: 'cat-tools',
      description: '高品質なステンレス製ニッパー。プロ仕様で切れ味抜群。',
      purchaseDate: '2024-06-01',
      stock: {
        quantity: 1,
        unit: '個',
        minimumQuantity: 1,
      },
      images: [],
      tags: ['ツール', 'ニッパー', 'プロ用'],
      isArchived: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      usageHistory: [],
    },
    {
      id: 'tool-006',
      name: 'ガラス製爪やすり',
      brand: 'Czech Glass',
      categoryId: 'cat-tools',
      description: 'チェコ製の高品質ガラスファイル。洗って繰り返し使える。',
      purchaseDate: '2024-07-15',
      stock: {
        quantity: 3,
        unit: '本',
        minimumQuantity: 2,
      },
      images: [],
      tags: ['ツール', 'ファイル', 'エコ'],
      isArchived: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      usageHistory: [],
    },
    {
      id: 'tool-007',
      name: 'LED/UVライト 36W',
      brand: 'SUNUV',
      categoryId: 'cat-tools',
      description: 'ジェルネイル用の硬化ライト。タイマー機能付き。',
      purchaseDate: '2024-05-20',
      stock: {
        quantity: 1,
        unit: '台',
        minimumQuantity: 1,
      },
      images: [],
      tags: ['ツール', 'ライト', 'LED', 'UV'],
      isArchived: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      usageHistory: [],
    },
    // ネイルアート用品
    {
      id: 'tool-008',
      name: 'ネイルアートブラシセット',
      brand: 'Winstonia',
      categoryId: 'cat-art',
      description: '細筆からフラットブラシまで15本セット。繊細なアートに最適。',
      purchaseDate: '2024-08-10',
      stock: {
        quantity: 1,
        unit: 'セット',
        minimumQuantity: 1,
      },
      images: [],
      tags: ['アート', 'ブラシ', 'ツール'],
      isArchived: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      usageHistory: [],
    },
    {
      id: 'tool-009',
      name: 'ラインストーン MIXセット',
      brand: 'Swarovski Elements',
      categoryId: 'cat-art',
      description: 'スワロフスキー社製の高品質ラインストーン。12色アソート。',
      purchaseDate: '2024-09-05',
      stock: {
        quantity: 200,
        unit: '個',
        minimumQuantity: 50,
      },
      images: [],
      tags: ['アート', 'ストーン', 'デコ'],
      isArchived: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      usageHistory: [],
    },
    {
      id: 'tool-010',
      name: 'ネイルシール 花柄セット',
      brand: 'Born Pretty',
      categoryId: 'cat-art',
      description: '水転写式の花柄ネイルシール。初心者でも簡単にアートが楽しめる。',
      purchaseDate: '2024-10-25',
      expirationDate: '2025-10-25',
      stock: {
        quantity: 0,  // 在庫切れ
        unit: 'シート',
        minimumQuantity: 5,
      },
      images: [],
      tags: ['アート', 'シール', '花柄', '簡単'],
      isArchived: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      usageHistory: [],
    },
    // ケア用品
    {
      id: 'tool-011',
      name: 'キューティクルオイル',
      brand: 'OPI',
      categoryId: 'cat-care',
      description: 'アボカドオイル配合の保湿オイル。爪周りの乾燥を防ぐ。',
      purchaseDate: '2024-11-10',
      expirationDate: '2025-05-10',  // 期限が近い
      stock: {
        quantity: 2,
        unit: '本',
        minimumQuantity: 1,
      },
      images: [],
      tags: ['ケア', 'オイル', '保湿'],
      isArchived: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      usageHistory: [],
    },
    {
      id: 'tool-012',
      name: 'リムーバー アセトンフリー',
      brand: 'ZOYA',
      categoryId: 'cat-care',
      description: 'アセトンフリーで爪に優しいリムーバー。保湿成分配合。',
      purchaseDate: '2024-10-01',
      expirationDate: '2025-10-01',
      stock: {
        quantity: 1,
        unit: '本',
        minimumQuantity: 1,
      },
      images: [],
      tags: ['ケア', 'リムーバー', 'アセトンフリー'],
      isArchived: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      usageHistory: [],
    },
  ];

  for (const tool of tools) {
    await storage.saveTool(tool);
    console.log(`✅ 道具追加: ${tool.name}`);
  }

  // 使用履歴を追加（一部の道具に）
  const usageHistories: { toolId: string; history: UsageHistory }[] = [
    {
      toolId: 'tool-001',
      history: {
        id: 'history-001',
        toolId: 'tool-001',
        usedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        quantity: 1,
        purpose: '友人の結婚式用ネイル',
      },
    },
    {
      toolId: 'tool-003',
      history: {
        id: 'history-002',
        toolId: 'tool-003',
        usedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        quantity: 1,
        purpose: 'ベースコートとして使用',
      },
    },
    {
      toolId: 'tool-005',
      history: {
        id: 'history-003',
        toolId: 'tool-005',
        usedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        quantity: 1,
        purpose: '爪のケア',
      },
    },
  ];

  for (const { toolId, history } of usageHistories) {
    await storage.addHistory(history);
    console.log(`✅ 使用履歴追加: ${toolId}`);
  }

  // ストレージ情報を表示
  const storageInfo = await storage.getStorageSize();
  console.log('\n📊 ストレージ使用状況:');
  console.log(`  使用量: ${(storageInfo.used / 1024).toFixed(2)} KB`);
  console.log(`  使用率: ${storageInfo.percentage.toFixed(2)}%`);

  console.log('\n🎉 シードデータの作成が完了しました！');
}

// 実行
seed().catch(error => {
  console.error('❌ エラーが発生しました:', error);
  process.exit(1);
});