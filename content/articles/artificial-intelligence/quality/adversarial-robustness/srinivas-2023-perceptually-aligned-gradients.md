---
schema_version: 2
id: srinivas-2023-perceptually-aligned-gradients
title: "Which Models have Perceptually-Aligned Gradients? An Explanation via Off-Manifold Robustness"
summary: "入力勾配が知覚と整合する機構を説明したい。 頑健性の大きさだけでなく方向の選択性が勾配整合性を説明する候補となる。"
kind: work
domains: [artificial-intelligence, mathematics, information-security]
tags: [敵対的頑健性, 文献レビュー]
review:
  motivation: |-
    入力勾配が知覚と整合する機構を説明したい。
  insight: |-
    多様体外に対する耐性が多様体内より高いことを鍵とする。
  proposed_method: |-
    勾配と多様体の関係を理論化し、生成モデルの勾配との類似度で知覚整合性を評価する。
  validation: |-
    著者はBayes最適モデルにおける性質を示し、勾配ノルム正則化、randomized smoothing、PGD敵対的学習を比較したと報告する。
  findings: |-
    頑健性の大きさだけでなく方向の選択性が勾配整合性を説明する候補となる。
  limitations: |-
    多様体・Bayes最適性の仮定と生成モデルによる代理評価に依存する。知覚整合性そのものを人間で直接測ったとは限らない。
reviewed_works: [srinivas2023off-manifold-gradients]
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 背景と読み方

[@srinivas2023off-manifold-gradients]。入力勾配が知覚と整合する機構を説明したい。 多様体外に対する耐性が多様体内より高いことを鍵とする。

## 原理と具体例

入力空間で勾配を接成分と法線成分に分けると、外側の変化への感度を下げても接成分までゼロにする必要はない。両成分を等しく縮める操作と、法線成分だけを縮める操作の違いを理解することが重要である。

## 検証結果の解釈と関連知識

[Ganz et al. (2023)](ganz-2023-perceptually-aligned-gradients.md)は整合性を学習時に促す介入を扱う。本研究の理論条件と三つの頑健性領域の定義は本文確認を要する。

## 根拠・検証範囲

[原典・抄録](https://proceedings.neurips.cc/paper_files/paper/2023/hash/42bbe2bfdbbfcadda643e8f89025716c-Abstract-Conference.html)。2026-12-12に公式掲載抄録を確認した初稿。未確認の数値・条件・証明は確定した知識として扱わない。独立再現は未実施。抄録全文・翻訳・原著図表の転載は行わず、独自要約と原典リンクを用いる（転載許諾未確認）。
