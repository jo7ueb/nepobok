---
schema_version: 2
id: flow-matching
title: "Flow Matchingと連続正規化Flow"
summary: "確率経路の速度場を回帰する目的とODE生成の関係を理解する。"
kind: method
domains: [artificial-intelligence, mathematics]
method:
  problem: |-
    基底分布を目標分布に変換する連続時間モデルを学ぶ。
  principle: |-
    確率経路に対応する速度場を回帰し、生成時にODEで積分する。
  applicability: |-
    条件付き経路・速度目標を構成できる連続分布の生成。
  limitations: |-
    推論時の積分コスト、速度場の誤差、離散化と関数評価回数が影響する。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

基底分布 $p_0$ と目標分布 $p_1$ の間を時刻 $t\in[0,1]$ の密度 $p_t$ で結ぶ。速度場 $v_t(x)$ による連続の式

$$
\partial_t p_t(x)+\nabla\cdot(p_t(x)v_t(x))=0
$$

は確率質量の保存を表す。速度場が適切なら $\dot x_t=v_t(x_t)$ を解いて分布を移せる。

条件付き経路の単純な例は $x_t=(1-t)x_0+tx_1$。速度目標は $u_t=x_1-x_0$。$x_0=-2,x_1=4,t=0.25$ なら $x_t=-0.5$、速度6である。条件付き速度の回帰 $\mathbb E\|v_\theta(x_t,t)-u_t\|_2^2$ の最適解は条件付き期待値 $\mathbb E[u_t\mid x_t,t]$。異なる端点の組が同じ位置に来る場合、個別速度と周辺速度は異なる。

LipmanらのFlow Matchingは条件付き確率経路の速度場回帰によってCNFを学ぶ [@lipman2023flow]。上の線形補間は原理説明用の特定経路であり、全てのFMが同じ経路や結合を用いるわけではない。

## 限界

生成にはODEソルバが必要で、速度場の精度、離散化誤差、関数評価回数が影響する。学習時のシミュレーション不要という特徴と推論時の積分コストを混同しない。[拡散とFM比較](../diffusion-flow-matching/diffusion-flow-matching.md)、[DDPM](../denoising-diffusion/denoising-diffusion.md)、[生成密度](../generative-model-density/generative-model-density.md)を参照。

## 調査範囲

原理・例は独自の解説。参照文献は既存記事の書誌または今回確認した公開書誌・抄録に基づく。個別実験・定理の精読と追試は未実施。
