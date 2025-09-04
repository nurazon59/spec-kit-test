# Tasks: ネイル道具管理システム

**Input**: Design documents from `/specs/001-/`
**Prerequisites**: plan.md (required), research.md, data-model.md, contracts/

## Execution Flow (main)
```
1. Load plan.md from feature directory
   → If not found: ERROR "No implementation plan found"
   → Extract: tech stack, libraries, structure
2. Load optional design documents:
   → data-model.md: Extract entities → model tasks
   → contracts/: Each file → contract test task
   → research.md: Extract decisions → setup tasks
3. Generate tasks by category:
   → Setup: project init, dependencies, linting
   → Tests: contract tests, integration tests
   → Core: models, services, CLI commands
   → Integration: DB, middleware, logging
   → Polish: unit tests, performance, docs
4. Apply task rules:
   → Different files = mark [P] for parallel
   → Same file = sequential (no [P])
   → Tests before implementation (TDD)
5. Number tasks sequentially (T001, T002...)
6. Generate dependency graph
7. Create parallel execution examples
8. Validate task completeness:
   → All contracts have tests?
   → All entities have models?
   → All endpoints implemented?
9. Return: SUCCESS (tasks ready for execution)
```

## Format: `[ID] [P?] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- Include exact file paths in descriptions

## Path Conventions
- **Single project**: `src/`, `tests/` at repository root
- Paths shown below follow single project structure per plan.md

## Phase 3.1: Setup
- [ ] T001 プロジェクト構造を作成（src/, tests/, public/）
- [ ] T002 Vite + React + TypeScript プロジェクトを初期化
- [ ] T003 [P] ESLint + Prettier設定ファイルを作成（.eslintrc, .prettierrc）
- [ ] T004 [P] TailwindCSS + shadcn/uiをインストール・設定
- [ ] T005 [P] Vitestテスト環境をセットアップ（vitest.config.ts）
- [ ] T006 [P] package.jsonにライブラリCLIスクリプトを追加

## Phase 3.2: Tests First (TDD) ⚠️ MUST COMPLETE BEFORE 3.3
**CRITICAL: These tests MUST be written and MUST FAIL before ANY implementation**

### Contract Tests for Libraries
- [ ] T007 [P] nail-storage契約テスト - saveTool in tests/contract/test_storage_save.ts
- [ ] T008 [P] nail-storage契約テスト - getTool in tests/contract/test_storage_get.ts 
- [ ] T009 [P] nail-storage契約テスト - listTools in tests/contract/test_storage_list.ts
- [ ] T010 [P] nail-storage契約テスト - deleteTool in tests/contract/test_storage_delete.ts
- [ ] T011 [P] nail-search契約テスト - searchTools in tests/contract/test_search_main.ts
- [ ] T012 [P] nail-search契約テスト - filterByCategory in tests/contract/test_search_category.ts
- [ ] T013 [P] nail-search契約テスト - filterByColor in tests/contract/test_search_color.ts
- [ ] T014 [P] nail-alerts契約テスト - checkAlerts in tests/contract/test_alerts_check.ts
- [ ] T015 [P] nail-alerts契約テスト - getActiveAlerts in tests/contract/test_alerts_active.ts
- [ ] T016 [P] nail-alerts契約テスト - acknowledgeAlert in tests/contract/test_alerts_ack.ts

### Integration Tests from User Scenarios
- [ ] T017 [P] 統合テスト - 道具登録フロー in tests/integration/test_tool_registration.ts
- [ ] T018 [P] 統合テスト - 検索フィルタリング in tests/integration/test_search_filter.ts
- [ ] T019 [P] 統合テスト - 在庫使用記録 in tests/integration/test_usage_tracking.ts
- [ ] T020 [P] 統合テスト - 在庫アラート発火 in tests/integration/test_stock_alerts.ts
- [ ] T021 [P] 統合テスト - 期限切れアラート in tests/integration/test_expiration_alerts.ts

## Phase 3.3: Core Implementation (ONLY after tests are failing)

### Data Models
- [ ] T022 [P] NailToolモデル定義 in src/types/nail-tool.ts
- [ ] T023 [P] Categoryモデル定義 in src/types/category.ts
- [ ] T024 [P] UsageHistoryモデル定義 in src/types/usage-history.ts
- [ ] T025 [P] StockAlertモデル定義 in src/types/stock-alert.ts
- [ ] T026 [P] UserSettingsモデル定義 in src/types/user-settings.ts

### Core Libraries Implementation
- [ ] T027 nail-storageライブラリ実装 in src/lib/nail-storage/index.ts
- [ ] T028 nail-storage LocalStorageラッパー in src/lib/nail-storage/storage.ts
- [ ] T029 nail-storage マイグレーション in src/lib/nail-storage/migration.ts
- [ ] T030 [P] nail-storage CLIコマンド in src/lib/nail-storage/cli.ts
- [ ] T031 nail-searchライブラリ実装 in src/lib/nail-search/index.ts
- [ ] T032 nail-search 検索アルゴリズム in src/lib/nail-search/search.ts
- [ ] T033 nail-search フィルタロジック in src/lib/nail-search/filter.ts
- [ ] T034 [P] nail-search CLIコマンド in src/lib/nail-search/cli.ts
- [ ] T035 nail-alertsライブラリ実装 in src/lib/nail-alerts/index.ts
- [ ] T036 nail-alerts ルールエンジン in src/lib/nail-alerts/rules.ts
- [ ] T037 nail-alerts スケジューラー in src/lib/nail-alerts/scheduler.ts
- [ ] T038 [P] nail-alerts CLIコマンド in src/lib/nail-alerts/cli.ts

### State Management
- [ ] T039 Zustandストア設定 in src/stores/nail-store.ts
- [ ] T040 道具管理スライス in src/stores/slices/tool-slice.ts
- [ ] T041 [P] アラート管理スライス in src/stores/slices/alert-slice.ts
- [ ] T042 [P] 設定管理スライス in src/stores/slices/settings-slice.ts

### React Components
- [ ] T043 メインレイアウト in src/components/layout/MainLayout.tsx
- [ ] T044 [P] ヘッダーコンポーネント in src/components/layout/Header.tsx
- [ ] T045 [P] サイドバーナビゲーション in src/components/layout/Sidebar.tsx
- [ ] T046 道具リスト表示 in src/components/tools/ToolList.tsx
- [ ] T047 道具カード in src/components/tools/ToolCard.tsx
- [ ] T048 道具登録フォーム in src/components/tools/ToolForm.tsx
- [ ] T049 [P] 検索バー in src/components/search/SearchBar.tsx
- [ ] T050 [P] カテゴリーフィルター in src/components/search/CategoryFilter.tsx
- [ ] T051 [P] 色フィルター in src/components/search/ColorFilter.tsx
- [ ] T052 使用記録ダイアログ in src/components/usage/UsageDialog.tsx
- [ ] T053 [P] アラート通知 in src/components/alerts/AlertNotification.tsx
- [ ] T054 [P] アラートリスト in src/components/alerts/AlertList.tsx
- [ ] T055 [P] 設定画面 in src/components/settings/SettingsPanel.tsx

### Utility Functions
- [ ] T056 [P] 画像圧縮ユーティリティ in src/utils/image-compression.ts
- [ ] T057 [P] LocalStorage容量チェック in src/utils/storage-quota.ts
- [ ] T058 [P] 日付フォーマッター in src/utils/date-formatter.ts
- [ ] T059 [P] バリデーションヘルパー in src/utils/validation.ts

## Phase 3.4: Integration
- [ ] T060 LocalStorage永続化フック in src/hooks/useLocalStorage.ts
- [ ] T061 画像アップロード処理 in src/hooks/useImageUpload.ts
- [ ] T062 検索デバウンス処理 in src/hooks/useDebounce.ts
- [ ] T063 仮想スクロール実装 in src/hooks/useVirtualScroll.ts
- [ ] T064 エラーハンドリング in src/utils/error-handler.ts
- [ ] T065 ログ収集システム in src/utils/logger.ts

## Phase 3.5: Polish
- [ ] T066 [P] ユニットテスト - バリデーション in tests/unit/test_validation.ts
- [ ] T067 [P] ユニットテスト - 画像圧縮 in tests/unit/test_image_compression.ts
- [ ] T068 [P] ユニットテスト - 検索アルゴリズム in tests/unit/test_search_algorithm.ts
- [ ] T069 E2Eテスト - フルワークフロー in tests/e2e/test_full_workflow.ts
- [ ] T070 パフォーマンステスト（<100ms UI反応）
- [ ] T071 [P] APIドキュメント更新 in docs/api.md
- [ ] T072 [P] ユーザーマニュアル作成 in docs/manual.md
- [ ] T073 PWA対応（Service Worker, マニフェスト）
- [ ] T074 Lighthouse監査（スコア90以上）
- [ ] T075 quickstart.mdのテストチェックリスト実行

## Dependencies
- Setup (T001-T006) blocks all
- Tests (T007-T021) before implementation (T022-T059)
- Models (T022-T026) before libraries (T027-T038)
- Libraries (T027-T038) before state (T039-T042)
- State (T039-T042) before components (T043-T055)
- Core before integration (T060-T065)
- Everything before polish (T066-T075)

## Parallel Example
```bash
# Phase 3.2 - Launch all contract tests together:
Task: "nail-storage契約テスト - saveTool in tests/contract/test_storage_save.ts"
Task: "nail-storage契約テスト - getTool in tests/contract/test_storage_get.ts"
Task: "nail-storage契約テスト - listTools in tests/contract/test_storage_list.ts"
Task: "nail-search契約テスト - searchTools in tests/contract/test_search_main.ts"
Task: "nail-alerts契約テスト - checkAlerts in tests/contract/test_alerts_check.ts"

# Phase 3.3 - Launch all model definitions together:
Task: "NailToolモデル定義 in src/types/nail-tool.ts"
Task: "Categoryモデル定義 in src/types/category.ts"  
Task: "UsageHistoryモデル定義 in src/types/usage-history.ts"
Task: "StockAlertモデル定義 in src/types/stock-alert.ts"
```

## Notes
- [P] tasks = different files, no dependencies
- TDD必須: テストが失敗することを確認してから実装
- 各タスク完了後にgit commit
- 同一ファイルへの同時編集を避ける

## Task Generation Rules
*Applied during main() execution*

1. **From Contracts** (3 files → 10 test tasks):
   - nail-storage.yaml → T007-T010
   - nail-search.yaml → T011-T013
   - nail-alerts.yaml → T014-T016
   
2. **From Data Model** (5 entities → 5 model tasks):
   - NailTool → T022
   - Category → T023
   - UsageHistory → T024
   - StockAlert → T025
   - UserSettings → T026
   
3. **From User Stories** (5 scenarios → 5 integration tests):
   - 道具登録 → T017
   - 検索 → T018
   - 使用記録 → T019
   - 在庫アラート → T020
   - 期限アラート → T021

4. **Ordering**:
   - Setup → Tests → Models → Libraries → State → Components → Integration → Polish
   - 依存関係がブロック並列実行

## Validation Checklist
*GATE: Checked by main() before returning*

- [x] All contracts have corresponding tests (T007-T016)
- [x] All entities have model tasks (T022-T026)
- [x] All tests come before implementation (Phase 3.2 before 3.3)
- [x] Parallel tasks truly independent (different files)
- [x] Each task specifies exact file path
- [x] No task modifies same file as another [P] task

**Total Tasks**: 75
**Parallel Opportunities**: 45 tasks marked [P]
**Estimated Time**: 3-4 days with parallel execution