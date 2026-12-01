---
schema_version: 2
id: variational-autoencoder
title: "Variational Autoencoder（VAE）"
summary: "ELBOの導出と潜在変数の再パラメータ化を理解する。"
kind: method
domains: [artificial-intelligence, mathematics]
method:
  problem: |-
    潜在変数モデルの周辺尤度を扱いやすくして学習する。
  principle: |-
    近似事後分布でELBOを構成し、再パラメータ化を使い生成モデルと推論器を最適化する。
  applicability: |-
    潜在事前分布・尤度・近似事後を設計し、連続潜在変数の学習・生成に用いる。
  limitations: |-
    近似事後誤差、posterior collapse、尤度仮定、デコーダ・事前分布に依存する。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

潜在変数 $z$ を持つ生成モデル $p_\theta(x,z)=p(z)p_\theta(x\mid z)$ の対数周辺尤度は潜在積分を含む。近似事後分布 $q_\phi(z\mid x)$ を導入すると、

$$
\log p_\theta(x)=\underbrace{\mathbb E_q\log p_\theta(x\mid z)-D_{\rm KL}(q_\phi(z\mid x)\|p(z))}_{\mathrm{ELBO}}+D_{\rm KL}(q_\phi(z\mid x)\|p_\theta(z\mid x)).
$$

KLは非負なのでELBOは下限である。前者は再構成に対応する対数尤度、後者は潜在分布と事前分布の差。$q=\mathcal N(\mu,\sigma^2)$、$p=\mathcal N(0,1)$ ならKLは $(\mu^2+\sigma^2-\log\sigma^2-1)/2$。$\mu=1,\sigma=1$ なら0.5である。

KingmaとWellingは $z=\mu_\phi(x)+\sigma_\phi(x)\odot\epsilon$、$\epsilon\sim\mathcal N(0,I)$ として乱数を分離し、勾配による学習を実現した [@kingma2014autoencoding]。生成時は事前分布から潜在変数を標本化してデコーダへ渡す。

## 限界

ELBOの最大化と真の対数尤度の最大化は近似事後の誤差により異なり得る。潜在変数が無視されるposterior collapseやデコーダの表現力、事前分布の選択が研究課題となる。再構成誤差の尺度は尤度モデルに依存する。[Autoencoder](../representation-learning/autoencoder.md)、[VAEとGANの比較](vae-gan.md)を参照。

## 調査範囲

原理・例は独自の解説。参照文献は既存記事の書誌または今回確認した公開書誌・抄録に基づく。個別実験・定理の精読と追試は未実施。
