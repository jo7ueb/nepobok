---
schema_version: 2
id: pang-2022-robustness-accuracy-score
title: "Robustness and Accuracy Could Be Reconcilable by (Proper) Definition"
summary: "頑健性と通常精度の競合は定義そのものに由来するか。 従来の頑健誤差の定義が課す不変性が過剰である場合、問題設定を再考する必要がある。"
kind: work
domains: [artificial-intelligence, mathematics, information-security]
tags: [敵対的頑健性, 文献レビュー]
review:
  motivation: |-
    頑健性と通常精度の競合は定義そのものに由来するか。
  insight: |-
    局所的に予測を一定にする要求と、局所的な真のラベル分布の変化に追随する要求を区別する。
  proposed_method: |-
    局所同変性に基づく頑健誤差SCOREを定義し、距離指標による最適化を提案する。
  validation: |-
    著者はRobustBench上のAutoAttackによる高い性能を報告する。定義式・数値・比較条件は未照合。
  findings: |-
    従来の頑健誤差の定義が課す不変性が過剰である場合、問題設定を再考する必要がある。
  limitations: |-
    定義上の両立と、有限データ・モデル・最適化で両立を達成することは別の問題。意味的な同変性は真の条件付き分布を知る必要がある。
reviewed_works: [pang2022score]
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 背景と読み方

[@pang2022score]。頑健性と通常精度の競合は定義そのものに由来するか。 局所的に予測を一定にする要求と、局所的な真のラベル分布の変化に追随する要求を区別する。

## 原理と具体例

例えば分類境界の近くでクラス確率が連続的に0.9から0.4へ変化するなら、予測を一律0.9に維持することと真の確率を追うことは異なる。この概念例はSCOREの正確な式ではない。

## 検証結果の解釈と関連知識

[Tramèr et al. (2020)](tramer2020-invariance-sensitivity.md)と関連する。SCOREの定義と従来の頑健誤差との関係、真の事後確率の扱いを原著で確認する。

## 根拠・検証範囲

[原典・抄録](https://proceedings.mlr.press/v162/pang22a.html)。2026-12-12に公式掲載抄録を確認した初稿。未確認の数値・条件・証明は確定した知識として扱わない。独立再現は未実施。抄録全文・翻訳・原著図表の転載は行わず、独自要約と原典リンクを用いる（転載許諾未確認）。
