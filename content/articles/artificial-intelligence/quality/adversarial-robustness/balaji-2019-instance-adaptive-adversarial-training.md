---
schema_version: 2
id: balaji-2019-instance-adaptive-adversarial-training
title: "Instance adaptive adversarial training: Improved accuracy tradeoffs in neural nets"
summary: "一律の敵対的摂動半径が通常精度を損なう理由を検討する。 摂動集合を定める方式自体が精度と頑健性の関係に影響する。"
kind: work
domains: [artificial-intelligence, mathematics, information-security]
tags: [敵対的頑健性, 文献レビュー]
review:
  motivation: |-
    一律の敵対的摂動半径が通常精度を損なう理由を検討する。
  insight: |-
    各サンプルが分類境界から離れている距離は同じでないため、同一の半径が適切とは限らない。
  proposed_method: |-
    サンプルごとに摂動半径を適応させる学習方法を提案する。
  validation: |-
    CIFAR-10、CIFAR-100、ImageNetで通常精度が改善し頑健性の低下が小さいと著者は報告する。半径更新・数値・攻撃条件は未照合。
  findings: |-
    摂動集合を定める方式自体が精度と頑健性の関係に影響する。
  limitations: |-
    学習済みモデルの境界距離と真の意味的境界は一致しない。評価半径を揃えない比較にも注意が必要。
reviewed_works: [balaji2019instance-adaptive]
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 背景と読み方

[@balaji2019instance-adaptive]。一律の敵対的摂動半径が通常精度を損なう理由を検討する。 各サンプルが分類境界から離れている距離は同じでないため、同一の半径が適切とは限らない。

## 原理と具体例

異なるクラスの標本間の距離が2で、双方に半径1.5の不変性を要求すると摂動集合が重なり得る。重複点に両ラベルを要求する矛盾は、最適化法を替えるだけでは解消できない。これは説明用の幾何例であり、本論文のデータ上で重複が証明されたという意味ではない。

## 検証結果の解釈と関連知識

[不変性と感度](tramer2020-invariance-sensitivity.md)を参照。半径更新のアルゴリズムと共通評価半径での結果を本文から追確認する。

## 根拠・検証範囲

[原典・抄録](https://arxiv.org/abs/1910.08051v1)。2026-12-12にarXiv v1抄録を確認した初稿。未確認の数値・条件・証明は確定した知識として扱わない。独立再現は未実施。抄録全文・翻訳・原著図表の転載は行わず、独自要約と原典リンクを用いる（転載許諾未確認）。
