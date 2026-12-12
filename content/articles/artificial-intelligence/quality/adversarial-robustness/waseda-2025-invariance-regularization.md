---
schema_version: 2
id: waseda-2025-invariance-regularization
title: "Rethinking Invariance Regularization in Adversarial Training to Improve Robustness-Accuracy Trade-off"
summary: "敵対的学習に表現不変性を追加しても通常精度が低下する理由を調べる。 目的関数の競合と正規化統計の混在を区別することで、単に不変性の強さを調整する以外の改善方向が得られる。"
kind: work
domains: [artificial-intelligence, mathematics, information-security]
tags: [敵対的頑健性, 文献レビュー]
review:
  motivation: |-
    敵対的学習に表現不変性を追加しても通常精度が低下する理由を調べる。
  insight: |-
    分類目的と不変性目的の勾配競合、および通常入力と敵対的入力の分布差を分離する。
  proposed_method: |-
    ARATとしてstop-gradient・予測器を用いる非対称な不変性損失と分離BatchNormを導入する。
  validation: |-
    著者は各構成が対応する課題を緩和するアブレーションと複数条件での改善を報告する。数値・損失定義・設定は未照合。
  findings: |-
    目的関数の競合と正規化統計の混在を区別することで、単に不変性の強さを調整する以外の改善方向が得られる。
  limitations: |-
    BatchNormのないモデルへの効果は直接保証されない。勾配競合の指標や損失の重み、精度比較を本文で確認する必要がある。
reviewed_works: [waseda2025invariance-regularization]
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 背景と読み方

[@waseda2025invariance-regularization]。敵対的学習に表現不変性を追加しても通常精度が低下する理由を調べる。 分類目的と不変性目的の勾配競合、および通常入力と敵対的入力の分布差を分離する。

## 原理と具体例

二つの損失のパラメータ勾配をg1とg2とする。内積が負なら、一方の負勾配方向が他方の損失を一次近似で増加させる可能性がある。stop-gradientは特定の経路からの微分を止める操作であり、損失値をゼロにする操作ではない。

## 検証結果の解釈と関連知識

[敵対的頑健性](adversarial-robustness.md)と関連する。ARATの勾配競合の定義、比較実験、正規化分離の効果を精査する。

## 根拠・検証範囲

[原典・抄録](https://proceedings.iclr.cc/paper_files/paper/2025/hash/6faf3b8ed0df532c14d0fc009e451b6d-Abstract-Conference.html)。2026-12-12に会議公式抄録を確認した初稿。未確認の数値・条件・証明は確定した知識として扱わない。独立再現は未実施。抄録全文・翻訳・原著図表の転載は行わず、独自要約と原典リンクを用いる（転載許諾未確認）。
