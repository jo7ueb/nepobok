---
schema_version: 1
id: neural-tangent-kernel
title: "Neural Tangent Kernel（NTK）"
summary: "パラメータ勾配の内積から関数空間の学習ダイナミクスを理解する。"
kind: concept
domains: [artificial-intelligence, mathematics]
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

スカラー出力 $f_\theta(x)$、訓練点 $x_i$、二乗損失 $L=\frac12\sum_i(f_\theta(x_i)-y_i)^2$ を考える。勾配流 $\dot\theta=-\nabla_\theta L$ の下では連鎖律から

$$
\frac{d f_\theta(x)}{dt}=-\sum_i K_\theta(x,x_i)(f_\theta(x_i)-y_i),\qquad
K_\theta(x,x_i)=\nabla_\theta f_\theta(x)^\top\nabla_\theta f_\theta(x_i)
$$

となる。$K$ はパラメータに関するJacobianから得るカーネルであり、入力に関する微分とは異なる。

訓練点上で $K$ が一定なら残差ベクトル $e$ は $\dot e=-Ke$ を満たす。固有値 $\lambda>0$ の方向は $e^{-\lambda t}$ で減衰する。例えば固有値2と0.1の二方向では同じ時間でも誤差の減少速度が異なる。

## 系譜と限界

Jacotらは特定の無限幅極限でNTKが決定論的な一定カーネルへ収束することと、学習を関数空間で解析する道筋を示した [@jacot2018ntk]。有限幅、異なるパラメータ化、特徴が大きく変化する学習ではカーネルが変動する。無限幅の解析を現実の全ての深層モデルにそのまま適用しない。

NTKは入力周辺の線形性や敵対的頑健性を直接保証する理論ではない。[表現能力](../neural-network-expressivity/index.md)、[汎化](../generalization-double-descent/index.md)、[暗黙的バイアス](../neural-network-optimization-implicit-bias/index.md)を参照。

## 調査範囲

原理・例は独自の解説。参照文献は既存記事の書誌または今回確認した公開書誌・抄録に基づく。実験条件・定理の完全な精読と独立再現は未実施。
