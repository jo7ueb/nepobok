---
schema_version: 2
id: bell-2025-persistent-classification
title: "Persistent Classification: Understanding Adversarial Attacks by Studying Decision Boundary Dynamics"
summary: "最寄りの分類境界への距離だけでは局所的な分類の安定性を十分に説明できないのではないか。 同じ最短境界距離でも、周囲の分類領域の形状が異なれば確率的な分類安定性は異なる。"
kind: work
domains: [artificial-intelligence, mathematics, information-security]
tags: [敵対的頑健性, 文献レビュー]
review:
  motivation: |-
    最寄りの分類境界への距離だけでは局所的な分類の安定性を十分に説明できないのではないか。
  insight: |-
    周辺点を確率的にサンプリングし、元と同じ分類になる確率から局所的な持続性を捉える。
  proposed_method: |-
    ガウス近傍での分類一致確率に基づく安定性とpersistenceを定義し、自然点と敵対的点を結ぶ補間や境界への入射角を解析する。
  validation: |-
    MNIST・ImageNetで敵対的点の持続性が自然点より低い傾向を報告する。多様体整合勾配を用いた学習で頑健性改善も報告する。
  findings: |-
    同じ最短境界距離でも、周囲の分類領域の形状が異なれば確率的な分類安定性は異なる。
  limitations: |-
    ガウス摂動の確率と敵対的最悪摂動に対する保証は異なる。サンプル数、閾値、経路、攻撃設定・効果量を追確認する必要がある。
reviewed_works: [bell2025persistent-classification]
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 背景と読み方

[@bell2025persistent-classification]。最寄りの分類境界への距離だけでは局所的な分類の安定性を十分に説明できないのではないか。 周辺点を確率的にサンプリングし、元と同じ分類になる確率から局所的な持続性を捉える。

## 原理と具体例

固定した点xの予測と一致する確率をP(f(x+σZ)=f(x))、Zを標準ガウスとする。この確率が一定以上になるσを調べる発想であり、半径内の全点が同じクラスになるという認証とは区別する。

## 検証結果の解釈と関連知識

[Srinivas et al. (2023)](srinivas-2023-perceptually-aligned-gradients.md)の多様体整合性との関連を確認する。原著§3以降の定義・補間測定・数値は未精査。

## 根拠・検証範囲

[原典・抄録](https://doi.org/10.1002/sam.11716)。2026-12-12に出版社本文抄録・§1・§1.1を確認した初稿。未確認の数値・条件・証明は確定した知識として扱わない。独立再現は未実施。抄録全文・翻訳・原著図表の転載は行わず、独自要約と原典リンクを用いる（転載許諾未確認）。
