---
schema_version: 2
id: generative-model-density
title: 自己回帰・Normalizing Flow・Energy-Based Model
summary: 確率密度をモデル化する三つの方法を、条件付き確率、変数変換、エネルギーから比較する。
kind: survey
domains: [artificial-intelligence]
tags: [自己回帰, Normalizing Flow, EBM]
survey:
  question: |-
    分布をどう表現し、学習し、標本化するか。
  scope: |-
    自己回帰、Normalizing Flow、Energy-Based Modelの密度表現。
  organizing_principle: |-
    条件付き確率、可逆変換、エネルギーと正規化を比較する。
  synthesis: |-
    異なる分布表現の原理は他の生成方式と組み合わせられる場合がある。
  limitations: |-
    尤度は知覚品質や条件整合性を保証せず、定量比較は未精査。
  open_questions: |-
    分布適合・標本品質・生成費用の条件を揃えた比較。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 概説

生成モデルはデータの分布をどう表現し、どう学び、どう標本化するかで異なる。自己回帰モデルは確率の連鎖律、Normalizing Flowは可逆変換、Energy-Based Model（EBM）はエネルギーから分布を定義する。VAE・GAN・拡散モデルと組み合わせられる場合もある。

## 原理

### 自己回帰

系列 $x=(x_1,\ldots,x_n)$ の同時確率は連鎖律で

$$
p_\theta(x)=\prod_{i=1}^n p_\theta(x_i\mid x_1,\ldots,x_{i-1})
$$

と分解できる。$\theta$ は学習パラメータ、$i$ は生成順である。例えば最初の文字Aの確率0.4、Aの後のBの確率0.25ならABの同時確率は0.1となる。学習時は観測系列の対数尤度を最大化する。生成は通常、既に生成した要素を条件に次を標本化する。PixelRNNはこの原理を画像の画素系列に適用した [@oord2016pixelrnn]。Transformerによる言語生成も確率分解という観点では自己回帰である。

### Normalizing Flow

扱いやすい確率変数 $z\sim p_Z$ を微分可能で逆写像を持つ関数 $f$ により $x=f(z)$ へ写す。Jacobianが非特異であれば変数変換公式により

$$
\log p_X(x)=\log p_Z(f^{-1}(x))+\log|\det J_{f^{-1}}(x)|
$$

となる。$J$ は偏微分を並べたJacobian行列、行列式の絶対値は局所的な体積の倍率である。例えば $x=2z$ なら $p_X(x)=p_Z(x/2)/2$ で、分布が2倍に広がる分、密度は半分になる。RezendeとMohamedは変分推論の近似事後分布を豊かにするためにFlowを利用した [@rezende2015normalizingflow]。これは直接の生成モデルへの適用と区別する。一般に可逆性とJacobianの計算可能性が構造を制約する。

### Energy-Based Model

エネルギー $E_\theta(x)$ を学び、正規化定数 $Z_\theta=\int\exp(-E_\theta(x))dx$ が有限なら

$$
p_\theta(x)=\frac{\exp(-E_\theta(x))}{Z_\theta}
$$

と分布を定義できる。低エネルギーが高確率に対応する。例えば二つの離散状態のエネルギーが0と $\log 3$ なら確率は3/4と1/4である。正規化定数が難しいと尤度の評価・学習・標本化が困難になる。MCMC、contrastive divergence、score matchingは異なる対処法であり、全てのEBMが同一の学習法を使うわけではない。RBMはこの系譜の一例である。

## 比較と限界

| 方法 | 密度 | 生成時の典型的制約 |
| --- | --- | --- |
| 自己回帰 | 条件付き確率の積 | 逐次生成 |
| Flow | 可逆変換とJacobian | 可逆な構造設計 |
| EBM | エネルギーと正規化定数 | 正規化・標本化の計算 |

対数尤度はデータ分布への適合を測る一つの指標だが、人間の知覚的品質や条件との整合性を単独では保証しない。各方法の原理は詳細記事に接続する。定量的・批判的比較は今後の精査対象である。

## 詳細記事への入口

- [Normalizing Flow・Real NVP](../normalizing-flow/normalizing-flow.md)
- [Energy-Based Model](../energy-based-model/energy-based-model.md)
- [Score-based Generative Model](../score-based-generative-models/score-based-generative-models.md)
- [自己回帰言語モデル・GPT](../autoregressive-language-model/autoregressive-language-model.md)
- [Flow Matching](../flow-matching/flow-matching.md)

## 関連知識

- [VAE・GAN](../vae-gan/vae-gan.md)
- [拡散・Flow Matching](../diffusion-flow-matching/diffusion-flow-matching.md)
- [深層学習の再興](../deep-learning-revival/deep-learning-revival.md)

## 調査範囲

初稿（2026-11-28）。原理・具体例は独自の解説である。代表文献の公開書誌・抄録は一部照合したが、既存登録を含む全件の独立照合、本文・定量結果の精査、独立再現は未完了。
