# Research Document: ネイル道具管理システム

**Date**: 2025-09-04  
**Feature**: Personal nail tool inventory management system

## Technology Stack Decisions

### Frontend Framework
**Decision**: React 18 + TypeScript + Vite  
**Rationale**: 
- React: 最も普及したUIライブラリ、豊富なエコシステム
- TypeScript: 型安全性による品質向上
- Vite: 高速な開発環境、最新のビルドツール
**Alternatives considered**: 
- Vue.js: 学習曲線は緩やかだが、エコシステムが小さい
- Vanilla JS: シンプルだが、状態管理が複雑になる

### Storage Solution
**Decision**: LocalStorage API with IndexedDB fallback  
**Rationale**:
- LocalStorage: シンプルで十分な容量（5-10MB）
- IndexedDB: 画像データ用の大容量ストレージ
- 完全オフライン対応可能
**Alternatives considered**:
- Firebase: オーバースペック、オンライン依存
- SQLite WASM: まだ実験的、ブラウザサポート限定

### Image Handling
**Decision**: Canvas API for compression + Base64 encoding  
**Rationale**:
- ブラウザネイティブAPIで完結
- 圧縮により容量を節約（JPEG quality 0.7）
- LocalStorageに直接保存可能
**Alternatives considered**:
- File API only: 圧縮なしで容量圧迫
- External CDN: オフライン非対応

### State Management
**Decision**: Zustand  
**Rationale**:
- 軽量（8KB）でシンプル
- TypeScript完全対応
- DevTools統合
**Alternatives considered**:
- Redux: 複雑すぎる、ボイラープレート多い
- Context API: パフォーマンス問題の可能性

### UI Component Library
**Decision**: shadcn/ui + Tailwind CSS  
**Rationale**:
- コンポーネントのコピー&ペースト方式で依存軽減
- カスタマイズ性が高い
- モダンなデザインシステム
**Alternatives considered**:
- Material-UI: 重い、カスタマイズが難しい
- Ant Design: 中国語ドキュメント中心

### Testing Strategy
**Decision**: Vitest + React Testing Library + Playwright  
**Rationale**:
- Vitest: Viteネイティブ、高速
- RTL: React公式推奨
- Playwright: E2Eテスト用
**Alternatives considered**:
- Jest: Viteとの統合が複雑
- Cypress: Playwrightより遅い

## Best Practices Research

### LocalStorage Best Practices
1. **容量管理**:
   - 定期的な容量チェック（5MB制限）
   - 古いデータの自動クリーンアップ
   - 画像は圧縮して保存

2. **データ構造**:
   ```typescript
   interface StorageSchema {
     version: string;
     tools: NailTool[];
     categories: Category[];
     settings: UserSettings;
   }
   ```

3. **エラーハンドリング**:
   - QuotaExceededError対策
   - JSON parse/stringifyエラー処理
   - マイグレーション戦略

### React Performance Optimization
1. **仮想スクロール**: 1000件対応のためreact-window使用
2. **画像遅延読み込み**: IntersectionObserver使用
3. **メモ化**: useMemo/useCallbackの適切な使用

### Progressive Web App (PWA)
**Decision**: PWA化して完全オフライン対応
1. Service Worker実装
2. マニフェストファイル
3. インストール可能なアプリ化

## Architecture Patterns

### Library Structure
```
nail-storage/
├── index.ts         # Public API
├── storage.ts       # LocalStorage wrapper
├── migration.ts     # Data migration logic
└── cli.ts          # CLI interface

nail-search/
├── index.ts        # Public API
├── filter.ts       # Filter logic
├── search.ts       # Search algorithm
└── cli.ts         # CLI interface

nail-alerts/
├── index.ts        # Public API  
├── rules.ts        # Alert rules engine
├── scheduler.ts    # Check scheduling
└── cli.ts         # CLI interface
```

### Data Flow
```
User Input → React Component → Zustand Store → Library → LocalStorage
                    ↑                             ↓
                    └─────────────────────────────┘
```

## Security Considerations

### XSS Prevention
- React自動エスケープ活用
- dangerouslySetInnerHTMLは使用禁止
- Content Security Policy設定

### Data Validation
- Zodによる入力検証
- 画像アップロードのMIMEタイプチェック
- サイズ制限の厳格な適用

## Performance Targets

### Metrics
- First Contentful Paint: < 1.5s
- Time to Interactive: < 3s
- Lighthouse Score: > 90

### Optimization Strategy
1. Code splitting by route
2. Tree shaking
3. 画像の遅延読み込み
4. Service Worker cache

## Development Workflow

### Branch Strategy
- main: 本番環境
- develop: 開発環境
- feature/*: 機能開発

### CI/CD Pipeline
1. GitHub Actions for testing
2. Vercel for deployment
3. Automated Lighthouse checks

## Unresolved Questions
すべての技術的な不明点は解決されました。

## Next Steps
1. Phase 1: データモデル設計
2. ライブラリ契約定義
3. テストケース作成
4. クイックスタートガイド作成