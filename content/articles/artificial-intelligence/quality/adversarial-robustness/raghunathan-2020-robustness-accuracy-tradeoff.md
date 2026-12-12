---
schema_version: 2
id: raghunathan-2020-robustness-accuracy-tradeoff
title: "Understanding and Mitigating the Tradeoff between Robustness and Accuracy"
summary: "通常誤差と頑健誤差をともにゼロにできる予測器が存在しても、敵対的学習で通常誤差が増えるのはなぜか。 頑健な解の存在と有限標本からの汎化は異なる。ラベルが正しくても拡張で通常精度が悪化する場合がある。"
kind: work
domains: [artificial-intelligence, mathematics, information-security]
tags: [敵対的頑健性, 文献レビュー]
review:
  motivation: |-
    通常誤差と頑健誤差をともにゼロにできる予測器が存在しても、敵対的学習で通常誤差が増えるのはなぜか。
  insight: |-
    表現能力の限界ではなく、有限標本からの推定とデータ拡張の作用に注目する。
  proposed_method: |-
    ノイズのない線形回帰における拡張の効果を解析し、頑健自己学習RSTによる改善を検討する。
  validation: |-
    著者は最適予測器からの正確な観測による拡張でも通常誤差が増え得ること、指定回帰設定でRSTが通常誤差を損なわず頑健誤差を改善することを示す。CIFAR-10の回転とL∞攻撃でも改善を報告する。
  findings: |-
    頑健な解の存在と有限標本からの汎化は異なる。ラベルが正しくても拡張で通常精度が悪化する場合がある。
  limitations: |-
    回帰のノイズ・仮説クラスの条件を深層分類へそのまま適用できない。RSTのデータ条件と実験数値は未照合。
reviewed_works: [raghunathan2020tradeoff]
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 背景と読み方

[@raghunathan2020tradeoff]。通常誤差と頑健誤差をともにゼロにできる予測器が存在しても、敵対的学習で通常誤差が増えるのはなぜか。 表現能力の限界ではなく、有限標本からの推定とデータ拡張の作用に注目する。

## 原理と具体例

同じ有限訓練点で誤差ゼロの関数が複数存在するとき、追加点によって選ばれる解は変わる。正しい追加点を与える操作でも、選択される解の未知点での性能は一律に改善するとは限らない。

## 検証結果の解釈と関連知識

[Bhattacharjee et al. (2021)](bhattacharjee-2021-robust-linear-sample-complexity.md)と併読し、情報量と最適化の効果を区別する。原著定理の設定とRSTの手順を確認する。

## 根拠・検証範囲

[原典・抄録](https://proceedings.mlr.press/v119/raghunathan20a.html)。2026-12-12に公式掲載抄録を確認した初稿。未確認の数値・条件・証明は確定した知識として扱わない。独立再現は未実施。抄録全文・翻訳・原著図表の転載は行わず、独自要約と原典リンクを用いる（転載許諾未確認）。
