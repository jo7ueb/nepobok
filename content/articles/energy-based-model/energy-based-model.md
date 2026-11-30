---
schema_version: 2
id: energy-based-model
title: "Energy-Based ModelとScore Matching"
summary: "エネルギーによる密度の表現と正規化定数を回避する学習の違いを理解する。"
kind: method
domains: [artificial-intelligence, mathematics]
method:
  problem: |-
    複雑な密度をエネルギー関数で表現・学習する。
  principle: |-
    負のエネルギーの指数を正規化し、正規化定数の計算を回避する学習も用いる。
  applicability: |-
    確率密度・scoreのモデル化と、状態空間に応じた標本化。
  limitations: |-
    学習可能でも標本化が効率的とは限らず、混合・次元・離散化に依存する。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

$p_\theta(x)=e^{-E_\theta(x)}/Z_\theta$、$Z_\theta=\int e^{-E_\theta(x)}dx$ と定義する。エネルギーの加法定数は密度を変えない。負の対数尤度の勾配は

$$
\nabla_\theta[-\log p_\theta(x)]=
\nabla_\theta E_\theta(x)-\mathbb E_{x'\sim p_\theta}\nabla_\theta E_\theta(x')
$$

であり、モデル分布の期待値が計算課題となる。RBMのContrastive Divergenceは短いMarkov連鎖でこの項を近似する一系統である [@hinton2002contrastive]。

一方、入力に関するscore $\nabla_x\log p_\theta(x)=-\nabla_x E_\theta(x)$ では $Z$ が消える。例えば $E(x)=x^2/2$ ならscoreは$-x$であり、$x=2$ の点では密度が増える方向は負側である。Score Matchingは密度の対数微分を学ぶ設計であり、正規化定数を直接求める目的とは異なる。

## 限界

密度のscoreが学習できても、その分布から効率よく標本化できるとは限らない。Langevin dynamics等は刻み幅、混合、次元の影響を受ける。連続値のscoreと離散状態のエネルギー学習は同じ公式で扱えない場合がある。[RBM](../restricted-boltzmann-machine/restricted-boltzmann-machine.md)、[DDPM](../denoising-diffusion/denoising-diffusion.md)を参照。

## 調査範囲

数式・例は独自解説。参照文献は既存書誌または今回確認した公開書誌・抄録に基づく。実験条件・定理の完全な精読と独立再現は未実施。
