---
schema_version: 2
id: wei-2025-cross-class-features-adversarial-training
title: "Identifying and Understanding Cross-Class Features in Adversarial Training"
summary: "なぜ敵対的学習の後半で訓練頑健損失が下がる一方、テスト頑健精度が悪化するのか。 初期に増えた共有特徴への依存が頑健過学習時に低下するという観測を、one-hotの損失が競合クラススコアを下げる要求と結び付ける。"
kind: work
domains: [artificial-intelligence, mathematics, information-security]
tags: [敵対的頑健性, 文献レビュー]
review:
  motivation: |-
    なぜ敵対的学習の後半で訓練頑健損失が下がる一方、テスト頑健精度が悪化するのか。
  insight: |-
    複数クラスの識別に共通して役立つ情報と、特定クラスだけに役立つ情報を区別する。
  proposed_method: |-
    最終線形層の重みと特徴値の積をクラス別に集計し、クラス間のコサイン類似度の正成分の総和CASを測定する。合成データによる理論とsoft label学習を比較する。
  validation: |-
    arXiv v1図2、CIFAR-10 PreActResNet-18でepoch70/108/200の頑健精度は42.6/47.8/42.5%、CASは18.2/25.6/9.0。図3の知識蒸留併用では最良と最終で48.1/46.2%、CAS25.7/24.1。
  findings: |-
    初期に増えた共有特徴への依存が頑健過学習時に低下するという観測を、one-hotの損失が競合クラススコアを下げる要求と結び付ける。
  limitations: |-
    寄与のコサインは表現の座標や最終分類器に依存する代理指標。相関は一般的な因果証明ではなく、理論の合成分布の仮定と評価攻撃を追確認する必要がある。
reviewed_works: [wei2025cross-class-features]
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 背景と読み方

[@wei2025cross-class-features]。なぜ敵対的学習の後半で訓練頑健損失が下がる一方、テスト頑健精度が悪化するのか。 複数クラスの識別に共通して役立つ情報と、特定クラスだけに役立つ情報を区別する。

## 原理と具体例

自動車とトラックの双方にある車輪の情報は両者の識別には不十分でも、飛行機や鳥との識別には役立つ。one-hotの損失は正解以外のクラスのスコアも下げようとするため、共有情報と競合する可能性がある。原著はこの仮説をモデル内の寄与の類似性と関連付ける。

## 検証結果の解釈と関連知識

[Li & Li (2025)](adversarial-training-feature-learning-li-2025.md)は学習初期の頑健・非頑健特徴に着目する。両者の特徴分類は異なる。arXiv v1と会議書誌で第二著者表記が異なるため会議版の表記を採用し、[本文](https://arxiv.org/html/2506.05032v1)を併記する。

## 根拠・検証範囲

[原典・抄録](https://proceedings.mlr.press/v267/wei25b.html)。2026-12-12に会議書誌・arXiv v1本文 §1–3.2、式4–7、図2–3を確認した初稿。未確認の数値・条件・証明は確定した知識として扱わない。独立再現は未実施。抄録全文・翻訳・原著図表の転載は行わず、独自要約と原典リンクを用いる（転載許諾未確認）。
