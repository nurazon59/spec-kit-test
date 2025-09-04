# Tasks: ネイル道具管理システム (Enhanced with References)

**Input**: Design documents from `/specs/001-/`
**Prerequisites**: plan.md (required), research.md, data-model.md, contracts/

## 🔍 Cross-Reference Guide

Each task below includes specific references to design documents where implementation details can be found:
- 📄 **DM**: data-model.md (line references)
- 📋 **C**: contracts/*.yaml (endpoint references)
- 🔬 **R**: research.md (technology decisions)
- 🚀 **Q**: quickstart.md (test scenarios)
- 📐 **P**: plan.md (architecture decisions)

---

## Phase 3.1: Setup
**Reference**: 🔬 research.md lines 11-26 (Technology Stack), 📐 plan.md lines 34-43 (Technical Context)

- [ ] T001 プロジェクト構造を作成（src/, tests/, public/）
  - 📐 plan.md lines 95-101: Source code structure
  - Create: `src/lib/`, `src/components/`, `src/stores/`, `src/types/`, `src/utils/`, `src/hooks/`
  
- [ ] T002 Vite + React + TypeScript プロジェクトを初期化
  - 🔬 research.md lines 13-20: React 18 + TypeScript + Vite rationale
  - Commands: `npm create vite@latest . -- --template react-ts`
  
- [ ] T003 [P] ESLint + Prettier設定ファイルを作成（.eslintrc, .prettierrc）
  - 📐 plan.md line 51: "Using framework directly"
  - Standard React + TypeScript ESLint rules
  
- [ ] T004 [P] TailwindCSS + shadcn/uiをインストール・設定
  - 🔬 research.md lines 47-52: shadcn/ui + Tailwind CSS decision
  - Follow: https://ui.shadcn.com/docs/installation/vite
  
- [ ] T005 [P] Vitestテスト環境をセットアップ（vitest.config.ts）
  - 🔬 research.md lines 54-59: Vitest + React Testing Library
  - 📐 plan.md line 38: Testing framework specified
  
- [ ] T006 [P] package.jsonにライブラリCLIスクリプトを追加
  - 📐 plan.md lines 57-59: Three libraries with CLI
  - Scripts: `nail-storage`, `nail-search`, `nail-alerts`

---

## Phase 3.2: Tests First (TDD) ⚠️ MUST COMPLETE BEFORE 3.3
**CRITICAL**: These tests MUST be written and MUST FAIL before ANY implementation

### Contract Tests for Libraries
**Reference**: 📋 contracts/*.yaml for exact endpoint specifications

#### nail-storage Library Tests (T007-T010)
**Reference**: 📋 contracts/nail-storage.yaml

- [ ] T007 [P] nail-storage契約テスト - saveTool
  - 📋 nail-storage.yaml lines 11-25: POST /tools/save
  - 📄 DM lines 31-53: NailTool interface
  - Test: Save new tool, update existing, handle quota exceeded
  
- [ ] T008 [P] nail-storage契約テスト - getTool
  - 📋 nail-storage.yaml lines 27-42: GET /tools/get/{id}
  - Test: Get by ID, handle not found
  
- [ ] T009 [P] nail-storage契約テスト - listTools
  - 📋 nail-storage.yaml lines 44-60: GET /tools/list
  - Test: List all, filter archived, empty list
  
- [ ] T010 [P] nail-storage契約テスト - deleteTool
  - 📋 nail-storage.yaml lines 62-74: DELETE /tools/delete/{id}
  - Test: Delete existing, handle not found

#### nail-search Library Tests (T011-T013)
**Reference**: 📋 contracts/nail-search.yaml

- [ ] T011 [P] nail-search契約テスト - searchTools
  - 📋 nail-search.yaml lines 11-23: POST /search
  - 📄 DM lines 199-215: SearchQuery interface
  - Test: Text search, filters, pagination
  
- [ ] T012 [P] nail-search契約テスト - filterByCategory
  - 📋 nail-search.yaml lines 25-38: GET /filter/by-category
  - 📄 DM lines 58-72: Category interface
  - Test: Filter by single/multiple categories
  
- [ ] T013 [P] nail-search契約テスト - filterByColor
  - 📋 nail-search.yaml lines 54-67: GET /filter/by-color
  - Test: Color matching, partial matches

#### nail-alerts Library Tests (T014-T016)
**Reference**: 📋 contracts/nail-alerts.yaml

- [ ] T014 [P] nail-alerts契約テスト - checkAlerts
  - 📋 nail-alerts.yaml lines 11-21: POST /alerts/check
  - 📄 DM lines 95-111: StockAlert interface
  - Test: Trigger low stock, expiration alerts
  
- [ ] T015 [P] nail-alerts契約テスト - getActiveAlerts
  - 📋 nail-alerts.yaml lines 37-50: GET /alerts/active
  - Test: Filter by type, active only
  
- [ ] T016 [P] nail-alerts契約テスト - acknowledgeAlert
  - 📋 nail-alerts.yaml lines 52-67: POST /alerts/acknowledge/{id}
  - Test: Acknowledge, handle not found

### Integration Tests from User Scenarios
**Reference**: 🚀 quickstart.md for exact user flows

- [ ] T017 [P] 統合テスト - 道具登録フロー
  - 🚀 quickstart.md lines 29-49: Scenario 1
  - Test complete registration flow with all fields
  
- [ ] T018 [P] 統合テスト - 検索フィルタリング
  - 🚀 quickstart.md lines 51-62: Scenario 2
  - Test search by text, category, brand, color
  
- [ ] T019 [P] 統合テスト - 在庫使用記録
  - 🚀 quickstart.md lines 64-79: Scenario 3
  - Test usage recording, stock decrease, history
  
- [ ] T020 [P] 統合テスト - 在庫アラート発火
  - 🚀 quickstart.md lines 81-97: Scenario 4
  - Test alert triggering when stock < minimum
  
- [ ] T021 [P] 統合テスト - 期限切れアラート
  - 🚀 quickstart.md lines 99-109: Scenario 5
  - Test expiration warnings at 7 days

---

## Phase 3.3: Core Implementation (ONLY after tests are failing)

### Data Models
**Reference**: 📄 data-model.md for complete type definitions

- [ ] T022 [P] NailToolモデル定義 in src/types/nail-tool.ts
  - 📄 DM lines 31-53: Complete NailTool interface
  - Include: id, name, brand, categoryId, stock, images[], etc.
  - Validation: zod schema from DM lines 241-256
  
- [ ] T023 [P] Categoryモデル定義 in src/types/category.ts
  - 📄 DM lines 58-72: Category interface
  - Include: DEFAULTS static array
  - Predefined: ポリッシュ、ジェル、ツール、消耗品、その他
  
- [ ] T024 [P] UsageHistoryモデル定義 in src/types/usage-history.ts
  - 📄 DM lines 77-85: UsageHistory interface
  - Auto-cleanup rule: 6 months retention
  
- [ ] T025 [P] StockAlertモデル定義 in src/types/stock-alert.ts
  - 📄 DM lines 90-111: StockAlert interface & AlertType enum
  - Types: LOW_STOCK, EXPIRING_SOON, EXPIRED
  
- [ ] T026 [P] UserSettingsモデル定義 in src/types/user-settings.ts
  - 📄 DM lines 133-149: UserSettings interface
  - Include: ViewType, SortField, SortOrder enums

### Core Libraries Implementation
**Reference**: 📋 contracts/*.yaml for API specifications

#### nail-storage Library (T027-T030)
- [ ] T027 nail-storageライブラリ実装 in src/lib/nail-storage/index.ts
  - 📋 nail-storage.yaml: All endpoints
  - 📄 DM lines 286-304: StorageSchema interface
  - Export: saveTool, getTool, listTools, deleteTool, etc.
  
- [ ] T028 nail-storage LocalStorageラッパー in src/lib/nail-storage/storage.ts
  - 🔬 research.md lines 28-33: LocalStorage with IndexedDB fallback
  - 📄 DM lines 286-304: Storage structure
  - Handle: 5MB limit, QuotaExceededError
  
- [ ] T029 nail-storage マイグレーション in src/lib/nail-storage/migration.ts
  - 📄 DM lines 306-322: Migration strategy
  - Version tracking, schema upgrades
  
- [ ] T030 [P] nail-storage CLIコマンド in src/lib/nail-storage/cli.ts
  - 📐 plan.md line 60: CLI per library requirement
  - Commands: --save, --get, --list, --delete

#### nail-search Library (T031-T034)
- [ ] T031 nail-searchライブラリ実装 in src/lib/nail-search/index.ts
  - 📋 nail-search.yaml: All search endpoints
  - Export: searchTools, filterByCategory, filterByColor
  
- [ ] T032 nail-search 検索アルゴリズム in src/lib/nail-search/search.ts
  - 📄 DM lines 324-340: SearchQuery interface
  - Implement: text search, fuzzy matching, scoring
  
- [ ] T033 nail-search フィルタロジック in src/lib/nail-search/filter.ts
  - 📄 DM lines 286-304: Indexes for performance
  - Use indexes: byCategory, byBrand, byColor
  
- [ ] T034 [P] nail-search CLIコマンド in src/lib/nail-search/cli.ts
  - Commands: --search, --filter-category, --filter-color

#### nail-alerts Library (T035-T038)
- [ ] T035 nail-alertsライブラリ実装 in src/lib/nail-alerts/index.ts
  - 📋 nail-alerts.yaml: All alert endpoints
  - Export: checkAlerts, getActiveAlerts, acknowledgeAlert
  
- [ ] T036 nail-alerts ルールエンジン in src/lib/nail-alerts/rules.ts
  - 📄 DM lines 258-266: Business rules
  - Rules: stock < minimum, expiration - 7 days
  
- [ ] T037 nail-alerts スケジューラー in src/lib/nail-alerts/scheduler.ts
  - 📋 nail-alerts.yaml lines 175-186: Schedule endpoints
  - Default: check every 6 hours
  
- [ ] T038 [P] nail-alerts CLIコマンド in src/lib/nail-alerts/cli.ts
  - Commands: --check, --list-active, --acknowledge

### State Management
**Reference**: 🔬 research.md lines 40-45 (Zustand decision)

- [ ] T039 Zustandストア設定 in src/stores/nail-store.ts
  - 🔬 research.md lines 40-45: Zustand rationale
  - Combine slices: tools, alerts, settings
  - Enable DevTools, persistence
  
- [ ] T040 道具管理スライス in src/stores/slices/tool-slice.ts
  - State: tools[], selectedTool, filters
  - Actions: addTool, updateTool, deleteTool, searchTools
  
- [ ] T041 [P] アラート管理スライス in src/stores/slices/alert-slice.ts
  - State: alerts[], unreadCount
  - Actions: addAlert, acknowledgeAlert, clearAlerts
  
- [ ] T042 [P] 設定管理スライス in src/stores/slices/settings-slice.ts
  - State: UserSettings from DM
  - Actions: updateSettings, resetSettings

### React Components
**Reference**: 🚀 quickstart.md for UI flow, 🔬 research.md lines 47-52 (shadcn/ui)

#### Layout Components (T043-T045)
- [ ] T043 メインレイアウト in src/components/layout/MainLayout.tsx
  - Grid: header, sidebar, main content
  - Responsive: mobile/desktop views
  
- [ ] T044 [P] ヘッダーコンポーネント in src/components/layout/Header.tsx
  - 🚀 quickstart.md lines 81-83: Notification icon with badge
  - Logo, search bar, notification bell, settings gear
  
- [ ] T045 [P] サイドバーナビゲーション in src/components/layout/Sidebar.tsx
  - Menu: 道具リスト、カテゴリー、期限管理、設定

#### Tool Management Components (T046-T048)
- [ ] T046 道具リスト表示 in src/components/tools/ToolList.tsx
  - 🚀 quickstart.md: Grid/List view toggle
  - Virtual scroll for 1000 items (research.md line 97)
  
- [ ] T047 道具カード in src/components/tools/ToolCard.tsx
  - Display: image, name, brand, stock status
  - Actions: edit, delete, use
  
- [ ] T048 道具登録フォーム in src/components/tools/ToolForm.tsx
  - 🚀 quickstart.md lines 31-47: All form fields
  - 📄 DM lines 241-256: Validation rules
  - Image upload with compression

#### Search Components (T049-T051)
- [ ] T049 [P] 検索バー in src/components/search/SearchBar.tsx
  - 🚀 quickstart.md lines 51-52: Search functionality
  - Debounce: 300ms (useDebounce hook)
  
- [ ] T050 [P] カテゴリーフィルター in src/components/search/CategoryFilter.tsx
  - 📄 DM lines 58-72: Category types
  - Multi-select dropdown
  
- [ ] T051 [P] 色フィルター in src/components/search/ColorFilter.tsx
  - Color picker or predefined palette
  - Visual color swatches

#### Other Components (T052-T055)
- [ ] T052 使用記録ダイアログ in src/components/usage/UsageDialog.tsx
  - 🚀 quickstart.md lines 65-71: Usage recording
  - Fields: quantity, purpose, date
  
- [ ] T053 [P] アラート通知 in src/components/alerts/AlertNotification.tsx
  - 🚀 quickstart.md lines 84-86: Alert display
  - Toast notifications, bell badge
  
- [ ] T054 [P] アラートリスト in src/components/alerts/AlertList.tsx
  - List with severity icons
  - Actions: acknowledge, snooze
  
- [ ] T055 [P] 設定画面 in src/components/settings/SettingsPanel.tsx
  - 🚀 quickstart.md lines 23-25: Alert settings
  - 📄 DM lines 133-149: All settings options

### Utility Functions
**Reference**: 🔬 research.md for technical decisions

- [ ] T056 [P] 画像圧縮ユーティリティ in src/utils/image-compression.ts
  - 🔬 research.md lines 35-39: Canvas API, JPEG 0.7
  - 📄 DM lines 116-127: ToolImage constraints
  - Max: 5 images, 10MB each, compress to ~1MB
  
- [ ] T057 [P] LocalStorage容量チェック in src/utils/storage-quota.ts
  - 🔬 research.md lines 69-73: 5MB limit handling
  - navigator.storage.estimate() API
  
- [ ] T058 [P] 日付フォーマッター in src/utils/date-formatter.ts
  - Format: YYYY-MM-DD for display
  - Relative: "7日後", "期限切れ"
  
- [ ] T059 [P] バリデーションヘルパー in src/utils/validation.ts
  - 📄 DM lines 241-256: Zod schemas
  - Reusable validation functions

---

## Phase 3.4: Integration
**Reference**: 🔬 research.md lines 95-99 (Performance optimization)

- [ ] T060 LocalStorage永続化フック in src/hooks/useLocalStorage.ts
  - 🔬 research.md lines 69-80: LocalStorage best practices
  - Auto-save on change, handle quota errors
  
- [ ] T061 画像アップロード処理 in src/hooks/useImageUpload.ts
  - 🔬 research.md lines 35-39: Image handling
  - Compress, convert to base64, validate size
  
- [ ] T062 検索デバウンス処理 in src/hooks/useDebounce.ts
  - Delay: 300ms for search input
  - Cancel on unmount
  
- [ ] T063 仮想スクロール実装 in src/hooks/useVirtualScroll.ts
  - 🔬 research.md line 97: react-window
  - Handle 1000 items smoothly
  
- [ ] T064 エラーハンドリング in src/utils/error-handler.ts
  - User-friendly messages
  - Log to console with context
  
- [ ] T065 ログ収集システム in src/utils/logger.ts
  - 📐 plan.md line 72: Structured logging
  - Levels: debug, info, warn, error

---

## Phase 3.5: Polish
**Reference**: 🚀 quickstart.md lines 111-128 (Test checklist)

- [ ] T066 [P] ユニットテスト - バリデーション
  - Test all zod schemas
  - Edge cases, boundaries
  
- [ ] T067 [P] ユニットテスト - 画像圧縮
  - Test compression ratio
  - File size limits
  
- [ ] T068 [P] ユニットテスト - 検索アルゴリズム
  - Fuzzy matching accuracy
  - Performance with 1000 items
  
- [ ] T069 E2Eテスト - フルワークフロー
  - 🚀 quickstart.md lines 111-128: Complete checklist
  - Playwright for browser automation
  
- [ ] T070 パフォーマンステスト
  - 📐 plan.md line 41: <100ms UI reaction
  - 🔬 research.md lines 108-112: Metrics
  
- [ ] T071 [P] APIドキュメント更新
  - Document all library APIs
  - Usage examples
  
- [ ] T072 [P] ユーザーマニュアル作成
  - Step-by-step guides
  - Troubleshooting section
  
- [ ] T073 PWA対応
  - 🔬 research.md lines 101-105: PWA setup
  - Service Worker, manifest.json
  
- [ ] T074 Lighthouse監査
  - 🔬 research.md lines 108-112: Score > 90
  - Performance, accessibility, SEO
  
- [ ] T075 quickstart.mdのテストチェックリスト実行
  - 🚀 quickstart.md lines 111-128: All items
  - Manual verification

---

## 📊 Implementation Sequence Summary

### Critical Path (Must be sequential):
1. **Setup** (T001-T006) → Enable development
2. **Tests** (T007-T021) → TDD requirement 
3. **Models** (T022-T026) → Type foundation
4. **Libraries** (T027-T038) → Core logic
5. **State** (T039-T042) → Data management
6. **Components** (T043-T055) → UI
7. **Integration** (T060-T065) → Connect everything
8. **Polish** (T066-T075) → Quality assurance

### Parallel Opportunities:
- All [P] marked tasks within same phase
- Contract tests: 10 can run simultaneously
- Model definitions: 5 can run simultaneously  
- Utility functions: 4 can run simultaneously
- Component groups that don't share state

### Time Estimates with References:
- **Setup**: 2-3 hours (standard project init)
- **Tests**: 4-6 hours (15 test files)
- **Models**: 1-2 hours (copy from data-model.md)
- **Libraries**: 8-10 hours (core business logic)
- **Components**: 10-12 hours (13 components)
- **Integration**: 3-4 hours (6 hooks/utils)
- **Polish**: 6-8 hours (testing & optimization)

**Total**: 34-45 hours of development time
**With parallelization**: 3-4 days with 2+ developers

---

## 🎯 Quick Reference for Implementation

When starting any task, check these references:
1. **Types/Interfaces**: data-model.md
2. **API Contracts**: contracts/*.yaml
3. **User Flows**: quickstart.md
4. **Tech Stack**: research.md
5. **Architecture**: plan.md

Each task now has clear pointers to the exact information needed for implementation.