---
schema_version: 2
id: jiang-2023-activation-path-robustness
title: "On Explaining Neural Network Robustness with Activation Path"
summary: "区分線形活性化を用いるネットワークの計算経路は敵対的脆弱性をどう説明するか。 活性化状態に基づく経路分解による頑健性の説明には既存研究がある。"
kind: work
domains: [artificial-intelligence, mathematics, information-security]
tags: [敵対的頑健性, 文献レビュー]
review:
  motivation: |-
    区分線形活性化を用いるネットワークの計算経路は敵対的脆弱性をどう説明するか。
  insight: |-
    入力変更で活性化状態が変わる経路と変わらない経路を区別する。
  proposed_method: |-
    計算グラフをfixed pathとfloat pathに分解して敵対的サンプルの生成への役割を調べる。
  validation: |-
    会議版の公開抜粋で経路分解の提案を確認した。厳密な分解式、実験条件、脆弱性の分類結果は本文取得後に検証する。
  findings: |-
    活性化状態に基づく経路分解による頑健性の説明には既存研究がある。
  limitations: |-
    区分線形活性化への依存、経路の定義と比較対象の妥当性が重要。本文未取得のため結果の一般化や定量的主張はしない。
reviewed_works: [jiang2023activation-path]
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 背景と読み方

[@jiang2023activation-path]。区分線形活性化を用いるネットワークの計算経路は敵対的脆弱性をどう説明するか。 入力変更で活性化状態が変わる経路と変わらない経路を区別する。

## 原理と具体例

入力前後で同一のアフィン写像が使われる場合でも出力は変化し得る。写像が切り替わることによる変化と、同じ写像内での入力変化を区別することが数学的な出発点になるが、この説明は著者の経路分解の厳密な再現ではない。

## 検証結果の解釈と関連知識

[Roth et al. (2020)](roth-2020-operator-norm-regularization.md)と[Croce et al. (2019)](croce-2019-linear-regions.md)を参照。原著を取得してfixed/floatの式と分類上の効果を確認する。

## 根拠・検証範囲

[原典・抄録](https://openreview.net/pdf?id=piIsx-G3Gux)。2026-12-12に会議版検索抜粋・DBLP書誌（OpenReview本文取得は認証画面で不可）を確認した初稿。未確認の数値・条件・証明は確定した知識として扱わない。独立再現は未実施。抄録全文・翻訳・原著図表の転載は行わず、独自要約と原典リンクを用いる（転載許諾未確認）。
