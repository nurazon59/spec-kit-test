import { test, expect } from '@playwright/test';

test.describe('ネイル道具管理システム - フルワークフロー', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('道具の登録から使用記録までの一連の流れ', async ({ page }) => {
    // 1. 新規道具の登録
    await test.step('道具を登録する', async () => {
      await page.getByRole('button', { name: /新規登録/i }).click();
      
      await page.getByLabel('名前').fill('OPI ネイルラッカー');
      await page.getByLabel('ブランド').fill('OPI');
      await page.getByLabel('カテゴリー').selectOption('polish');
      await page.getByLabel('色').fill('#FF0000');
      await page.getByLabel('在庫数').fill('5');
      await page.getByLabel('最小在庫数').fill('2');
      
      await page.getByRole('button', { name: '登録' }).click();
      
      // 登録完了の確認
      await expect(page.getByText('OPI ネイルラッカー')).toBeVisible();
    });

    // 2. 道具の検索
    await test.step('登録した道具を検索する', async () => {
      const searchBar = page.getByPlaceholder('道具を検索...');
      await searchBar.fill('OPI');
      
      await page.waitForTimeout(500); // デバウンス待機
      
      await expect(page.getByText('OPI ネイルラッカー')).toBeVisible();
    });

    // 3. カテゴリーフィルター
    await test.step('カテゴリーでフィルタリング', async () => {
      await page.getByRole('checkbox', { name: 'ポリッシュ' }).check();
      await expect(page.getByText('OPI ネイルラッカー')).toBeVisible();
      
      await page.getByRole('checkbox', { name: 'ポリッシュ' }).uncheck();
      await page.getByRole('checkbox', { name: 'ジェル' }).check();
      await expect(page.getByText('OPI ネイルラッカー')).not.toBeVisible();
    });

    // 4. 使用記録
    await test.step('道具の使用を記録する', async () => {
      await page.getByRole('checkbox', { name: 'ジェル' }).uncheck();
      
      const toolCard = page.locator('div').filter({ hasText: 'OPI ネイルラッカー' });
      await toolCard.getByRole('button', { name: '使用' }).click();
      
      await page.getByLabel('使用量').fill('1');
      await page.getByLabel('用途').fill('セルフネイル');
      await page.getByRole('button', { name: '記録' }).click();
      
      // 在庫が減ったことを確認
      await expect(toolCard.getByText('在庫: 4')).toBeVisible();
    });

    // 5. アラートの確認
    await test.step('低在庫アラートを確認する', async () => {
      // 在庫を最小値以下にする
      const toolCard = page.locator('div').filter({ hasText: 'OPI ネイルラッカー' });
      
      for (let i = 0; i < 3; i++) {
        await toolCard.getByRole('button', { name: '使用' }).click();
        await page.getByLabel('使用量').fill('1');
        await page.getByRole('button', { name: '記録' }).click();
      }
      
      // アラート通知の確認
      await expect(page.getByText(/在庫が少なくなっています/)).toBeVisible();
    });
  });

  test('設定画面での各種設定変更', async ({ page }) => {
    await page.getByRole('button', { name: '設定' }).click();
    
    // 表示設定の変更
    await page.getByLabel('表示形式').selectOption('LIST');
    await page.getByLabel('並び順').selectOption('UPDATED');
    
    // アラート設定の変更
    await page.getByLabel('在庫アラートのしきい値').fill('5');
    await page.getByLabel('有効期限アラート').fill('14');
    
    await page.getByRole('button', { name: '保存' }).click();
    
    // 設定が適用されたことを確認
    await page.goto('/');
    await expect(page.locator('.list-view')).toBeVisible();
  });

  test('レスポンシブデザインの確認', async ({ page }) => {
    // デスクトップビュー
    await page.setViewportSize({ width: 1920, height: 1080 });
    await expect(page.locator('.sidebar')).toBeVisible();
    
    // タブレットビュー
    await page.setViewportSize({ width: 768, height: 1024 });
    await expect(page.locator('.sidebar')).toBeVisible();
    
    // モバイルビュー
    await page.setViewportSize({ width: 375, height: 667 });
    await expect(page.locator('.sidebar')).not.toBeVisible();
    
    // モバイルメニューを開く
    await page.getByRole('button', { name: 'メニューを開く' }).click();
    await expect(page.locator('.sidebar')).toBeVisible();
  });
});