---
schema_version: 2
id: xiao-2022-on-manifold-adversarial-robustness
title: "Understanding Adversarial Robustness Against On-manifold Adversarial Examples"
summary: "敵対的脆弱性がデータ多様体の外側だけに由来するという説明は十分か。 データ多様体内の方向にも脆弱性が残る可能性を扱う必要がある。"
kind: work
domains: [artificial-intelligence, mathematics, information-security]
tags: [敵対的頑健性, 文献レビュー]
review:
  motivation: |-
    敵対的脆弱性がデータ多様体の外側だけに由来するという説明は十分か。
  insight: |-
    多様体に沿う変化と外れる変化で攻撃耐性が異なる可能性を検討する。
  proposed_method: |-
    実データと合成データで多様体内の摂動を近似し、通常学習・敵対的学習を比較する。
  validation: |-
    著者は実データで多様体内近似攻撃の成功率が高く、合成設定では敵対的学習が外側の方向に重点を置くことを理論化したと報告する。
  findings: |-
    データ多様体内の方向にも脆弱性が残る可能性を扱う必要がある。
  limitations: |-
    真の多様体は未知で、近似方法に依存する。多様体内だから意味が不変という保証はない。
reviewed_works: [xiao2022on-manifold-robustness]
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 背景と読み方

[@xiao2022on-manifold-robustness]。敵対的脆弱性がデータ多様体の外側だけに由来するという説明は十分か。 多様体に沿う変化と外れる変化で攻撃耐性が異なる可能性を検討する。

## 原理と具体例

平面内の曲線上にデータがあると仮定すると、曲線の接線方向は局所的な多様体内方向の近似であり、法線方向は外側の近似である。有限距離では曲率の影響があるため、この直交分解と実際の多様体上の経路は同じではない。

## 検証結果の解釈と関連知識

[敵対的サンプルの発生原理](adversarial-example-origins.md)を参照。近似手法、定理の仮定、査読掲載版と数値を追確認する。

## 根拠・検証範囲

[原典・抄録](https://arxiv.org/abs/2210.00430v1)。2026-12-12にarXiv v1抄録（掲載版未照合）を確認した初稿。未確認の数値・条件・証明は確定した知識として扱わない。独立再現は未実施。抄録全文・翻訳・原著図表の転載は行わず、独自要約と原典リンクを用いる（転載許諾未確認）。
