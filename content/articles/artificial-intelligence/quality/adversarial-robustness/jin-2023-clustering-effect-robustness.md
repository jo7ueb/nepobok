---
schema_version: 2
id: jin-2023-clustering-effect-robustness
title: "Explaining Adversarial Robustness of Neural Networks from Clustering Effect Perspective"
summary: "出力損失を標的とする敵対的学習済みモデルが、中間層を標的とする攻撃に弱い場合があるのはなぜか。 内部表現の構造と攻撃で使う損失の関係を考える必要がある。"
kind: work
domains: [artificial-intelligence, mathematics, information-security]
tags: [敵対的頑健性, 文献レビュー]
review:
  motivation: |-
    出力損失を標的とする敵対的学習済みモデルが、中間層を標的とする攻撃に弱い場合があるのはなぜか。
  insight: |-
    同一クラスの中間表現がまとまる性質をClustering Effectとして捉える。
  proposed_method: |-
    中間層攻撃と出力層攻撃を比較し、情報ボトルネック理論との対応と探索範囲を拡張するSATを提案する。
  validation: |-
    著者は中間層攻撃が頑健モデルのクラスタリングを崩すこと、SATが両種類の攻撃への耐性を改善することを報告する。理論的境界も提案する。
  findings: |-
    内部表現の構造と攻撃で使う損失の関係を考える必要がある。
  limitations: |-
    クラスタリングの尺度・情報ボトルネックの仮定・証明範囲・攻撃制約・数値は未照合。特徴距離だけで頑健性は保証されない。
reviewed_works: [jin2023clustering-effect]
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 背景と読み方

[@jin2023clustering-effect]。出力損失を標的とする敵対的学習済みモデルが、中間層を標的とする攻撃に弱い場合があるのはなぜか。 同一クラスの中間表現がまとまる性質をClustering Effectとして捉える。

## 原理と具体例

同じクラスの特徴が中心に集まっていても、異なるクラスの中心と重なっていれば分類は困難である。クラス内距離、クラス間距離、摂動に伴う移動方向、分類器の境界は別々に考える。

## 検証結果の解釈と関連知識

[Liu et al. (2021)](liu-2021-adversarial-noise-propagation.md)の内部層介入と関連する。原著の§3以降・SATの保証・評価表を追確認する。

## 根拠・検証範囲

[原典・抄録](https://doi.org/10.1109/ICCV51070.2023.00417)。2026-12-12に会議抄録・CVF本文検索抜粋（pp.1,3,4）を確認した初稿。未確認の数値・条件・証明は確定した知識として扱わない。独立再現は未実施。抄録全文・翻訳・原著図表の転載は行わず、独自要約と原典リンクを用いる（転載許諾未確認）。
