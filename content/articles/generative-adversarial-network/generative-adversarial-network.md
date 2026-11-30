---
schema_version: 2
id: generative-adversarial-network
title: "Generative Adversarial Network（GAN）"
summary: "二者ゲームによる分布学習と識別器・生成器の目的の違いを理解する。"
kind: method
domains: [artificial-intelligence, mathematics]
method:
  problem: |-
    データ分布に近い標本を生成するモデルを学ぶ。
  principle: |-
    生成器と識別器の対抗する目的を交互に最適化する。
  applicability: |-
    潜在変数からの標本生成、識別器と生成器の設計・安定化。
  limitations: |-
    mode collapse、過学習、振動を区別し、多様性と標本品質を評価する。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

生成器 $G(z)$、識別器 $D(x)\in(0,1)$ に対し原型の目的は

$$
\min_G\max_D\ \mathbb E_{x\sim p_{\rm data}}\log D(x)+\mathbb E_{z\sim p_z}\log(1-D(G(z))).
$$

生成器が固定なら各点で識別器の目的を微分し、$D^*(x)=p_{\rm data}(x)/(p_{\rm data}(x)+p_G(x))$ を得る（分母が正の領域）。例えば密度0.6と0.2なら最適識別値0.75である。この理想識別器の下で元の目的はJensen–Shannon divergenceの最小化と関係する [@goodfellow2014generative]。有限ネットワークの交互更新が平衡へ収束する保証ではない。

実装では生成器の勾配を確保するため $-\mathbb E\log D(G(z))$ を最小化する非飽和目的も使う。元のminimax損失と勾配は異なる。GANは通常、標本を生成できても正規化された密度を直接評価しない。

## 限界・安定化

mode collapse、識別器の過学習、交互最適化の振動を区別する。Spectral Normalizationは識別器の重みの作用素ノルムを制御して安定化を図る [@miyato2018spectral]。評価には多様性、標本品質、データへの過適合を含める。[VAE・GAN比較](../vae-gan/vae-gan.md)、[生成密度モデル](../generative-model-density/generative-model-density.md)を参照。

## 調査範囲

原理・例は独自の解説。参照文献は既存記事の書誌または今回確認した公開書誌・抄録に基づく。個別実験・定理の精読と追試は未実施。
