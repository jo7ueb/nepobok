---
schema_version: 2
id: ortiz-jimenez-2020-hold-me-tight
title: "Hold me tight! Influence of discriminative features on deep network boundaries"
summary: "訓練データ中の識別信号が分類境界の形状をどのように決めるか。 分類境界の形状はモデル構造だけではなく学習データの識別情報に影響される。"
kind: work
domains: [artificial-intelligence, mathematics, information-security]
tags: [敵対的頑健性, 文献レビュー]
review:
  motivation: |-
    訓練データ中の識別信号が分類境界の形状をどのように決めるか。
  insight: |-
    入力の方向ごとに分類境界までの距離を測り、学習データへの小さな介入によって変化を検証する。
  proposed_method: |-
    訓練標本の位置を特定方向に変更し、その集合で学習したCNNの分類境界を比較する。
  validation: |-
    著者は非識別的な方向の不変性、特定方向への小さなデータ変更が直交方向の不変性を生むことを報告する。
  findings: |-
    分類境界の形状はモデル構造だけではなく学習データの識別情報に影響される。
  limitations: |-
    人工的な訓練集合の操作から元のデータでの脆弱性の原因を一意に決めることはできない。方向の定義や距離測定の手順は未照合。
reviewed_works: [ortizjimenez2020hold-me-tight]
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 背景と読み方

[@ortizjimenez2020hold-me-tight]。訓練データ中の識別信号が分類境界の形状をどのように決めるか。 入力の方向ごとに分類境界までの距離を測り、学習データへの小さな介入によって変化を検証する。

## 原理と具体例

平面内でラベルを横方向だけから判別できる場合、縦方向を無視する分類器も存在する。しかし横方向の手掛かりが弱く別の方向が予測に使えるなら、学習によって境界の向きが変わり得る。これは原理の説明例である。

## 検証結果の解釈と関連知識

[Lanfredi et al. (2023)](lanfredi-2023-preferential-gradient.md)の勾配方向比較と関連するが、本研究はデータへの介入を扱う。原著の境界測定と実験図を精査する。

## 根拠・検証範囲

[原典・抄録](https://arxiv.org/abs/2002.06349v4)。2026-12-12にarXiv v4抄録を確認した初稿。未確認の数値・条件・証明は確定した知識として扱わない。独立再現は未実施。抄録全文・翻訳・原著図表の転載は行わず、独自要約と原典リンクを用いる（転載許諾未確認）。
