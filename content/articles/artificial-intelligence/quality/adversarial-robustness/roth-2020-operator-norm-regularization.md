---
schema_version: 2
id: roth-2020-operator-norm-regularization
title: "Adversarial Training is a Form of Data-dependent Operator Norm Regularization"
summary: "反復的な敵対的学習がどのような写像の感度を抑えるか。 データ点における最大感度を抑えるという観点で敵対的学習を理解できる。"
kind: work
domains: [artificial-intelligence, mathematics, information-security]
tags: [敵対的頑健性, 文献レビュー]
review:
  motivation: |-
    反復的な敵対的学習がどのような写像の感度を抑えるか。
  insight: |-
    ロジットの入力ヤコビアンの作用素ノルムと、摂動を求める反復法との関係を調べる。
  proposed_method: |-
    ロジット差のLqノルムを攻撃損失としたLp制約付き射影勾配上昇を、データ依存の作用素ノルム正則化と比較する。
  validation: |-
    定理の厳密な対応には摂動球が同じReLUセルに含まれること、内側更新のステップ幅の極限などの条件がある（付録7.8）。著者はヤコビアンのスペクトルや摂動方向、局所線形性、活性化状態について実験する。
  findings: |-
    データ点における最大感度を抑えるという観点で敵対的学習を理解できる。
  limitations: |-
    ロジット差ノルムを使う定理は一般の交差エントロピーによる敵対的学習の無条件な等価性ではない。セル横断時には厳密性を失う。実験図・数値は未照合。
reviewed_works: [roth2020operator-norm]
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 背景と読み方

[@roth2020operator-norm]。反復的な敵対的学習がどのような写像の感度を抑えるか。 ロジットの入力ヤコビアンの作用素ノルムと、摂動を求める反復法との関係を調べる。

## 原理と具体例

ヤコビアンJが一定なら、半径εのLp球上の出力変化のLqノルムの最大値はε||J||p→qとなる。p=q=2のときは最大特異値で決まる。これは局所アフィン条件での最大値の恒等式であり、実際の反復更新との等価性には別の条件が必要である。

## 検証結果の解釈と関連知識

[Croce et al. (2019)](croce-2019-linear-regions.md)は線形領域の広さにも注目する。付録7.8の証明と交差エントロピーの場合の§7.4、図2・4・5を追確認する。

## 根拠・検証範囲

[原典・抄録](https://arxiv.org/html/1906.01527v5)。2026-12-12にarXiv v5本文 §3、§4.3、表1、付録§7.8を確認した初稿。未確認の数値・条件・証明は確定した知識として扱わない。独立再現は未実施。抄録全文・翻訳・原著図表の転載は行わず、独自要約と原典リンクを用いる（転載許諾未確認）。
