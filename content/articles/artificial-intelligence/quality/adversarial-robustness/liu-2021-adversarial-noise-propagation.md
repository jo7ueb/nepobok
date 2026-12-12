---
schema_version: 2
id: liu-2021-adversarial-noise-propagation
title: "Training Robust Deep Neural Networks via Adversarial Noise Propagation"
summary: "入力だけに敵対的ノイズを加える学習では一般的なノイズに耐えにくい場合がある。 入力摂動への耐性だけでなく、内部表現を直接変化させた場合の耐性も学習設計の対象になる。"
kind: work
domains: [artificial-intelligence, mathematics, information-security]
tags: [敵対的頑健性, 文献レビュー]
review:
  motivation: |-
    入力だけに敵対的ノイズを加える学習では一般的なノイズに耐えにくい場合がある。
  insight: |-
    中間層ごとのノイズ耐性と通常精度への寄与を比較する。
  proposed_method: |-
    Adversarial Noise Propagation (ANP)として隠れ層に層別にノイズを注入する学習を提案する。
  validation: |-
    著者はMNIST、CIFAR-10、CIFAR-10-C/P、ImageNetで実験し、浅い層の影響が比較的大きいことと各種ノイズへの耐性改善を報告する。
  findings: |-
    入力摂動への耐性だけでなく、内部表現を直接変化させた場合の耐性も学習設計の対象になる。
  limitations: |-
    中間層の任意の摂動は実際の入力から到達可能とは限らない。ノイズ制約・学習コスト・評価数値・層別結果の本文確認が必要。
reviewed_works: [liu2021adversarial-noise-propagation]
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 背景と読み方

[@liu2021adversarial-noise-propagation]。入力だけに敵対的ノイズを加える学習では一般的なノイズに耐えにくい場合がある。 中間層ごとのノイズ耐性と通常精度への寄与を比較する。

## 原理と具体例

ネットワークをh(g(x))と分けたとき、g(x)+ηをhへ入れる操作は入力xにδを加える操作と異なる。対応するδが存在するとは限らないため、入力攻撃と中間層介入を同一視しない。

## 検証結果の解釈と関連知識

[Zhang et al. (2021)](zhang-2021-neuron-sensitivity.md)は応答差を抑える損失を扱う。[arXiv版](https://arxiv.org/abs/1909.09034)と雑誌版の対応および層別の実験を確認する。

## 根拠・検証範囲

[原典・抄録](https://doi.org/10.1109/TIP.2021.3082317)。2026-12-12にPubMed抄録・書誌を確認した初稿。未確認の数値・条件・証明は確定した知識として扱わない。独立再現は未実施。抄録全文・翻訳・原著図表の転載は行わず、独自要約と原典リンクを用いる（転載許諾未確認）。
