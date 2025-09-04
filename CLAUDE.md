# spec-kit-test Development Guidelines

Auto-generated from all feature plans. Last updated: 2025-09-04

## Active Technologies
- TypeScript 5.x + Node.js 20.x (001-)
- React 18 + Vite (001-)
- Vitest + React Testing Library (001-)
- Zustand (state management)
- shadcn/ui + Tailwind CSS
- LocalStorage + IndexedDB

## Project Structure
```
src/
├── components/     # React components
├── lib/           # Core libraries
│   ├── nail-storage/
│   ├── nail-search/
│   └── nail-alerts/
├── hooks/         # Custom React hooks
├── stores/        # Zustand stores
├── types/         # TypeScript types
└── utils/         # Utility functions

tests/
├── contract/      # API contract tests
├── integration/   # Integration tests
└── unit/         # Unit tests
```

## Commands
```bash
# Development
npm run dev        # Start dev server (http://localhost:5173)
npm run build      # Build for production
npm run preview    # Preview production build

# Testing
npm test           # Run all tests
npm run test:unit  # Unit tests only
npm run test:e2e   # E2E tests with Playwright

# Libraries CLI
npm run nail-storage -- --help
npm run nail-search -- --help
npm run nail-alerts -- --help
```

## Code Style
TypeScript: Strict mode enabled
React: Functional components with hooks
CSS: Tailwind utility classes
Testing: TDD with red-green-refactor

## Recent Changes
- 001-: ネイル道具管理システム - LocalStorage永続化、検索機能、在庫アラート

<!-- MANUAL ADDITIONS START -->
<!-- MANUAL ADDITIONS END -->