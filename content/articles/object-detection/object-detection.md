---
schema_version: 2
id: object-detection
title: 物体検出の原理・YOLO・DETR
summary: 画像全体の分類と異なる集合予測問題として物体検出を捉え、位置とクラスの学習・評価を理解する。
kind: survey
domains: [artificial-intelligence]
tags: [Object Detection, YOLO, DETR, IoU]
survey:
  question: |-
    画像中の複数物体の位置・クラスをどう予測するか。
  scope: |-
    集合予測としての物体検出、YOLOとDETR、IoU・APの評価。
  organizing_principle: |-
    出力集合の対応付け、位置・クラスの推定、見逃しと誤検出を比較する。
  synthesis: |-
    単一ネットワークでの予測とTransformerによる集合予測は異なる構成である。
  limitations: |-
    IoU閾値、クラス平均、信頼度等の評価条件に依存する。
  open_questions: |-
    見逃し・誤検出と実時間制約を考慮した同条件比較。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 概説

画像分類は画像にラベルを付与する。物体検出は複数の物体の位置とクラスを推定する。出力の個数が変わり、物体の順序は一般に意味を持たない。YOLOは一度のネットワーク評価で位置とクラスを予測する方法を提案し、DETRはTransformerを利用する集合予測として定式化した。

## 原理

### 位置とクラス

検出器の出力を集合 $\{(b_i,c_i,p_i)\}$ と書く。$b_i$ は矩形領域、$c_i$ はクラス、$p_i$ は信頼度である。位置の評価にはIoU（Intersection over Union）を利用できる。

$$
\operatorname{IoU}(b,\hat b)=\frac{|b\cap\hat b|}{|b\cup\hat b|}
$$

$|b|$ は面積であり、矩形の和集合が正の面積を持つとする。面積10の二つの矩形が6だけ重なればIoUは $6/(10+10-6)\simeq0.429$ となる。クラスが正しいことと位置が正確なことは別である。

YOLO原著は画像を格子に分け、一つのネットワークで矩形とクラス等を予測する [@redmon2016yolo]。同じ物体に複数の候補が対応する場合、Non-Maximum Suppression（NMS）で高スコア候補を残し、重複する低スコア候補を抑制する方法がある。重なって存在する別々の物体を誤って抑制する可能性もある。後続YOLOの設計を原型と同一視しない。

### 集合予測

予測候補 $\hat y_i$ と正解物体 $y_j$ の対応を一対一の割当て $\sigma$ で表す。概念的には

$$
\min_\sigma\sum_{j=1}^m C(y_j,\hat y_{\sigma(j)})
$$

を解き、対応した予測の分類・位置誤差と、対応しない予測の「物体なし」の誤差を学習する。$m$ は正解物体数、$C$ は対応のコストである。DETRはTransformer、object query、二部マッチングを使って集合として検出を学ぶ [@carion2020detr]。原型はCNNによる特徴抽出も利用するため、CNNとTransformerは排他的でない。

## 評価と限界

検出では正答候補だけでなく見逃しと誤検出を評価する。Precisionは検出結果のうち正しい割合、Recallは正解物体のうち検出できた割合である。APは信頼度の閾値を変えたPrecision-Recallの関係を集約する指標であり、IoU閾値やクラスごとの平均方法を明示する必要がある。

高いAPがリアルタイム制御への適合を保証するわけではない。小さな物体、遮蔽、未知クラス、計算遅延、分布変化が研究課題である。R-CNN系、セマンティック／インスタンスセグメンテーション、後続のYOLOとDETRの詳細は次の精査対象とする。

## 関連知識

- [CNN・ResNet・ViT](../cnn-resnet-vision-transformer/cnn-resnet-vision-transformer.md)
- [AttentionとTransformer](../attention-transformer/attention-transformer.md)
- [フィジカルAI](../physical-ai-world-models/physical-ai-world-models.md)
- [セグメンテーション・U-Net](../image-segmentation/image-segmentation.md)

## 調査範囲

初稿（2026-11-28）。原理・具体例は独自の解説である。代表文献の公開書誌・抄録は一部照合したが、既存登録を含む全件の独立照合、本文・定量結果の精査、独立再現は未完了。
