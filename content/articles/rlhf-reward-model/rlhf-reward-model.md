---
schema_version: 2
id: rlhf-reward-model
title: "RLHFと選好報酬モデル"
summary: "人間の比較から報酬を推定し方策を更新する仕組みを理解する。"
kind: method
domains: [artificial-intelligence, mathematics]
method:
  problem: |-
    人間の選好を方策の学習信号に変換する。
  principle: |-
    応答比較から報酬モデルを学び、その報酬と参照方策への制約を用いて方策を更新する。
  applicability: |-
    選好ペア、評価者・文脈、方策と報酬の定義。
  limitations: |-
    選好のばらつき・報酬の外挿・過剰最適化があり、正確性や安全性とは別評価が必要。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

指示 $x$ に対する選好ペア $(y_w,y_l)$ から報酬 $r_\phi$ を学ぶ。Bradley–Terry型モデルでは

$$
P(y_w\succ y_l\mid x)=\sigma(r_\phi(x,y_w)-r_\phi(x,y_l))
$$

とし、選好の負の対数尤度を最小化する。報酬差が $\log 3$ なら選好確率は0.75である。絶対的な報酬値ではなく差が識別される。

RLHFの一形式は、SFT方策を初期値・参照 $\pi_{\rm ref}$ とし、

$$
\max_\pi\mathbb E_{y\sim\pi}[r_\phi(x,y)]-\beta D_{\rm KL}(\pi(\cdot\mid x)\|\pi_{\rm ref}(\cdot\mid x))
$$

を最適化する。$\beta>0$ は参照方策からの逸脱の罰則である。InstructGPTはSFT、比較からの報酬学習、PPOによる方策学習を組み合わせた [@ouyang2022training]。

## 限界

選好は評価者・文脈・質問形式に依存する。報酬モデルの外挿を過度に最適化すると、報酬は上がるが実際の品質が低下することがある。人間の選好、正確性、安全性、評価の一貫性は別指標である。[PPO](../policy-gradient-ppo/policy-gradient-ppo.md)、[DPO](../direct-preference-optimization/direct-preference-optimization.md)を参照。

## 調査範囲

原理と例は独自解説。文献は既存の書誌または今回確認した公開書誌を利用した。全実験の精読・追試は未実施。
