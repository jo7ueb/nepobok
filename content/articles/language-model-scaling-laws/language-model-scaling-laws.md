---
schema_version: 2
id: language-model-scaling-laws
title: "言語モデルのScaling Lawと計算最適性"
summary: "モデル規模・データ量・計算予算の経験則と外挿の限界を整理する。"
kind: concept
domains: [artificial-intelligence, mathematics]
concept:
  definition: |-
    モデル規模、データ量、計算予算と損失の経験的関係。
  significance: |-
    固定予算の計算配分を検討し、学習資源と性能の関係を理解する。
  scope: |-
    測定範囲・データ・訓練手順に依存し、外挿・全タスク能力・安全性・推論費用を保証しない。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

モデル規模 $N$、訓練トークン数 $D$、計算量 $C$ を区別する。密なTransformerの事前学習では構造等を固定した近似として $C\approx kND$ と置けることがある。$k$ は演算数の数え方や学習手順を含む係数である。

経験的な損失モデル $L(N,D)=E+AN^{-\alpha}+BD^{-\beta}$ に対し $ND=C/k$ を代入すると、$N$ を増やすとモデル容量の項は減るが、固定予算で $D$ が減るためデータの項は増える。$\alpha,\beta>0$ で内部最適点を仮定すると、微分条件は

$$
\alpha A N^{-\alpha}=\beta B D^{-\beta}
$$

となる。両項の指数が同じなら $N,D$ をほぼ同じ比率で拡大する方向が得られる。例えば予算を4倍にして両者を2倍にすれば $ND$ は4倍である。

## 系譜と限界

Kaplanらは損失と規模の経験則を報告した [@kaplan2020scaling]。Hoffmannらは固定計算予算でのモデル・データ配分を再検討した [@hoffmann2022compute]。測定範囲・データ・訓練手順によって推定指数は変わり得る。学習時の計算最適性と長期間の推論費用を含む最適性は一致しない。損失の低下を全タスクの能力改善や安全性と同一視しない。[自己回帰LM](../autoregressive-language-model/autoregressive-language-model.md)、[計算効率](../efficient-neural-computing/efficient-neural-computing.md)を参照。

## 調査範囲

数式と例は独自解説。文献は既存書誌または今回確認した公開書誌・抄録を利用する。本文全体の精査と独立再現は未実施。
