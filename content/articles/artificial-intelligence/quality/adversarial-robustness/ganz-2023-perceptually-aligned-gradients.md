---
schema_version: 2
id: ganz-2023-perceptually-aligned-gradients
title: "Do Perceptually Aligned Gradients Imply Robustness?"
summary: "頑健モデルで観測される知覚整合的な入力勾配は単なる副産物か。 整合性と頑健性の関係を、学習条件を操作する形で評価した。"
kind: work
domains: [artificial-intelligence, mathematics, information-security]
tags: [敵対的頑健性, 文献レビュー]
review:
  motivation: |-
    頑健モデルで観測される知覚整合的な入力勾配は単なる副産物か。
  insight: |-
    整合性を直接学習目的に入れ、頑健性への影響を逆方向から検討する。
  proposed_method: |-
    知覚整合的勾配を促進する目的関数を設計し、複数データ・モデルで攻撃耐性を評価する。
  validation: |-
    著者は整合促進で攻撃耐性が高まり、既存の敵対的学習にも併用できると報告する。具体的評価条件は未照合。
  findings: |-
    整合性と頑健性の関係を、学習条件を操作する形で評価した。
  limitations: |-
    実験上の双方向の関係は数学的な必要十分条件ではない。人間の知覚を定量化する基準とノルム攻撃の範囲が重要。
reviewed_works: [ganz2023perceptual-gradients]
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 背景と読み方

[@ganz2023perceptual-gradients]。頑健モデルで観測される知覚整合的な入力勾配は単なる副産物か。 整合性を直接学習目的に入れ、頑健性への影響を逆方向から検討する。

## 原理と具体例

勾配の可視化が人間にとって理解しやすく見える場合でも、分類境界が近ければ攻撃は可能である。逆に境界を遠ざける手法で可視化が改善することもある。この研究で比較したいのは可視化の印象だけでなく、学習時の介入と独立の攻撃評価である。

## 検証結果の解釈と関連知識

[敵対的頑健性](adversarial-robustness.md)を参照。整合の具体的な損失と対照実験・数値を本文で確認する。

## 根拠・検証範囲

[原典・抄録](https://proceedings.mlr.press/v202/ganz23a.html)。2026-12-12に公式掲載抄録を確認した初稿。未確認の数値・条件・証明は確定した知識として扱わない。独立再現は未実施。抄録全文・翻訳・原著図表の転載は行わず、独自要約と原典リンクを用いる（転載許諾未確認）。
