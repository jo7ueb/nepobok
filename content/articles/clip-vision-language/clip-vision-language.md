---
schema_version: 2
id: clip-vision-language
title: "CLIPと画像言語の対照事前学習"
summary: "異種モダリティの埋め込みとzero-shot分類の仕組みを理解する。"
kind: method
domains: [artificial-intelligence, mathematics]
method:
  problem: |-
    画像とテキストの表現を共通空間で対応付ける。
  principle: |-
    画像・文エンコーダの正規化表現を、ペアの双方向対照目的で学習する。
  applicability: |-
    テキストのクラス記述を利用したzero-shot分類、画像検索、転移。
  limitations: |-
    記述・プロンプトの偏り、空間関係、複数対象や属性の組合せに弱さがあり得る。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

画像と対応テキストのペア $(x_i,t_i)$ を画像エンコーダ $f$、文エンコーダ $g$ に通し、単位ベクトルへ正規化する。類似度行列 $S_{ij}=f(x_i)^\top g(t_j)/\tau$ を作り、行・列それぞれで正しいペアを分類する交差エントロピーを計算する [@radford2021clip]。画像とテキストの双方向に対応を学ぶ。

推論時にクラス名を「〜の写真」などのテキストにして埋め込めば、画像との類似度の最大のクラスを選べる。例えば犬・猫のテキストに対する類似度0.7、0.3なら犬を選ぶ。これは推論時に新クラス用の分類ヘッドを学習しない方式である。

## 限界

テキスト記述の偏り、プロンプト、画像内の複数対象、空間関係、属性の組合せに弱さが現れる場合がある。画像・言語の全内容の同一性を学ぶとは限らない。画像検索、zero-shot分類、VLMへの転移を別々に評価する。[対照学習](../contrastive-learning/contrastive-learning.md)、[マルチモーダル](../multimodal-learning/multimodal-learning.md)を参照。

## 調査範囲

原理と例は独自解説。文献は既存の書誌または今回確認した公開書誌を利用した。全実験の精読・追試は未実施。
