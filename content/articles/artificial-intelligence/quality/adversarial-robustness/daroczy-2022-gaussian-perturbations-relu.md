---
schema_version: 2
id: daroczy-2022-gaussian-perturbations-relu
title: "Gaussian Perturbations in ReLU Networks and the Arrangement of Activation Regions"
summary: "学習時の勾配更新が小さな変化に対してどれだけ安定か。 活性化領域の幾何は学習更新の安定性や汎化を記述する一つの観点となる。"
kind: work
domains: [artificial-intelligence, mathematics, information-security]
tags: [敵対的頑健性, 文献レビュー]
review:
  motivation: |-
    学習時の勾配更新が小さな変化に対してどれだけ安定か。
  insight: |-
    パラメータ空間に関わる接空間の感度を、入力空間の活性化領域の配置と結び付ける。
  proposed_method: |-
    全結合ReLU MLPでtangent sensitivityを定義し、重み・入力出力経路・活性化パターンに関する上界と経験的指標を導く。
  validation: |-
    CIFAR-10で指標と汎化差の関連を評価する。表1の経験的感度に基づくテスト精度推定のMAEは0.011、層別対数ノルム指標では0.0092。
  findings: |-
    活性化領域の幾何は学習更新の安定性や汎化を記述する一つの観点となる。
  limitations: |-
    接空間における感度は入力への敵対的最悪摂動の感度と同一ではない。上界の導出と推定手順は未精査。
reviewed_works: [daroczy2022gaussian]
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 背景と読み方

[@daroczy2022gaussian]。学習時の勾配更新が小さな変化に対してどれだけ安定か。 パラメータ空間に関わる接空間の感度を、入力空間の活性化領域の配置と結び付ける。

## 原理と具体例

ReLUのオン・オフが同じ入力集合を活性化領域と呼ぶ。一方で活性化パターンが変わっても全体の写像が同じアフィン関数になる可能性があり、活性化領域と異なるアフィン写像の数を同一視しない。

## 検証結果の解釈と関連知識

[Croce et al. (2019)](croce-2019-linear-regions.md)とは目的が異なる。§3.2–3.4の定義・上界と§4の実験条件を精査する。

## 根拠・検証範囲

[原典・抄録](https://doi.org/10.3390/math10071123)。2026-12-12に出版社本文、導入・活性化領域の定義・表1を確認した初稿。未確認の数値・条件・証明は確定した知識として扱わない。独立再現は未実施。抄録全文・翻訳・原著図表の転載は行わず、独自要約と原典リンクを用いる（転載許諾未確認）。
