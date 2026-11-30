---
schema_version: 2
id: vae-gan
title: VAEとGANの生成学習の原理
summary: 潜在変数からデータを生成する二つの方法を、変分推論と分布の識別という異なる学習目的から理解する。
kind: survey
domains: [artificial-intelligence, mathematics]
aliases: [VAE, GAN, Variational Autoencoder, Generative Adversarial Network]
tags: [生成モデル, 変分推論]
survey:
  question: |-
    潜在変数から生成分布を学ぶVAEとGANはどう異なるか。
  scope: |-
    原型VAEとGANの学習目的、推論、代表原著の実験。
  organizing_principle: |-
    変分尤度下界と実・生成標本の識別、潜在推論・標本化を比較する。
  synthesis: |-
    双方は潜在変数を使い得るが、学習目的と推論器の意味が異なる。
  limitations: |-
    原著の指標は異なり、VAEの尤度仮定やGANのmode collapse等に注意する。
  open_questions: |-
    分布の被覆、知覚品質、学習安定性、潜在表現の評価。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 概説

VAE（Variational Autoencoder）とGAN（Generative Adversarial Network）は、観測データから新しい標本を生成するモデルを学習する。VAEは確率モデルの尤度の下界を最適化し、潜在変数の推論器も学ぶ。GANは生成標本と実標本を識別するモデルを利用して生成器を学ぶ。両者は潜在変数を持ち得るが、目的関数と推論の意味が異なる。

## 背景

分類モデルは入力に対応するラベルの予測を学ぶ。一方、生成モデルは観測 $x$ が従う未知の分布を近似し、標本を作る。画像などの高次元データの全ての組合せに確率を割り当てることは実用的ではない。そこで扱いやすい潜在変数 $z$ を導入し、複雑なデータとの関係をニューラルネットワークで表す。

## 原理：VAE

### 周辺尤度と変分推論

$z$ の事前分布を $p(z)$、$z$ が与えられたときの観測の条件付き分布を $p_\theta(x|z)$ とする。$\theta$ は生成モデルの学習パラメータである。データの周辺尤度は

$$
p_\theta(x)=\int p_\theta(x|z)p(z)\,dz
$$

となる。尤度とは、固定した観測に対してモデルがどの程度の確率（連続変数なら密度）を与えるかを表す。この積分と事後分布 $p_\theta(z|x)$ の計算が困難な場合、近似分布 $q_\phi(z|x)$ を導入する。$\phi$ は近似推論器のパラメータである。

KingmaとWellingの原著の第2.2節に従い、ELBO（Evidence Lower Bound、対数周辺尤度の下界）を

$$
\mathcal L(\theta,\phi;x)=
\mathbb E_{z\sim q_\phi(z|x)}[\log p_\theta(x|z)]
-D_{\mathrm{KL}}(q_\phi(z|x)\|p(z))
$$

と定義する。$D_{\mathrm{KL}}(q\|p)=\mathbb E_q[\log(q/p)]$ はKL divergenceであり、適切な密度と台の条件下で非負となる。第一項は観測の説明力、第二項は事前分布から近似事後分布が離れることへの罰則を表す。

Bayesの公式を代入して項を整理すると

$$
\log p_\theta(x)=\mathcal L(\theta,\phi;x)+D_{\mathrm{KL}}(q_\phi(z|x)\|p_\theta(z|x))
$$

となる。最後の項が非負なのでELBOは対数尤度を超えない。近似事後分布が真の事後分布に一致すれば下界は等号になる [@kingma2014autoencoding, sec. 2.2]。ELBOの最大化は正確な対数尤度を直接最大化することと一般には同値ではない。

### 再パラメータ化

対角共分散の正規分布を近似事後分布に選ぶ例では、エンコーダが平均 $\mu_\phi(x)$ と正の標準偏差 $\sigma_\phi(x)$ を出力する。標準正規分布から乱数 $\epsilon$ を得て、

$$
z=\mu_\phi(x)+\sigma_\phi(x)\odot\epsilon,\quad \epsilon\sim\mathcal N(0,I)
$$

とする。$\odot$ は要素ごとの積であり、$I$ は単位行列である。乱数の分布を学習パラメータから分離することで、標本を使った目的関数の勾配を通常の微分で計算できる [@kingma2014autoencoding, sec. 2.3]。例えば一変数で $\mu=2,\sigma=0.5,\epsilon=-1$ なら $z=1.5$ となる。生成時は通常、事前分布から $z$ を得て $p_\theta(x|z)$ から観測を生成する。入力からの再構成とは異なる。

## 原理：GAN

生成器 $G$ は乱数 $z\sim p_z$ を標本 $G(z)$ に変換する。識別器 $D(x)\in(0,1)$ は標本が実データ由来であることのスコアを出す。実データ分布を $p_{\mathrm{data}}$ とすると、原著の目的は

$$
\min_G\max_D V(D,G),\quad
V(D,G)=\mathbb E_{x\sim p_{\mathrm{data}}}[\log D(x)]
+\mathbb E_{z\sim p_z}[\log(1-D(G(z)))].
$$

識別器は実標本のスコアを高く、生成標本を低くする。生成器は逆に生成標本が実物と判定される方向を選ぶ [@goodfellow2014generative, sec. 3]。原著は学習初期の勾配が弱くなることを避けるため、生成器の非飽和型の目的も提案している。両目的の勾配は同じではない。

生成分布を $p_g$ とし、十分な関数表現能力を仮定して識別器を固定生成器に対し最適化すると、分母が正の点で

$$
D^*(x)=\frac{p_{\mathrm{data}}(x)}{p_{\mathrm{data}}(x)+p_g(x)}.
$$

例えば離散点で実データ確率0.6、生成確率0.2なら識別器の最適値は0.75となる。両分布が一致すると共通の台で0.5である。原著第4節はこの最適識別器の下で生成分布が実データ分布に一致することが理想的な最適解になると示す。有限のネットワークによる交互勾配更新がそこへ到達する保証とは区別する。

## 系譜・実証・比較

VAE原著はMNISTとFrey Faceの画像データに対する変分学習の実験を行い、wake-sleepとの比較を報告した [@kingma2014autoencoding, sec. 5]。GAN原著はMNIST、Toronto Face Database、CIFAR-10で生成標本を評価した [@goodfellow2014generative, sec. 5]。両論文の評価指標は同一ではないので、これらの結果を直接の性能順位に変換しない。

| 観点 | VAE | 原型GAN |
| --- | --- | --- |
| 学習の信号 | 尤度下界 | 実標本と生成標本の識別 |
| 潜在変数の推論 | 近似事後分布を学習 | 原型では逆推論器を要求しない |
| 生成 | 潜在変数から条件付き分布を標本化 | 潜在変数を生成器に入力 |
| 典型的な難点 | 近似推論の誤差、潜在変数の不使用 | 交互最適化の不安定性、モードの欠落 |

最後の行はモデルの構成と目的から理解すべき問題の整理であり、全てのVAE・GANが必ずそうなるという意味ではない。

## 限界・未解決課題

VAEの再構成結果は条件付き分布の仮定に依存し、ピクセル単位の単純な分布が知覚的品質を適切に表すとは限らない。GANでは少数の生成パターンに集中するmode collapseや、識別器と生成器の学習速度の差が問題となり得る。良い標本が少数存在することと、データ分布全体を近似できていることは異なる。

表現の解釈可能性、生成品質と分布被覆率、尤度と知覚指標の関係が比較上の問いとなる。後続のVAE・GANの安定化手法、β-VAE、Wasserstein GAN等は別途調査する。

## 主要文献・関連知識

- KingmaとWelling [@kingma2014autoencoding]：変分下界と再パラメータ化による学習。
- Goodfellowら [@goodfellow2014generative]：敵対的な二者最適化による生成学習。
- [最適化と暗黙的バイアス](../neural-network-optimization-implicit-bias/neural-network-optimization-implicit-bias.md)：目的関数と到達する解を区別する。

調査範囲：代表原著に基づく原理解説。本文・定量結果の全件再確認、独立再現は未完了。

## 詳細記事への入口

- [VAE・ELBO](../variational-autoencoder/variational-autoencoder.md)
- [GAN](../generative-adversarial-network/generative-adversarial-network.md)
- [Autoencoder](../autoencoder/autoencoder.md)

