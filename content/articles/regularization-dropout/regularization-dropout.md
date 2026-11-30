---
schema_version: 2
id: regularization-dropout
title: "正則化・Dropout・早期停止"
summary: "明示的な制約と訓練手順による解の選択を区別する。"
kind: concept
domains: [artificial-intelligence, mathematics]
concept:
  definition: |-
    経験損失への罰則や訓練時のランダム化・停止等で学習解を制約する考え方。
  significance: |-
    訓練適合と未知データの性能の関係、解の選択を理解する。
  scope: |-
    データ・容量・最適化手順に依存し、検証セットへの適応も考慮する。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

経験損失に $\lambda R(\theta)$ を加える方法を明示的正則化と呼ぶ。例えば $R=\|\theta\|_2^2/2$ なら勾配に $\lambda\theta$ が加わる。$\lambda$ はデータ適合と重みの大きさの折衷である。適応的最適化ではL2正則化と直接の重み減衰は一致しない [@loshchilov2019adamw]。

Dropoutは学習時の活性 $h_i$ にBernoulli乱数 $m_i\sim\operatorname{Bernoulli}(q)$ を掛け、inverted dropoutでは $\tilde h_i=m_i h_i/q$ とする。$q$ は保持確率で、$\mathbb E[\tilde h_i]=h_i$ である。例えば $h_i=4,q=0.5$ なら0または8となり期待値4である。通常の推論時は乱数マスクを使わない。Srivastavaらは複数課題で過適合を抑える効果を報告した [@srivastava2014dropout]。

早期停止は検証データでの性能を基準に訓練を止める。データ拡張は学習分布を変え、望ましい不変性を誘導する。これらは同一の数学的罰則とは限らない。

## 限界と評価

過適合の度合い、モデル容量、データ規模に応じて適切な正則化は変わる。検証データを繰り返し使って選択すると検証セットへの適応も起こる。テスト集合は独立に保持し、seed・調整予算を揃える。[汎化](../generalization-double-descent/generalization-double-descent.md)、[SGDとAdam](../stochastic-gradient-optimization/stochastic-gradient-optimization.md)を参照。

## 調査範囲

原理・例は独自の解説。参照文献は既存記事の書誌または今回確認した公開書誌・抄録に基づく。実験条件・定理の完全な精読と独立再現は未実施。
