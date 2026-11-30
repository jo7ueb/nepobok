---
schema_version: 2
id: direct-preference-optimization
title: "Direct Preference Optimization（DPO）"
summary: "参照方策との対数確率比を使う選好学習とRLHFの関係を理解する。"
kind: method
domains: [artificial-intelligence, mathematics]
method:
  problem: |-
    報酬モデルと方策最適化の分離を使わず選好から方策を学ぶ。
  principle: |-
    KL正則化目的と選好比較を参照方策に対する対数確率比で表す。
  applicability: |-
    固定参照方策・選好ペアデータ、適切な支持と選好モデルの仮定。
  limitations: |-
    すべてのRLHF目的と等価ではなく、選好品質、応答長、事実性に注意する。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

固定参照方策 $\pi_{\rm ref}$ と報酬 $r$ に対するKL正則化目的の最適方策は、適切な支持の下で $\pi^*(y\mid x)\propto\pi_{\rm ref}(y\mid x)e^{r(x,y)/\beta}$ である。よって報酬差は参照との対数確率比の差で表せ、正規化定数はペアの比較で打ち消される。

DPOは選好された応答 $y_w$ と非選好 $y_l$ に対し、

$$
L=-\log\sigma\left(\beta\left[
\log\frac{\pi_\theta(y_w\mid x)}{\pi_{\rm ref}(y_w\mid x)}-
\log\frac{\pi_\theta(y_l\mid x)}{\pi_{\rm ref}(y_l\mid x)}
\right]\right)
$$

を最小化する [@rafailov2023dpo]。参照との対数比がそれぞれ0.6、-0.2、$\beta=1$ なら差0.8、損失は約0.371。別個の報酬ネットワークとオンライン方策生成を用いない形式が可能となる。

## 限界

固定データの選好品質、応答長、参照方策の支持、選好モデルの仮定に依存する。DPOが全てのRLHF目的と等価であるわけではない。学習された選好と事実性を区別し、独立した評価で比較する。[RLHF](../rlhf-reward-model/rlhf-reward-model.md)、[言語基盤モデル](../language-foundation-models/language-foundation-models.md)を参照。

## 調査範囲

原理と例は独自解説。文献は既存の書誌または今回確認した公開書誌を利用した。全実験の精読・追試は未実施。
