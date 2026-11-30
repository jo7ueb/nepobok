---
schema_version: 2
id: video-spatiotemporal-learning
title: "動画理解と時空間Attention"
summary: "動画の時間・空間構造と計算量を、3D畳み込みと時空間Attentionから理解する。"
kind: method
domains: [artificial-intelligence, mathematics]
method:
  problem: |-
    動画の空間構造と時間的な変化を同時に学ぶ。
  principle: |-
    3D畳み込みや全時空間・分離Attentionでフレーム間とパッチ間の関係を計算する。
  applicability: |-
    フレーム間隔、パッチ、時間長、計算予算、必要な時空間情報を選ぶ。
  limitations: |-
    長期記憶、動き・カメラ変化・音声同期、計算量に依存する。分離Attentionは厳密な同一計算の高速化ではない。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

動画は $T$ 枚のフレームの系列であり、各フレームに $N$ 個のパッチがあると総トークン数は $TN$ となる。全トークン間の密なAttentionのスコア数は $(TN)^2$。空間内と時間方向を分けて計算すれば概ね $TN^2+NT^2$ となる。例えば $T=8,N=196$ なら全体は2,458,624要素、分離形式は319,872要素となる（ヘッド等を除く）。異なるAttention構造は計算結果も異なり、単なる厳密計算の高速化ではない。

TimeSformerはフレーム内・フレーム間のAttentionを分ける設計を比較した [@bertasius2021timesformer]。3D CNNは時間方向にも局所的なカーネルを適用できる。動画認識・追跡・行動理解では時間順序や運動が意味を持つため、静止画分類とは評価が異なる。

## 限界

長い動画の記憶、フレーム間隔、カメラ移動、動作の速度差、音声との同期、計算予算が課題である。時間順序を変更した評価等により静止画の手掛かりだけで分類していないかを検証できる。[ViT](../vision-transformer/vision-transformer.md)、[音声表現](../speech-representation-learning/speech-representation-learning.md)、[マルチモーダル](../multimodal-learning/multimodal-learning.md)を参照。

## 調査範囲

原理と数値例は独自解説。文献は既存書誌または今回確認した公開書誌・抄録に基づく。原著の全実験条件・定理の精読と独立再現は未実施。
