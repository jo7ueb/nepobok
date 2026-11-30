---
schema_version: 2
id: differential-privacy-learning
title: "差分プライバシーとDP-SGD"
summary: "個別学習データの影響を抑える確率的保証と勾配学習を理解する。"
kind: method
domains: [artificial-intelligence, information-security, mathematics]
method:
  problem: |-
    個別学習データの有無がモデル出力に与える影響を抑える。
  principle: |-
    隣接データ集合間の出力確率を制約し、DP-SGDでは勾配クリップとノイズを使う。
  applicability: |-
    隣接関係、標本化、反復、ノイズ、公開対象を定義してプライバシー会計する。
  limitations: |-
    クリップ・ノイズのみでは保証にならず、ログ漏えい防止やアクセス制御は別に必要。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

隣接データ集合 $D,D'$（一個体の追加・削除等）に対し、乱択アルゴリズム $M$ が任意の出力事象 $S$ について

$$
\Pr[M(D)\in S]\le e^\epsilon\Pr[M(D')\in S]+\delta
$$

を満たすとき、$(\epsilon,\delta)$-差分プライバシーという。隣接の定義、単位、乱択を明示する。

DP-SGDでは各例の勾配 $g_i$ をノルム上限 $C$ で $\bar g_i=g_i/\max(1,\|g_i\|_2/C)$ とclipし、集約にGaussian noiseを加える [@abadi2016dp]。例えば $g=(3,4)$、$C=2$ ならノルム5なのでclip後は(1.2,1.6)となる。反復によるプライバシー損失をaccountantで評価する。

## 限界

clip・ノイズを使っただけでは数値的な保証にならない。標本化、反復数、ノイズ、隣接関係、公開される出力を含めて計算する必要がある。訓練済みモデル以外のログや学習データの漏えいを防ぐ仕組みも別に必要である。差分プライバシーと暗号化、アクセス制御、匿名化は同義ではない。[最適化](../stochastic-gradient-optimization/stochastic-gradient-optimization.md)、[品質保証](../ml-quality-assurance/ml-quality-assurance.md)を参照。

## 調査範囲

数式・例は独自解説。参照文献は既存書誌または今回確認した公開書誌・抄録に基づく。実験条件・定理の完全な精読と独立再現は未実施。
