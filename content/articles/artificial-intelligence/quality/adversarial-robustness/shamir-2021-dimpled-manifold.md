---
schema_version: 2
id: shamir-2021-dimpled-manifold
title: "The Dimpled Manifold Model of Adversarial Examples in Machine Learning"
summary: "微小な摂動で誤分類が起きる理由を分類境界の形成過程から説明する。 境界が多様体の近傍に形成されると、自然画像をほとんど変えずに境界を横断できるという幾何学的な説明候補になる。"
kind: work
domains: [artificial-intelligence, mathematics, information-security]
tags: [敵対的頑健性, 文献レビュー]
review:
  motivation: |-
    微小な摂動で誤分類が起きる理由を分類境界の形成過程から説明する。
  insight: |-
    学習初期に境界がデータ多様体に近づく過程と、標本付近で境界に局所的な凹凸が生じる過程を区別する。
  proposed_method: |-
    Dimpled Manifold Modelを提案し、低次元の合成データと高次元の自然画像で境界の挙動を検討する。
  validation: |-
    著者は二段階の境界形成、多様体内外の摂動の差、敵対的学習による凹凸の深まりを支持する実験を報告する。
  findings: |-
    境界が多様体の近傍に形成されると、自然画像をほとんど変えずに境界を横断できるという幾何学的な説明候補になる。
  limitations: |-
    概念モデルであり、任意のネットワークで二段階過程が成立する保証ではない。多様体の推定、境界の可視化、実験数値は本文未照合。
reviewed_works: [shamir2021dimpled-manifold]
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 背景と読み方

[@shamir2021dimpled-manifold]。微小な摂動で誤分類が起きる理由を分類境界の形成過程から説明する。 学習初期に境界がデータ多様体に近づく過程と、標本付近で境界に局所的な凹凸が生じる過程を区別する。

## 原理と具体例

細い曲線に沿って標本が分布する平面を想定する。標本のすぐ外側に分類境界が沿うなら、法線方向への短い移動でクラスが変化しても、曲線に沿う移動とは異なる。これはモデルの幾何学的直感を示す例である。

## 検証結果の解釈と関連知識

[Xiao et al. (2022)](xiao-2022-on-manifold-adversarial-robustness.md)および[Persistent Classification](bell-2025-persistent-classification.md)と比較する。境界形成の時間的観測と代替説明を精査する。

## 根拠・検証範囲

[原典・抄録](https://arxiv.org/abs/2106.10151v2)。2026-12-12にarXiv v2抄録を確認した初稿。未確認の数値・条件・証明は確定した知識として扱わない。独立再現は未実施。抄録全文・翻訳・原著図表の転載は行わず、独自要約と原典リンクを用いる（転載許諾未確認）。
