---
schema_version: 2
id: won-2025-decision-reliance
title: "Understanding adversarial robustness of deep neural networks via decision reliance"
summary: "敵対的学習で内部の判断がどう変わるか。 頑健性を内部の寄与の分布という観点から記述できる可能性が示された。"
kind: work
domains: [artificial-intelligence, mathematics, information-security]
tags: [敵対的頑健性, 文献レビュー]
review:
  motivation: |-
    敵対的学習で内部の判断がどう変わるか。
  insight: |-
    判断が少数のニューロンに集中する場合と広く分散する場合を区別する。
  proposed_method: |-
    ニューロン単位のdecision relianceを解析し、複数の学習条件と攻撃で比較する。Shapley値による寄与評価が関係する。
  validation: |-
    著者は頑健モデルの寄与分散、Mixup/CutMixで学習したモデルとの関係、依存集中を抑える操作による改善を報告する。具体的な攻撃半径・表の数値は本文未入手のため保留。
  findings: |-
    頑健性を内部の寄与の分布という観点から記述できる可能性が示された。
  limitations: |-
    寄与の分散は入力摂動による寄与変化の相殺や因果的な頑健性とは異なる。Shapley値の定義・対照条件は未照合。
reviewed_works: [won2025decision-reliance]
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 背景と読み方

[@won2025decision-reliance]。敵対的学習で内部の判断がどう変わるか。 判断が少数のニューロンに集中する場合と広く分散する場合を区別する。

## 原理と具体例

説明用に寄与が10個のニューロンに等分される状態と、一つだけに集中する状態を考える。分散していても全成分が同時に変われば出力は不安定になり得る。したがって寄与の集中度と摂動に対する感度を別の量として比較する必要がある。

## 検証結果の解釈と関連知識

[敵対的頑健性](adversarial-robustness.md)と内部表現の関係を扱う。定義式、Shapley近似、§6.6、介入前後の性能を原著本文で確認することが残る。

## 根拠・検証範囲

[原典・抄録](https://doi.org/10.1016/j.imavis.2025.105743)。2026-12-12に著者所属機関の公開抄録・書誌、出版社の検索抜粋を確認した初稿。未確認の数値・条件・証明は確定した知識として扱わない。独立再現は未実施。抄録全文・翻訳・原著図表の転載は行わず、独自要約と原典リンクを用いる（転載許諾未確認）。
