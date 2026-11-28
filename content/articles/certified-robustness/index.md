---
schema_version: 1
id: certified-robustness
title: "認証付き頑健性とRandomized Smoothing"
summary: "指定された摂動集合における保証と経験的な攻撃評価を区別する。"
kind: method
domains: [artificial-intelligence, mathematics]
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

基礎分類器 $f$ にGaussian noise $\epsilon\sim\mathcal N(0,\sigma^2I)$ を加え、平滑化分類器を $g(x)=\arg\max_c\Pr[f(x+\epsilon)=c]$ と定義する。CohenらのRandomized Smoothingはこの分類器のL2摂動に対する認証を与える [@cohen2019smoothing]。最高クラス確率の下限 $p_A$ と次点確率の上限 $p_B$ を用いる場合、

$$
R=\frac{\sigma}{2}(\Phi^{-1}(p_A)-\Phi^{-1}(p_B))
$$

を認証半径とできる条件がある。$\Phi$ は標準正規分布の累積分布関数。$p_A=0.9,p_B=0.1$ なら $R\simeq1.282\sigma$ であり、半径内の摂動に対して平滑化分類器のクラスが変わらないことを保証する。

実際のクラス確率はサンプリングで推定するため、有限標本の統計的信頼性を考慮する。

## 限界

保証対象は基礎分類器ではなく平滑化分類器である。指定ノルム・半径・信頼水準を明示する。大きなノイズで通常精度が落ちる場合があり、認証精度と通常精度を比較する。物理的に自然な変化やあらゆる攻撃を保証するわけではない。[形式検証](../neural-network-formal-verification/index.md)、[敵対的頑健性](../adversarial-robustness/index.md)を参照。

## 調査範囲

数式・例は独自解説。参照文献は既存書誌または今回確認した公開書誌・抄録に基づく。実験条件・定理の完全な精読と独立再現は未実施。
