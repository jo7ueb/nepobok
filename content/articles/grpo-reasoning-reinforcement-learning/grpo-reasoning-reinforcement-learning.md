---
schema_version: 2
id: grpo-reasoning-reinforcement-learning
title: "GRPOと推論モデルの強化学習"
summary: "同一問題への複数回答の相対報酬を利用する方策最適化を理解する。"
kind: method
domains: [artificial-intelligence, mathematics]
method:
  problem: |-
    同じ問題への候補回答の報酬から方策を改善する。
  principle: |-
    グループ内報酬統計でAdvantageを近似し、相対的な評価で方策を更新する。
  applicability: |-
    同一入力で複数回答を標本化し評価できる場合。
  limitations: |-
    報酬差がなければ学習信号が乏しい。報酬ハッキングや推論の忠実性に注意。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

同じ入力 $x$ に旧方策から $G$ 個の回答 $y_i$ を生成し、報酬 $r_i$ を計算する。Group Relative Policy Optimization（GRPO）ではグループ内の統計からAdvantageを近似する。典型的には

$$
A_i=\frac{r_i-\bar r}{s_r+\epsilon}
$$

であり、$\bar r,s_r$ はグループ報酬の平均・標準偏差、$\epsilon>0$ は数値安定化項である（実装ごとに正規化が異なる）。報酬が(0,0,1,1)なら母標準偏差を使い、$\epsilon$ を無視するとAdvantageは(-1,-1,1,1)となる。トークンごとの新旧方策比とclip目的、参照方策との正則化等を組み合わせて更新する。別個の価値ネットワークを学習するPPOの設計と比較して記憶量を削減する狙いがある。

DeepSeekMathはGRPOを数学推論へ適用した [@shao2024deepseekmath]。DeepSeek-R1は強化学習を用いた推論能力の改善を報告した [@deepseek2025r1]。結果を検証しやすい課題での報酬設計と、一般の曖昧な課題での設計は異なる。

## 限界

全候補の報酬が同じ場合は相対的な学習信号が乏しい。報酬の誤り、グループ数、標本化温度、応答長、計算予算、報酬ハッキングを評価する。高い報酬は推論過程の忠実性を保証しない。[PPO](../policy-gradient-ppo/policy-gradient-ppo.md)、[RLHF](../rlhf-reward-model/rlhf-reward-model.md)、[推論と検証](../reasoning-search-verification/reasoning-search-verification.md)を参照。

## 調査範囲

原理と数値例は独自解説。文献は既存書誌または今回確認した公開書誌・抄録に基づく。原著の全実験条件・定理の精読と独立再現は未実施。
