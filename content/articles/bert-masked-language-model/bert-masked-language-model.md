---
schema_version: 2
id: bert-masked-language-model
title: "BERTと双方向言語表現"
summary: "マスク言語モデルの目的、encoder型Transformerと下流利用を理解する。"
kind: method
domains: [artificial-intelligence, mathematics]
method:
  problem: |-
    双方向文脈から言語表現を学習する。
  principle: |-
    encoder型Transformerで一部を破損した入力から元トークンを予測する。
  applicability: |-
    文分類や系列ラベリングのための事前学習表現の利用。
  limitations: |-
    マスク条件付き分布が一貫した同時確率を与えるとは限らず、下流入力とのずれもある。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

BERTは双方向の自己Attentionを使うencoder型Transformerを事前学習する [@devlin2019bert]。入力系列 $x$ の一部 $M$ をマスクし、$\sum_{i\in M}-\log p_\theta(x_i\mid\tilde x)$ を小さくする。$\tilde x$ は破損入力であり、対象位置の元トークンがそのまま利用できるとは限らない。原著の事前学習はNext Sentence Predictionも含む。

例えば「猫が [MASK] を飲む」の両側の文脈から「水」などを予測する。双方向Attentionは左から右への自己回帰生成とは異なる。文分類では分類用表現にヘッドを接続し、系列ラベリングでは各トークンの表現を使える。

## 限界

マスク予測の各条件付き分布から一貫した同時確率が直ちに得られるわけではない。事前学習時のマスクと下流時の自然入力の差、最大系列長、データの偏り、下流fine-tuningを評価する。BERTの学習目的とTransformer構造は独立した設計軸である。[マスク予測](../masked-modeling/masked-modeling.md)、[言語基盤モデル](../language-foundation-models/language-foundation-models.md)を参照。

## 調査範囲

原理と例は独自解説。文献は既存の書誌または今回確認した公開書誌を利用した。全実験の精読・追試は未実施。
