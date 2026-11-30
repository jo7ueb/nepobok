---
schema_version: 2
id: stochastic-gradient-optimization
title: "SGD・Momentum・Adam・AdamW"
summary: "ミニバッチ勾配の推定と適応的な更新則を区別する。"
kind: method
domains: [artificial-intelligence, mathematics]
method:
  problem: |-
    全データ勾配の計算費用を抑えて目的を最適化する。
  principle: |-
    ミニバッチの勾配を推定し、SGD・Momentum・Adam等の更新則でパラメータを更新する。
  applicability: |-
    抽出条件、学習率、バッチ、スケジュール、重み減衰を設定する。
  limitations: |-
    収束には条件があり、低い訓練損失は汎化や頑健性を意味しない。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

経験損失 $L(\theta)=n^{-1}\sum_i \ell_i(\theta)$ に対し、ミニバッチ $B_t$ から $g_t=|B_t|^{-1}\sum_{i\in B_t}\nabla\ell_i(\theta_t)$ を求める。均等なランダム抽出なら条件付き期待値は全データの勾配となる。SGDは $\theta_{t+1}=\theta_t-\eta g_t$ である。

Momentumの一形式は $m_t=\beta m_{t-1}+g_t$、$\theta_{t+1}=\theta_t-\eta m_t$。同方向に続く勾配を蓄積し、振動する方向を相対的に抑える。Adamは一次・二次モーメントを使う [@kingma2015adam]。

$$
m_t=\beta_1m_{t-1}+(1-\beta_1)g_t,\quad
v_t=\beta_2v_{t-1}+(1-\beta_2)g_t^2
$$
$$
\theta_{t+1}=\theta_t-\eta\frac{m_t/(1-\beta_1^t)}{\sqrt{v_t/(1-\beta_2^t)}+\epsilon}
$$

平方・除算は成分ごと。初期値0を仮定した補正である。例えば第一ステップの勾配が $(2,0.2)$ なら $\epsilon$ を無視した更新の大きさは両成分ほぼ $\eta$ となる。

AdamWは損失勾配の適応的更新とパラメータ減衰を分離する [@loshchilov2019adamw]。$\theta\leftarrow(1-\eta\lambda)\theta-\eta u_t$ とすれば、減衰は適応的な前処理 $u_t$ によって成分ごとに変化しない。

## 限界と評価

学習率、スケジュール、バッチサイズ、重み減衰、計算予算が比較を左右する。Adamの収束には追加条件や改良が必要な場合がある [@reddi2018convergence]。学習損失の低さは汎化・頑健性を意味しない。[最適化と暗黙的バイアス](../neural-network-optimization-implicit-bias/neural-network-optimization-implicit-bias.md)、[正則化](../regularization-dropout/regularization-dropout.md)を参照。

## 調査範囲

原理・例は独自の解説。参照文献は既存記事の書誌または今回確認した公開書誌・抄録に基づく。実験条件・定理の完全な精読と独立再現は未実施。
