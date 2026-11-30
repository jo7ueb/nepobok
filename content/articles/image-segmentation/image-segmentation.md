---
schema_version: 2
id: image-segmentation
title: "画像セグメンテーションとU-Net"
summary: "画素単位の予測と空間解像度の復元、Dice・IoU評価を整理する。"
kind: method
domains: [artificial-intelligence, mathematics]
method:
  problem: |-
    画像内の各画素を分類し、必要に応じ個体を区別する。
  principle: |-
    縮小経路で文脈を集約し、拡大経路と対応する特徴により空間解像度を復元する。
  applicability: |-
    画素アノテーションを利用するsemantic/instance segmentation。Dice・IoU等で評価する。
  limitations: |-
    境界精度、クラス不均衡、アノテーション差、分布変化。臨床安全性とは別。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 問題設定

Semantic Segmentationは各画素をクラス分類し、Instance Segmentationは同クラスの異なる個体も区別する。画像分類は画像単位の出力なので要求が異なる。

## 原理

画素 $i$ の正解ラベルを $y_i$、予測確率を $p_{ic}$ とすると、画素単位の交差エントロピーは $-\sum_i\log p_{i,y_i}$ である。U-Netは縮小経路で文脈を集約し、拡大経路で解像度を復元する。縮小側の特徴を対応する拡大側へ渡すことで位置情報を利用する [@ronneberger2015unet]。低解像度だけから失われた詳細を必ず復元できるわけではない。

二値マスク $A,B$ のDice係数は $2|A\cap B|/(|A|+|B|)$。IoUは $|A\cap B|/|A\cup B|$。両方の面積が10、重なり6ならDiceは0.6、IoUは約0.429。空集合同士の扱いは評価規約で定義する。背景が多い課題では画素精度だけで比較すると小領域の失敗を見落とす。

## 限界

境界精度、クラス不均衡、アノテーション間の不一致、解像度、分布変化を評価する。医用画像における精度と臨床安全性は別である。[CNN](../convolutional-neural-networks/convolutional-neural-networks.md)、[物体検出](../object-detection/object-detection.md)、[品質保証](../ml-quality-assurance/ml-quality-assurance.md)を参照。

## 調査範囲

原理・例は独自の解説。参照文献は既存記事の書誌または今回確認した公開書誌・抄録に基づく。個別実験・定理の精読と追試は未実施。
