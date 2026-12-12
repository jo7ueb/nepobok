---
schema_version: 2
id: singla-2021-low-curvature-activations
title: "Low Curvature Activations Reduce Overfitting in Adversarial Training"
summary: "敵対的学習で大きな汎化差が生じることと活性化関数の選択は関係するか。 活性化関数の選択が頑健過学習と汎化に影響する可能性を示す。"
kind: work
domains: [artificial-intelligence, mathematics, information-security]
tags: [敵対的頑健性, 文献レビュー]
review:
  motivation: |-
    敵対的学習で大きな汎化差が生じることと活性化関数の選択は関係するか。
  insight: |-
    活性化の曲率を学習済みモデルの損失の曲率および汎化と関連付ける。
  proposed_method: |-
    SiLUやLeakyReLUなど曲率または近似曲率の小さい活性化と他の活性化を比較する。
  validation: |-
    CIFAR-10でReLUの敵対的テスト誤差が学習率低下後に増加する一方、SiLUの頑健テスト損失が低下を続ける例を報告する（図1）。曲率と入力Hessianの最大固有値の関連も扱う（図3）。
  findings: |-
    活性化関数の選択が頑健過学習と汎化に影響する可能性を示す。
  limitations: |-
    活性化単体の曲率がネットワーク全体の曲率を一意に決めるわけではない。比較モデル、攻撃設定、計算量、定量表は未精査。
reviewed_works: [singla2021low-curvature]
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 背景と読み方

[@singla2021low-curvature]。敵対的学習で大きな汎化差が生じることと活性化関数の選択は関係するか。 活性化の曲率を学習済みモデルの損失の曲率および汎化と関連付ける。

## 原理と具体例

滑らかな関数の曲率を小さくすれば近傍で一次近似がよくなる場合があるが、重みの大きさや層の合成でも写像は変化する。ReLUの微分不連続点で通常の二階微分をそのまま比較できないため、近似曲率の定義が重要である。

## 検証結果の解釈と関連知識

[Qin et al. (2019)](qin-2019-adversarial-local-linearization.md)は損失の局所線形性を促す方法を扱う。曲率指標と学習条件・過学習評価を本文で精査する。

## 根拠・検証範囲

[原典・抄録](https://doi.org/10.1109/ICCV48922.2021.01611)。2026-12-12に会議抄録・CVF本文検索抜粋（図1・図3、pp.2,4,5）を確認した初稿。未確認の数値・条件・証明は確定した知識として扱わない。独立再現は未実施。抄録全文・翻訳・原著図表の転載は行わず、独自要約と原典リンクを用いる（転載許諾未確認）。
