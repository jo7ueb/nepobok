---
schema_version: 2
id: cagatan-2025-discriminative-ssl-robustness
title: "Adversarial Robustness of Discriminative Self-Supervised Learning in Vision"
summary: "自己教師ありの識別的事前学習は下流タスクの攻撃耐性を改善するか。 自己教師あり学習の効果は学習方式やタスクに依存し、一律の構造効果として説明できない。"
kind: work
domains: [artificial-intelligence, mathematics, information-security]
tags: [敵対的頑健性, 文献レビュー]
review:
  motivation: |-
    自己教師ありの識別的事前学習は下流タスクの攻撃耐性を改善するか。
  insight: |-
    学習方法、モデル構造、下流適応を別々に評価する。
  proposed_method: |-
    7つの識別的自己教師ありモデルと教師ありモデルを、分類・転移・セグメンテーション・検出で比較する。
  validation: |-
    著者は分類で自己教師ありモデルが概して強い傾向と、MoCoV3の良好な結果を報告する。一方、構造による影響は方法ごとに異なる。
  findings: |-
    自己教師あり学習の効果は学習方式やタスクに依存し、一律の構造効果として説明できない。
  limitations: |-
    各比較の事前学習データ、計算量、攻撃設定、表現距離の統計量を未照合。自己教師あり学習一般の保証ではない。
reviewed_works: [cagatan2025discriminative-ssl]
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 背景と読み方

[@cagatan2025discriminative-ssl]。自己教師ありの識別的事前学習は下流タスクの攻撃耐性を改善するか。 学習方法、モデル構造、下流適応を別々に評価する。

## 原理と具体例

事前学習済みエンコーダを固定して評価した場合と、下流タスクで全層を更新した場合では、得られる頑健性は異なり得る。分類性能とセグメンテーション性能の指標も同一ではないため、比較を一つの精度に還元しない。

## 検証結果の解釈と関連知識

[敵対的自己教師あり事前学習](adversarial-self-supervised-pretraining.md)を参照。原著の層別・タスク別の実験表と補遺を確認する必要がある。

## 根拠・検証範囲

[原典・抄録](https://doi.org/10.1109/ICCV51701.2025.00223)。2026-12-12にCVF会議版PDF検索抜粋（pp.1,2,7,8）とDBLP書誌。PDF全体取得不可を確認した初稿。未確認の数値・条件・証明は確定した知識として扱わない。独立再現は未実施。抄録全文・翻訳・原著図表の転載は行わず、独自要約と原典リンクを用いる（転載許諾未確認）。
