---
schema_version: 2
id: autoregressive-language-model
title: "自己回帰言語モデルとGPT"
summary: "次トークン予測と生成時の標本化・文脈内学習を理解する。"
kind: method
domains: [artificial-intelligence, mathematics]
method:
  problem: |-
    系列の確率をモデル化し、未知のトークンを生成する。
  principle: |-
    同時確率を過去トークンに条件付けた次トークン確率の積へ分解する。
  applicability: |-
    因果マスクによる学習と逐次生成、温度・top-k・top-pによる標本化。
  limitations: |-
    言語確率は真偽と異なる。tokenizer、汚染、文脈長、事後学習などの条件に依存する。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

系列 $x_{1:n}$ の確率を $p(x_{1:n})=\prod_t p_\theta(x_t\mid x_{<t})$ と分解する。訓練時は正解の過去トークンを条件に交差エントロピーを最小化する。因果マスク付きTransformerは各位置の損失を並列計算できるが、未知の生成トークンは一般に逐次決定する。

平均負の対数尤度 $L$ に対しperplexityは $e^L$ である。例えば各正解トークンの確率が0.25ならperplexityは4。異なるtokenizerによる値をそのまま比較しない。生成時の温度 $T$ はlogitを $T$ で割り、top-kやtop-pは候補集合を制限する。これらはモデル重みの学習ではない。

GPT-3は大規模自己回帰モデルの文脈内例示による課題適応を評価した [@brown2020language]。文脈内学習は推論入力に例を入れるもので、通常は重みを更新しない。

## 限界

言語の確率と真偽は別であり、生成の誤りが後続文脈を変えることもある。長文脈、学習データ汚染、tokenization、事後学習、推論計算を分けて評価する。[BERT](../bert-masked-language-model/bert-masked-language-model.md)、[基盤モデル](../language-foundation-models/language-foundation-models.md)、[RAG](../retrieval-augmented-generation/retrieval-augmented-generation.md)を参照。

## 調査範囲

原理と例は独自解説。文献は既存の書誌または今回確認した公開書誌を利用した。全実験の精読・追試は未実施。
