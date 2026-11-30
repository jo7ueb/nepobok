---
schema_version: 2
id: policy-gradient-ppo
title: "方策勾配とPPO"
summary: "確率的方策の直接最適化と更新幅を制限する目的を理解する。"
kind: method
domains: [artificial-intelligence, mathematics]
method:
  problem: |-
    確率的方策を直接最適化し、過大な更新を抑える。
  principle: |-
    Advantageで方策勾配を重み付けし、PPOでは旧方策との確率比をクリップする目的を利用する。
  applicability: |-
    逐次意思決定、報酬・Advantage推定・サンプル再利用の設定。
  limitations: |-
    推定誤差、報酬尺度、探索、予算に依存し、大域最適性を保証しない。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

確率的方策 $\pi_\theta(a\mid s)$ の期待収益を最大化する。適切な状態訪問分布の下で方策勾配は $\mathbb E[\nabla_\theta\log\pi_\theta(a\mid s)A^\pi(s,a)]$ の形で表現できる。$A^\pi=Q^\pi-V^\pi$ は行動が状態の平均価値よりどれほど良いかを示すAdvantageである。

PPOでは旧方策から得た経験に対し確率比 $r_t=\pi_\theta(a_t\mid s_t)/\pi_{\rm old}(a_t\mid s_t)$ を用い、

$$
L^{\rm clip}=\mathbb E[\min(r_t A_t,\operatorname{clip}(r_t,1-\epsilon,1+\epsilon)A_t)]
$$

を最大化する [@schulman2017proximal]。例えば $A=2,\epsilon=0.2,r=1.5$ なら通常の項3に対してclip項2.4が選ばれる。$A<0$ では反対方向の過大更新を抑える。これはパラメータ更新やKL距離を厳密に制約するものではない。

## 評価

Advantage推定、価値関数、報酬のスケーリング、方策のエントロピー、経験再利用の回数が性能を左右する。環境との相互作用回数、演算予算、seedを明示する。LLM事後学習に用いる場合は生成系列の各トークンに対する方策の定義や参照方策を区別する。[強化学習](../reinforcement-learning-value-policy/reinforcement-learning-value-policy.md)、[RLHF](../rlhf-reward-model/rlhf-reward-model.md)を参照。

## 調査範囲

原理と例は独自解説。文献は既存の書誌または今回確認した公開書誌を利用した。全実験の精読・追試は未実施。
