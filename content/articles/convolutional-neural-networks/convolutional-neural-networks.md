---
schema_version: 2
id: convolutional-neural-networks
title: "CNNと受容野"
summary: "局所結合と重み共有の原理、受容野・計算量を理解する。"
kind: method
domains: [artificial-intelligence, mathematics]
method:
  problem: |-
    画像の局所構造を再利用可能な特徴として処理する。
  principle: |-
    同じカーネルで各空間位置の局所領域を演算し、重みを共有する。
  applicability: |-
    画像など局所性を持つデータ。受容野・stride・padding・計算量を考慮する。
  limitations: |-
    同変性は分類不変性と異なり、境界・stride等で破れ得る。理論受容野と実効受容野も異なる。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

画像 $x_{h,w,c}$ を入力とし、出力チャネル $o$ のカーネル $W_{i,j,c,o}$ に対して

$$
y_{h,w,o}=b_o+\sum_{i,j,c} W_{i,j,c,o}x_{h+i,w+j,c}
$$

を計算する。一般的な深層学習実装での「畳み込み」は厳密には相互相関である。同じ重みを各空間位置で使うため、境界条件を除いて平行移動に対する同変性を持つ。分類結果が平行移動に不変になることとは異なる。

カーネル3×3、入力32チャネル、出力64チャネルでは重みは18,432個（バイアス除く）。カーネルの位置を変えても同じ重みを使用する。stride 1・dilation 1の3×3を二層重ねると受容野は5×5、三層なら7×7となる。一般の受容野 $r_l$ は $r_l=r_{l-1}+(k_l-1)d_lj_{l-1}$、位置間隔 $j_l=j_{l-1}s_l$ で計算できる。$k_l,d_l,s_l$ はカーネル、dilation、strideである。

## 系譜

AlexNetはGPU、大規模画像データ、整流型活性化、データ拡張等を組み合わせた [@krizhevsky2012imagenet]。VGGは小さなカーネルを重ねた深層化を検討した [@simonyan2015vgg]。ResNetは恒等経路を組み込んだ。実効受容野と理論受容野は一致しないことがあり、padding・strideで同変性が破れる場合もある。[残差接続](../residual-learning/residual-learning.md)、[CNN・ViTの比較](../cnn-resnet-vision-transformer/cnn-resnet-vision-transformer.md)を参照。

## 調査範囲

原理・例は独自の解説。参照文献は既存記事の書誌または今回確認した公開書誌・抄録に基づく。個別実験・定理の精読と追試は未実施。
