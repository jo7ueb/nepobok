---
schema_version: 2
id: zhang-2021-neuron-sensitivity
title: "Interpreting and Improving Adversarial Robustness of Deep Neural Networks with Neuron Sensitivity"
summary: "入力の摂動が内部表現へ伝わる仕組みと頑健性の関係を調べる。 学習条件によって層間の相対的な摂動伝播が異なり、感度を抑える学習で攻撃耐性が改善する場合がある。"
kind: work
domains: [artificial-intelligence, mathematics, information-security]
tags: [敵対的頑健性, 文献レビュー]
review:
  motivation: |-
    入力の摂動が内部表現へ伝わる仕組みと頑健性の関係を調べる。
  insight: |-
    ニューロンごとの応答差を測り、層間で比較するため元の応答ノルムによる相対化を導入する。
  proposed_method: |-
    通常入力と摂動入力の応答差を観測し、感度の高いニューロンを選んで両入力の応答を近づける損失SNSを提案する。
  validation: |-
    表II、CIFAR-10 VGG-16のε=8列ではconv13/ReLU13のSensitivity Ratioが通常学習1.88/15.83、PGD学習0.66/8.24。表IIIのL∞ PGD下精度はPAT37.4%、SNSの選択感度条件39.6%。§V-AのPATはε=8、10ステップ、通常・敵対的入力1:1。
  findings: |-
    学習条件によって層間の相対的な摂動伝播が異なり、感度を抑える学習で攻撃耐性が改善する場合がある。
  limitations: |-
    正規化された相対感度であり絶対的な増幅や因果的寄与ではない。分母ゼロ・小さい値の処理、評価攻撃の実装、独立再現は未確認。
reviewed_works: [zhang2021neuron-sensitivity]
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 背景と読み方

[@zhang2021neuron-sensitivity]。入力の摂動が内部表現へ伝わる仕組みと頑健性の関係を調べる。 ニューロンごとの応答差を測り、層間で比較するため元の応答ノルムによる相対化を導入する。

## 原理と具体例

原著式11は各標本のチャネル出力差L1ノルムを元の出力L1ノルムで割ってから平均する。例えば元の応答が0.01、変化量が0.1なら比は10になるが、絶対変化量は0.1に過ぎない。式12は選択した層・ニューロンの応答差を学習損失として加えるため、観測だけでなく介入を伴う。

## 検証結果の解釈と関連知識

[arXiv v3本文](https://arxiv.org/html/1909.06978v3)を併記。 [Liu et al. (2021)](liu-2021-adversarial-noise-propagation.md)は中間層へのノイズ注入を扱う。層間比較だけで新しい機序を説明したとはみなさない。

## 根拠・検証範囲

[原典・抄録](https://doi.org/10.1109/TIP.2020.3042083)。2026-12-12にarXiv v3本文 §V-A–C、式11–12、図13–14、表II–IIIを確認した初稿。未確認の数値・条件・証明は確定した知識として扱わない。独立再現は未実施。抄録全文・翻訳・原著図表の転載は行わず、独自要約と原典リンクを用いる（転載許諾未確認）。
