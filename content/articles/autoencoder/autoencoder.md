---
schema_version: 2
id: autoencoder
title: "Autoencoderと非線形次元削減"
summary: "再構成による表現学習を潜在変数の確率モデルと区別する。"
kind: method
domains: [artificial-intelligence, mathematics]
method:
  problem: |-
    高次元の入力から低次元の表現を学習し、入力の構造を捉えたい。
  principle: |-
    エンコーダで入力を潜在表現に変換し、デコーダで復元する。再構成誤差を小さくするよう学習する。
  applicability: |-
    非線形次元削減や表現学習。ボトルネック、ノイズ、正則化などで自明な恒等写像を避ける。
  limitations: |-
    再構成誤差が小さくても分類に有用な特徴や因果変数を得られるとは限らず、通常のAutoencoderは潜在分布を直接規定しない。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

エンコーダ $f_\theta$ とデコーダ $g_\phi$ により入力 $x$ から潜在表現 $z=f_\theta(x)$ と復元 $\hat x=g_\phi(z)$ を求め、例えば

$$
L=\mathbb E\|x-g_\phi(f_\theta(x))\|_2^2
$$

を最小化する。$\theta,\phi$ はそれぞれのパラメータ。線形・中心化データ・二乗誤差・低次元ボトルネックの条件ではPCAと関係するが、潜在座標の向きそのものは一意とは限らない。

例えば $x=(t,2t)$ だけからなるデータなら $f(x)=x_1$、$g(z)=(z,2z)$ で1次元に圧縮して完全復元できる。観測ノイズや非線形の構造があれば、このような線形写像では不足する場合がある。

## 系譜と変種

HintonとSalakhutdinovは深層Autoencoderで次元削減を報告した [@hinton2006reducing]。Denoising Autoencoderは破損入力から元データを復元し、Sparse Autoencoderは潜在活性の疎性を誘導する。ボトルネック、ノイズ、正則化は恒等写像による自明な解を避けるための異なる制約である。

Contractive Autoencoderは特徴写像の入力Jacobianを正則化し、局所的な変動方向を抽出する。その接方向を分類器の不変性学習に利用した研究は[Manifold Tangent Classifier](../manifold-tangent-classifier/manifold-tangent-classifier.md)を参照。

## 限界

低い再構成誤差は分類に必要な意味的特徴や因果変数の獲得を保証しない。通常のAutoencoderは潜在空間の確率分布を直接規定しないため、任意の潜在値から自然なデータが生成できるとは限らない。[VAE](../vae-gan/vae-gan.md)、[自己教師あり学習](../self-supervised-contrastive-learning/self-supervised-contrastive-learning.md)を参照。

## 調査範囲

原理・例は独自の解説。参照文献は既存記事の書誌または今回確認した公開書誌・抄録に基づく。実験条件・定理の完全な精読と独立再現は未実施。
