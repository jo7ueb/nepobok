---
schema_version: 2
id: qin-2019-adversarial-local-linearization
title: "Adversarial Robustness through Local Linearization"
summary: "弱い攻撃での訓練が強い攻撃にも耐えるモデルを作るには何が必要か。 局所線形性を促すことが勾配の不明瞭化を抑え、効率の良い学習に役立つ場合がある。"
kind: work
domains: [artificial-intelligence, mathematics, information-security]
tags: [敵対的頑健性, 文献レビュー]
review:
  motivation: |-
    弱い攻撃での訓練が強い攻撃にも耐えるモデルを作るには何が必要か。
  insight: |-
    入力近傍の損失の非線形性が攻撃の勾配を不正確にする可能性に注目する。
  proposed_method: |-
    損失の一次近似との差を抑える局所線形性正則化を導入する。
  validation: |-
    ImageNetのL∞半径4/255で強い非標的白箱攻撃下の精度47%を報告し、CIFAR-10の8/255でも当時の水準に達したとする。
  findings: |-
    局所線形性を促すことが勾配の不明瞭化を抑え、効率の良い学習に役立つ場合がある。
  limitations: |-
    一次近似の精度が高いことと分類境界が遠いことは別。攻撃条件、学習コスト、正則化の厳密な定義は未照合。
reviewed_works: [qin2019local-linearization]
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 背景と読み方

[@qin2019local-linearization]。弱い攻撃での訓練が強い攻撃にも耐えるモデルを作るには何が必要か。 入力近傍の損失の非線形性が攻撃の勾配を不正確にする可能性に注目する。

## 原理と具体例

損失Lの一次近似はL(x)+∇L(x)·δであり、残差が大きければその勾配に沿う単一ステップは有限の摂動に対して適切でないことがある。これは損失の近似であって、ReLUの活性化状態やロジットの一次近似と同一ではない。

## 検証結果の解釈と関連知識

[Roth et al. (2020)](roth-2020-operator-norm-regularization.md)はロジットのヤコビアンを扱う。両者の正則化対象と攻撃評価を区別する。

## 根拠・検証範囲

[原典・抄録](https://arxiv.org/abs/1907.02610v2)。2026-12-12にarXiv v2抄録を確認した初稿。未確認の数値・条件・証明は確定した知識として扱わない。独立再現は未実施。抄録全文・翻訳・原著図表の転載は行わず、独自要約と原典リンクを用いる（転載許諾未確認）。
