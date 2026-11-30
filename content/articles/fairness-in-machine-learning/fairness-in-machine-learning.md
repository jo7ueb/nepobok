---
schema_version: 2
id: fairness-in-machine-learning
title: "機械学習の公平性と評価指標"
summary: "群間の予測率・誤り率・校正の違いと価値判断を整理する。"
kind: concept
domains: [artificial-intelligence, mathematics, research-methodology]
concept:
  definition: |-
    群間の予測率、真陽性率・偽陽性率、校正等に基づく公平性の異なる定義。
  significance: |-
    品質属性と価値判断を分離し、目的に応じた指標を選ぶために重要。
  scope: |-
    ラベルの偏り、群サイズ、交差属性、介入効果を考慮し、指標一致を実質的公平性と同一視しない。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

二値ラベル $Y$、予測 $\hat Y$、群属性 $A$ について、Demographic Parityは $\Pr(\hat Y=1\mid A=a)$ の群間一致を要求する。Equal Opportunityは真陽性率 $\Pr(\hat Y=1\mid Y=1,A=a)$ の一致を要求し、Equalized Oddsは真陽性率・偽陽性率の双方の一致を求める [@hardt2016opportunity]。

例えば二群で真の陽性率が0.8と0.2、真陽性率がともに0.9、偽陽性率がともに0.1なら、予測陽性率はそれぞれ0.74と0.26になる。Equalized Oddsを満たしてもDemographic Parityとは一致しない。各指標が対象とする害・目的を明確にする必要がある。

## 限界

ラベル自体に過去の不公平や測定差が含まれる場合、指標を満たしても実質的に公平とは限らない。小集団の統計的不確実性、交差属性、個別の影響、介入の効果を評価する。公平性の定義の選択は数学だけで決まらない。[校正](../probability-calibration/probability-calibration.md)、[因果推論](../causal-inference/causal-inference.md)、[品質保証](../ml-quality-assurance/ml-quality-assurance.md)を参照。

## 調査範囲

数式・例は独自解説。参照文献は既存書誌または今回確認した公開書誌・抄録に基づく。実験条件・定理の完全な精読と独立再現は未実施。
