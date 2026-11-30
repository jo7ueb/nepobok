---
schema_version: 2
id: score-based-generative-models
title: "Score-based Generative Model"
summary: "密度の対数勾配を学び、ノイズを伴う反復標本化へ接続する。"
kind: method
domains: [artificial-intelligence, mathematics]
method:
  problem: |-
    密度の値そのものを求めずに分布から標本を生成する。
  principle: |-
    対数密度の入力勾配であるscoreを学習し、ノイズを含む反復標本化に利用する。
  applicability: |-
    連続密度、ノイズ尺度、score推定・サンプリング条件。
  limitations: |-
    低次元多様体、推定誤差、離散化、混合に依存し、有限反復での正確さは保証されない。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

密度 $p(x)$ のscoreは $s(x)=\nabla_x\log p(x)$ である。これは確率値そのものではなく、対数密度が局所的に増える方向を表す。正規分布 $\mathcal N(\mu,\sigma^2)$ の一次元scoreは $-(x-\mu)/\sigma^2$ となる。例えば $\mu=0,\sigma=2,x=4$ ならscoreは-1である。

Denoising Score Matchingでは $x_\sigma=x+\sigma\epsilon$、$\epsilon\sim\mathcal N(0,I)$ とし、条件付きGaussianのscore $-\epsilon/\sigma$ を目標にネットワークを回帰する。二乗誤差の条件付き期待値としてノイズ付加後の周辺分布のscoreを得る。SongとErmonは複数のノイズ尺度のscoreを学び、ノイズを徐々に減らしながらLangevin dynamicsで生成する方法を提案した [@song2019score]。

Langevinの離散更新の一形式は $x_{k+1}=x_k+\eta s_\theta(x_k)+\sqrt{2\eta}\epsilon_k$。$\eta$ は刻み幅であり、連続過程と離散近似の性質は異なる。

## 限界

低次元多様体上のデータ、score推定誤差、離散化、混合が難しさとなる。有限反復で正確な標本化が保証されるわけではない。DDPMのノイズ予測との対応はノイズモデル・尺度に依存する。[EBM](../energy-based-model/energy-based-model.md)、[DDPM](../denoising-diffusion/denoising-diffusion.md)、[Flow Matching](../flow-matching/flow-matching.md)を参照。

## 調査範囲

原理と数値例は独自解説。文献は既存書誌または今回確認した公開書誌・抄録に基づく。原著の全実験条件・定理の精読と独立再現は未実施。
