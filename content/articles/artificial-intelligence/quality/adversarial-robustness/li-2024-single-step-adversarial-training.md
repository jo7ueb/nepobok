---
schema_version: 2
id: li-2024-single-step-adversarial-training
title: "Revisiting single-step adversarial training for robustness and generalization"
summary: "単一ステップ敵対的学習が途中で強い攻撃への耐性を急に失う問題を抑えたい。 単一ステップ攻撃に対する見かけの耐性と、より強い攻撃での耐性を分けて評価する必要がある。"
kind: work
domains: [artificial-intelligence, mathematics, information-security]
tags: [敵対的頑健性, 文献レビュー]
review:
  motivation: |-
    単一ステップ敵対的学習が途中で強い攻撃への耐性を急に失う問題を抑えたい。
  insight: |-
    損失の局所線形性が崩れると、単一ステップ攻撃が内側最適化を十分に近似できなくなるという観点をとる。
  proposed_method: |-
    一次近似誤差を抑える正則化を用いるSEATを提案する。
  validation: |-
    著者はCIFAR-10、L∞半径8/255、PGD-50評価で頑健精度51%を報告し、10ステップ学習法と同程度の性能を約3%の計算コストで得たとする（抄録）。
  findings: |-
    単一ステップ攻撃に対する見かけの耐性と、より強い攻撃での耐性を分けて評価する必要がある。
  limitations: |-
    計算コストの定義、モデル・攻撃詳細、再開始、AutoAttackの結果、正則化の理論は未精査。報告値は他の設定に一般化できない。
reviewed_works: [li2024single-step]
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 背景と読み方

[@li2024single-step]。単一ステップ敵対的学習が途中で強い攻撃への耐性を急に失う問題を抑えたい。 損失の局所線形性が崩れると、単一ステップ攻撃が内側最適化を十分に近似できなくなるという観点をとる。

## 原理と具体例

勾配を使った一回の更新が損失最大化のよい近似でなくなると、学習時の攻撃下精度だけは改善しても反復攻撃での精度が悪化し得る。この破滅的過学習と、訓練頑健損失は減るがテスト頑健精度がゆっくり下がる頑健過学習を区別する。

## 検証結果の解釈と関連知識

[Qin et al. (2019)](qin-2019-adversarial-local-linearization.md)と比較する。SEATの損失とコスト・強い攻撃の評価条件を確認する。

## 根拠・検証範囲

[原典・抄録](https://doi.org/10.1016/j.patcog.2024.110356)。2026-12-12に出版社抄録・導入・公開抜粋を確認した初稿。未確認の数値・条件・証明は確定した知識として扱わない。独立再現は未実施。抄録全文・翻訳・原著図表の転載は行わず、独自要約と原典リンクを用いる（転載許諾未確認）。
