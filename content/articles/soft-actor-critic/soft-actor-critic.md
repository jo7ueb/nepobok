---
schema_version: 2
id: soft-actor-critic
title: "Soft Actor-Critic（SAC）"
summary: "報酬と方策エントロピーを同時に最適化するoff-policy強化学習を理解する。"
kind: method
domains: [artificial-intelligence, mathematics]
method:
  problem: |-
    経験を再利用しつつ報酬と探索の多様性を両立する。
  principle: |-
    方策エントロピーを報酬に加えた目的をactorとcriticで最適化する。
  applicability: |-
    off-policyの経験データ、温度、報酬尺度と行動範囲を設定する。
  limitations: |-
    高いエントロピーは安全を意味せず、critic誤差や支持外行動の過大評価が起こり得る。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

最大エントロピーRLは報酬だけでなく方策のエントロピーも評価する。温度 $\alpha>0$ を用いて

$$
J(\pi)=\mathbb E_\pi\sum_t\gamma^t[r(s_t,a_t)-\alpha\log\pi(a_t\mid s_t)]
$$

とする。離散行動の場合、二つの行動を均等に選ぶエントロピーは $\log 2$、決定的な選択は0である。温度は報酬と探索的な方策の折衷を調整する。

SACは価値を推定するcriticと確率的方策を学ぶactorを組み合わせ、過去の遷移を再利用するoff-policy手法である [@haarnoja2018sac]。後続で一般的な形式では、二つのcriticの小さい推定値を用いて過大評価を抑え、actorは $\mathbb E[\alpha\log\pi_\theta(a\mid s)-\min_i Q_i(s,a)]$ を最小化する。連続行動では分布のサンプリングと再パラメータ化を利用できる。

## 限界

高いエントロピーは安全な探索を意味しない。報酬尺度、温度、行動範囲、critic誤差、経験分布が重要である。オフラインデータだけに適用すると未観測行動の価値を過大評価することがある。[方策勾配とPPO](../policy-gradient-ppo/policy-gradient-ppo.md)、[オフラインRL](../offline-reinforcement-learning/offline-reinforcement-learning.md)を参照。

## 調査範囲

原理と例は独自解説。文献は既存の書誌または今回確認した公開書誌を利用した。全実験の精読・追試は未実施。
