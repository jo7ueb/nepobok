---
schema_version: 1
id: vision-transformer
title: "Vision Transformer（ViT）"
summary: "画像のパッチ化と位置情報、自己Attentionの計算規模を理解する。"
kind: method
domains: [artificial-intelligence, mathematics]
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

小データ、異なる解像度、位置埋め込みの補間、微細物体の情報保持、長系列コストが課題である。パッチ化だけで性能差を説明できない。[CNN](../convolutional-neural-networks/index.md)、[Transformer](../attention-transformer/index.md)、[画像分類の系譜](../cnn-resnet-vision-transformer/index.md)を参照。

## 調査範囲

原理・例は独自の解説。参照文献は既存記事の書誌または今回確認した公開書誌・抄録に基づく。個別実験・定理の精読と追試は未実施。
