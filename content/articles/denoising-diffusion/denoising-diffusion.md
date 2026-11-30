---
schema_version: 2
id: denoising-diffusion
title: "Denoising Diffusion Probabilistic Model（DDPM）"
summary: "ノイズ付加過程とノイズ予測による逆過程の学習を理解する。"
kind: method
domains: [artificial-intelligence, mathematics]
method:
  problem: |-
    複雑な分布から標本を生成する。
  principle: |-
    既知のノイズ付加過程を定め、ノイズ予測により逆過程を学習する。
  applicability: |-
    データ・潜在空間での生成、条件付け、ノイズスケジュールの設定。
  limitations: |-
    予測誤差だけで知覚品質を保証せず、サンプラー・反復数が速度と品質に影響する。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

ノイズ分散 $\beta_t\in(0,1)$、$\alpha_t=1-\beta_t$、$\bar\alpha_t=\prod_{i=1}^t\alpha_i$ とする。順方向Markov過程 $q(x_t\mid x_{t-1})=\mathcal N(\sqrt{\alpha_t}x_{t-1},\beta_tI)$ から

$$
x_t=\sqrt{\bar\alpha_t}x_0+\sqrt{1-\bar\alpha_t}\epsilon,\qquad\epsilon\sim\mathcal N(0,I)
$$

と直接標本化できる。$\bar\alpha_t=0.25$ なら元データの係数は0.5、ノイズの係数は約0.866である。HoらのDDPMは時間条件付きモデル $\epsilon_\theta(x_t,t)$ のノイズ予測を用いる [@ho2020denoising]。

学習時は時刻とノイズを抽出して予測誤差 $\|\epsilon-\epsilon_\theta(x_t,t)\|_2^2$ を計算する。生成時はノイズから逆方向の条件付き分布を逐次標本化する。前向き過程をそのまま逆に計算できるわけではない。

## 系譜と限界

ノイズスケジュール、逆過程の分散、サンプリング法、条件付けが品質と速度に影響する。潜在空間での拡散は圧縮表現に計算を移す [@rombach2022latentdiffusion]。低いノイズ予測誤差だけでは知覚品質や条件整合性を保証しない。[拡散とFlow Matching](../diffusion-flow-matching/diffusion-flow-matching.md)、[Autoencoder](../autoencoder/autoencoder.md)を参照。

## 調査範囲

原理・例は独自の解説。参照文献は既存記事の書誌または今回確認した公開書誌・抄録に基づく。個別実験・定理の精読と追試は未実施。
