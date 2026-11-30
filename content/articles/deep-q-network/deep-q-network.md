---
schema_version: 2
id: deep-q-network
title: "Deep Q-Network（DQN）"
summary: "Bellman方程式をニューラルネットで近似し、経験再利用とtarget networkの役割を理解する。"
kind: method
domains: [artificial-intelligence, mathematics]
method:
  problem: |-
    高次元観測から最適な行動価値を近似する。
  principle: |-
    Bellman目標に向けQネットワークを更新し、経験再利用とtarget networkを使う。
  applicability: |-
    MDPの離散行動、経験の蓄積と価値関数近似。
  limitations: |-
    最大化による過大評価、探索不足、連続行動への拡張、分布外価値。収束保証ではない。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

割引率 $\gamma\in[0,1)$ のMDPで最適行動価値は

$$
Q^*(s,a)=\mathbb E[r+\gamma\max_{a'}Q^*(s',a')\mid s,a]
$$

を満たす。$s,a,r,s'$ は状態、行動、報酬、次状態。DQNは $Q_\theta$ をニューラルネットで近似し、経験 $(s,a,r,s',d)$ に対して

$$
y=r+\gamma(1-d)\max_{a'}Q_{\bar\theta}(s',a'),\quad L=(y-Q_\theta(s,a))^2
$$

を用いる。$d$ は真の終端を表す。例えば $r=2,\gamma=0.9,\max Q=5,d=0$ なら目標は6.5である。時間制限による打切りと終端は区別する。

Mnihらの初期DQNはAtariゲームで画像から行動価値を学ぶ方法を示した [@mnih2013playing]。経験再利用は過去の遷移をサンプルして時系列の相関を弱める。後続の固定target networkを含む設計では $\bar\theta$ を一定期間固定し、目標が同時に動く問題を緩和する。

## 限界

最大化演算による過大評価、探索不足、連続行動での最大化、分布外の行動価値が問題となる。経験再利用とtarget更新は収束保証そのものではない。[強化学習の全体像](../reinforcement-learning-value-policy/reinforcement-learning-value-policy.md)、[オフラインRL](../offline-reinforcement-learning/offline-reinforcement-learning.md)を参照。

## 調査範囲

原理と例は独自解説。文献は既存の書誌または今回確認した公開書誌を利用した。全実験の精読・追試は未実施。
