---
schema_version: 2
id: self-distillation-byol
title: "自己蒸留とBYOL"
summary: "負例に依存しない二つのネットワーク間の予測学習を解説する。"
kind: method
domains: [artificial-intelligence, mathematics]
method:
  problem: |-
    明示的な負例を使わず有用な表現を学ぶ。
  principle: |-
    異なるビューからonlineの予測をtarget表現に合わせ、targetを移動平均で更新する。
  applicability: |-
    意味を保持する拡張、online・target構成と線形プローブ等の評価。
  limitations: |-
    低い学習損失だけでは表現崩壊の回避・転移性能を保証しない。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

BYOLはonline networkとtarget networkの二系統を持つ [@grill2020bootstrap]。同一画像の異なる拡張を入力し、onlineの予測ヘッド出力 $q_\theta(z_\theta)$ とtargetの表現 $z_\xi$ の正規化ベクトル間の二乗距離を小さくする。両者を単位長とすれば二乗距離は $2-2\cos\angle$ である。例えばcos類似度0.8なら損失0.4になる。

target側にはこの損失の勾配を伝播せず、onlineの重みの指数移動平均

$$
\xi\leftarrow \tau\xi+(1-\tau)\theta
$$

で更新する。$\tau$ は更新の平滑化係数。正例の役割を入れ替えた損失も使用する。定数表現でも距離が0となるため、目的関数だけから非崩壊を保証できない。予測ヘッド、stop-gradient、正規化、更新ダイナミクスの組合せが重要な研究対象である。

## 評価

線形プローブ、fine-tuning、特徴の分散やランクを測り、単に訓練損失が小さいことを学習成功とみなさない。教師が固定である通常の知識蒸留とも区別する。[対照学習](../contrastive-learning/contrastive-learning.md)、[自己教師あり学習の比較](../self-supervised-contrastive-learning/self-supervised-contrastive-learning.md)を参照。

## 調査範囲

原理と例は独自解説。文献は既存の書誌または今回確認した公開書誌を利用した。全実験の精読・追試は未実施。
