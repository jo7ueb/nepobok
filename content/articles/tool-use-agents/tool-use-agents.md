---
schema_version: 2
id: tool-use-agents
title: "Tool Use・ReActとエージェントの設計"
summary: "モデルの推論と外部操作を分離し、状態・検証・停止条件を設計する。"
kind: method
domains: [artificial-intelligence, software-engineering, information-security]
method:
  problem: |-
    モデルが外部環境から情報取得や操作を行えるようにする。
  principle: |-
    履歴を条件に行動を選択し、観測を受けて次の判断へ反映する。
  applicability: |-
    ツールの権限、検証、停止、予算、人的承認、ログを設計する。
  limitations: |-
    外部文書の命令や自己申告を信頼せず、実際の操作を監査する必要がある。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

エージェントを方策 $\pi(a\mid h)$ と外部環境 $P(o\mid h,a)$ の相互作用として扱う。$h$ は履歴、$a$ は行動、$o$ は観測である。ReActは言語モデルの推論記述と外部環境への行動を組み合わせる枠組みである [@yao2023react]。

実装ではモデルが生成した引数を構造化データとして解析し、ツール側で型・範囲・権限を検証する。読み取りと変更の権限を分け、観測結果を再度モデルに与える。例えば資料検索なら「問いの分解→検索→出典の検査→不足なら再検索→回答」の状態遷移にする。ループ上限や明示的な終了状態を設ける。

各ステップ成功率が独立に0.95なら10ステップすべて成功する確率は約0.599となる。独立性は例示の仮定にすぎないが、長い作業では誤りの検知と回復が重要であることを示す。

## 評価と限界

タスク完了率と、実際に実行された操作の妥当性を別に監査する。外部文書に含まれる命令は信頼された指示ではない。操作の冪等性、取り消し、予算・権限、人的承認、ログの保存を設計する。モデルによる自己申告だけで成功と判定しない。[RAG](../retrieval-augmented-generation/retrieval-augmented-generation.md)、[品質保証](../ml-quality-assurance/ml-quality-assurance.md)を参照。

## 調査範囲

数式と例は独自解説。文献は既存書誌または今回確認した公開書誌・抄録を利用する。本文全体の精査と独立再現は未実施。
