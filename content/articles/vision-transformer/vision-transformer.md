---
schema_version: 2
id: vision-transformer
title: "Vision Transformer（ViT）"
summary: "画像のパッチ化と位置情報、自己Attentionの計算規模を理解する。"
kind: method
domains: [artificial-intelligence, mathematics]
method:
  problem: |-
    画像を系列として処理し、パッチ間の関係を学ぶ。
  principle: |-
    画像を非重複パッチに分けて射影・位置埋め込みを加え、Transformerへ入力する。
  applicability: |-
    画像認識、大規模事前学習、パッチサイズ・解像度・位置表現の選択。
  limitations: |-
    密なAttentionはパッチ数の二乗に増え、少量データ・解像度転移・微細情報保持が課題。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

高さ $H$、幅 $W$、チャネル数 $C$ の画像を辺長 $P$ の非重複パッチへ分割する。割り切れる場合、パッチ数は $N=HW/P^2$。各パッチを $P^2C$ 次元のベクトルとして射影し、位置埋め込みを加える。ViTでは分類用トークンを付け、Transformerへ入力する [@dosovitskiy2021image]。

例えば224×224の画像と16×16のパッチでは196トークン、分類トークンを含め197。解像度を448×448にすると785トークンになる。同じ特徴次元で密な自己Attentionのスコア要素数は約16倍になる。パッチサイズは空間的粒度と演算資源の選択である。

## 系譜と比較

CNNは局所性と平行移動の同変性を構造に取り込む。ViTはパッチ間の離れた関係も直接計算できるが、局所的な性質や位置は学習・位置表現・構造の工夫に依存する。原著は大規模事前学習と下流画像分類を評価した。

## 限界

小データ、異なる解像度、位置埋め込みの補間、微細物体の情報保持、長系列コストが課題である。パッチ化だけで性能差を説明できない。[CNN](../convolutional-neural-networks/convolutional-neural-networks.md)、[Transformer](../attention-transformer/attention-transformer.md)、[画像分類の系譜](../cnn-resnet-vision-transformer/cnn-resnet-vision-transformer.md)を参照。

## 調査範囲

原理・例は独自の解説。参照文献は既存記事の書誌または今回確認した公開書誌・抄録に基づく。個別実験・定理の精読と追試は未実施。
