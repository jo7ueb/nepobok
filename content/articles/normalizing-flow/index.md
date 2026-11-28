---
schema_version: 1
id: normalizing-flow
title: "Normalizing Flowと可逆変換"
summary: "変数変換公式、affine coupling、厳密な密度評価の条件を理解する。"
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

可逆な写像 $x=f_\theta(z)$ と基底密度 $p_Z(z)$ に対して

$$
\log p_X(x)=\log p_Z(f_\theta^{-1}(x))-\log|\det J_{f_\theta}(z)|
$$

が成立する。$z=f_\theta^{-1}(x)$、$J$ はJacobianである。行列式の計算が一般には高価なので、Real NVPは入力を二つに分割して一方を変更しないaffine couplingを使う [@dinh2017realnvp]。

$$
y_a=x_a,\quad y_b=x_b\odot e^{s(x_a)}+t(x_a).
$$

$s,t$ は学習する関数。逆変換は $x_a=y_a,\ x_b=(y_b-t(y_a))\odot e^{-s(y_a)}$ で、Jacobianは三角構造を持つため対数行列式は $\sum_i s_i(x_a)$ となる。例えばスカラーの $x_b=2,s=\log 3,t=1$ なら $y_b=7$、局所体積倍率は3である。分割を交替することで全成分を変換できる。

## 限界

可逆性は情報の破棄を許さず、次元・構造を制約する。離散データを連続密度で扱う場合はdequantization等の仮定が必要である。密度評価、サンプリング、変換の演算量を別々に測る。[生成密度](../generative-model-density/index.md)、[Flow Matching](../flow-matching/index.md)を参照。

## 調査範囲

数式・例は独自解説。参照文献は既存書誌または今回確認した公開書誌・抄録に基づく。実験条件・定理の完全な精読と独立再現は未実施。
