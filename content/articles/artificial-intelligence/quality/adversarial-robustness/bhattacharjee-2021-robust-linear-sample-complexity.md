---
schema_version: 2
id: bhattacharjee-2021-robust-linear-sample-complexity
title: "Sample Complexity of Robust Linear Classification on Separated Data"
summary: "頑健で正確な分類器が存在しても、その獲得に必要なデータ量は通常分類より多いか。 頑健な解の存在だけでは有限データからの学習の容易さを保証しない。"
kind: work
domains: [artificial-intelligence, mathematics, information-security]
tags: [敵対的頑健性, 文献レビュー]
review:
  motivation: |-
    頑健で正確な分類器が存在しても、その獲得に必要なデータ量は通常分類より多いか。
  insight: |-
    クラスが十分分離された分布を対象として、表現可能性の不足とは異なる統計的な難しさを調べる。
  proposed_method: |-
    線形分類器に関して、通常損失と頑健損失の学習率の上界・下界を解析する。
  validation: |-
    対象となる分布族で、任意のアルゴリズムの期待頑健損失にΩ(d/n)の下界があり、最大マージン法の通常損失はO(1/n)。分離幅が摂動半径より十分大きい条件では頑健損失O(1/n)のアルゴリズムも提示する。
  findings: |-
    頑健な解の存在だけでは有限データからの学習の容易さを保証しない。
  limitations: |-
    線形分類・指定の分布族・p>1のLpノルムが対象。dとnの範囲、分離の定量条件、下界の量化は本文精査が必要。
reviewed_works: [bhattacharjee2021sample-complexity]
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 背景と読み方

[@bhattacharjee2021sample-complexity]。頑健で正確な分類器が存在しても、その獲得に必要なデータ量は通常分類より多いか。 クラスが十分分離された分布を対象として、表現可能性の不足とは異なる統計的な難しさを調べる。

## 原理と具体例

nは訓練標本数、dは次元である。Oは上界の次数、Ωは下界の次数を表し、有限nでの実際の損失値を表すわけではない。頑健性を獲得できない理由を最適化だけに帰すと、データから識別する難しさを見落とす。

## 検証結果の解釈と関連知識

[Raghunathan et al. (2020)](raghunathan-2020-robustness-accuracy-tradeoff.md)は有限データに関する別の回帰設定を扱う。定理・証明・アルゴリズムを次回照合する。

## 根拠・検証範囲

[原典・抄録](https://proceedings.mlr.press/v139/bhattacharjee21a.html)。2026-12-12に公式掲載抄録（定理の要約）を確認した初稿。未確認の数値・条件・証明は確定した知識として扱わない。独立再現は未実施。抄録全文・翻訳・原著図表の転載は行わず、独自要約と原典リンクを用いる（転載許諾未確認）。
