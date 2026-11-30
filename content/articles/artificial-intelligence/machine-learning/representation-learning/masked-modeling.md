---
schema_version: 2
id: masked-modeling
title: "マスク予測とMasked Autoencoder"
summary: "入力の一部を隠して復元する自己教師あり学習を、言語と画像で比較する。"
kind: method
domains: [artificial-intelligence, mathematics]
method:
  problem: |-
    ラベルのない入力から再利用可能な表現を学ぶ。
  principle: |-
    一部を隠し、可視部分からトークンや画素を復元する。
  applicability: |-
    言語のBERT、画像のMAE等でマスク率・粒度・復元対象を選ぶ。
  limitations: |-
    復元精度は意味的な転移性能を保証せず、局所相関や構成に依存する。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

観測 $x$ の位置集合 $M$ を隠し、可視部分 $x_{\bar M}$ から隠された内容を予測する。言語なら離散トークンの負の対数尤度 $\sum_{i\in M}-\log p_\theta(x_i\mid x_{\bar M})$、画像なら画素等の再構成誤差を選べる。BERTはマスクされた言語の予測を利用した [@devlin2019bert]。MAEは画像パッチの多くを隠し、可視パッチのみをエンコーダへ通し、軽量デコーダで復元する [@he2022mae]。

例えば196パッチ中75%を隠せばエンコーダに入る可視パッチは49個である。密な自己Attentionのスコア要素は同じ条件なら約1/16となるが、モデル全体の演算が1/16になることは意味しない。

## 限界

マスク比率・粒度、復元対象、局所相関、エンコーダとデコーダの構成が学習される特徴に影響する。低レベルの復元精度が意味的な転移性能を保証しない。自己回帰とは利用できる文脈の方向と学習目的が異なる。[Autoencoder](autoencoder.md)、[ViT](../../neural-architectures/perception/vision-transformer.md)、[BERT](../../foundation-models/language/bert-masked-language-model.md)を参照。

## 調査範囲

原理と例は独自解説。文献は既存の書誌または今回確認した公開書誌を利用した。全実験の精読・追試は未実施。
