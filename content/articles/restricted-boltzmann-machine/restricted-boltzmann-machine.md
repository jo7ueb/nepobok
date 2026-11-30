---
schema_version: 2
id: restricted-boltzmann-machine
title: "RBMとContrastive Divergence"
summary: "二部グラフのエネルギーに基づく分布学習と近似学習を解説する。"
kind: method
domains: [artificial-intelligence, mathematics]
method:
  problem: |-
    可視・隠れ変数の確率分布と表現を学習する。
  principle: |-
    層内結合のない二部グラフのエネルギーを用い、Gibbs samplingやContrastive Divergenceで学習する。
  applicability: |-
    条件付き確率を成分ごとに計算できる構造、層別事前学習等。
  limitations: |-
    短いサンプリング連鎖は平衡分布・真の尤度勾配を保証しない。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

二値の可視状態 $v$ と隠れ状態 $h$ について、エネルギー $E=-a^\top v-b^\top h-v^\top Wh$、同時確率 $p(v,h)=e^{-E}/Z$ を定義する。$a,b$ はバイアス、$W$ は結合、$Z$ は全状態の指数重みの和。同層内に結合がないので条件付き確率は各成分で分解され、

$$
p(h_j=1\mid v)=\sigma(b_j+\sum_i v_i W_{ij})
$$

となる。$v_i=1,W_{ij}=2,b_j=0$ の単一結合なら約0.881である。

尤度の重み勾配は

$$
\frac{\partial\log p(v)}{\partial W_{ij}}
=\mathbb E_{p(h\mid v)}[v_i h_j]-\mathbb E_{p(v',h')}[v_i' h_j']
$$

である。第一項はデータ条件下の相関、第二項はモデル分布の相関。後者は状態数が多いと計算困難になる。

## Contrastive Divergence

実データを初期状態として可視・隠れ変数のGibbs samplingを短い回数だけ繰り返し、モデル側の期待値を近似するCD-$k$ がある [@hinton2002contrastive]。短い連鎖の分布は一般に平衡分布ではなく、真の尤度勾配と一致する保証はない。学習率、連鎖の混合、モデル容量を評価する。

## 系譜と限界

RBMは2006年のDBNの層別事前学習に利用された [@hinton2006deepbelief]。確率分布を定義することと有用な標本を効率的に得ることは別である。[深層学習の再興](../deep-learning-revival/deep-learning-revival.md)、[生成密度モデル](../generative-model-density/generative-model-density.md)を参照。

## 調査範囲

原理・例は独自の解説。参照文献は既存記事の書誌または今回確認した公開書誌・抄録に基づく。実験条件・定理の完全な精読と独立再現は未実施。
