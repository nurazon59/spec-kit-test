#!/bin/bash

# Lighthouse監査スクリプト

# カラー定義
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo "🔍 Lighthouse監査を開始します..."

# lighthouseがインストールされているか確認
if ! command -v lighthouse &> /dev/null; then
    echo -e "${YELLOW}⚠️  Lighthouseがインストールされていません${NC}"
    echo "インストール: npm install -g lighthouse"
    exit 1
fi

# 開発サーバーが起動しているか確認
if ! curl -s http://localhost:5173 > /dev/null; then
    echo -e "${YELLOW}⚠️  開発サーバーが起動していません${NC}"
    echo "pnpm run devを実行してください"
    exit 1
fi

# Lighthouse監査を実行
echo "📊 監査を実行中..."
lighthouse http://localhost:5173 \
  --output=json,html \
  --output-path=./lighthouse-report \
  --chrome-flags="--headless" \
  --only-categories=performance,accessibility,best-practices,seo,pwa

# 結果をパース
if [ -f "./lighthouse-report.json" ]; then
    echo ""
    echo "📈 監査結果:"
    echo "============="
    
    # スコアを表示
    PERF_SCORE=$(jq '.categories.performance.score * 100' lighthouse-report.json)
    A11Y_SCORE=$(jq '.categories.accessibility.score * 100' lighthouse-report.json)
    BEST_SCORE=$(jq '.categories["best-practices"].score * 100' lighthouse-report.json)
    SEO_SCORE=$(jq '.categories.seo.score * 100' lighthouse-report.json)
    PWA_SCORE=$(jq '.categories.pwa.score * 100' lighthouse-report.json)
    
    # スコアに応じて色を付ける
    print_score() {
        local score=$1
        local name=$2
        
        if (( $(echo "$score >= 90" | bc -l) )); then
            echo -e "${GREEN}✅ $name: ${score}点${NC}"
        elif (( $(echo "$score >= 50" | bc -l) )); then
            echo -e "${YELLOW}⚠️  $name: ${score}点${NC}"
        else
            echo -e "${RED}❌ $name: ${score}点${NC}"
        fi
    }
    
    print_score "$PERF_SCORE" "パフォーマンス"
    print_score "$A11Y_SCORE" "アクセシビリティ"
    print_score "$BEST_SCORE" "ベストプラクティス"
    print_score "$SEO_SCORE" "SEO"
    print_score "$PWA_SCORE" "PWA"
    
    echo ""
    echo "📄 詳細レポート: lighthouse-report.html"
    
    # 目標スコア（90点）を達成しているか確認
    if (( $(echo "$PERF_SCORE >= 90" | bc -l) )); then
        echo -e "${GREEN}🎉 パフォーマンス目標を達成しました！${NC}"
    else
        echo -e "${YELLOW}📊 パフォーマンス改善が必要です${NC}"
        
        # 改善提案を表示
        echo ""
        echo "💡 改善提案:"
        jq -r '.audits | to_entries[] | select(.value.score < 0.9) | "- \(.value.title): \(.value.displayValue // "")"' lighthouse-report.json | head -5
    fi
else
    echo -e "${RED}❌ 監査レポートの生成に失敗しました${NC}"
    exit 1
fi