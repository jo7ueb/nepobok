---
schema_version: 2
id: imitation-learning-dagger
title: "模倣学習とDAgger"
summary: "実演からの行動学習における分布のずれと逐次的なデータ収集を理解する。"
kind: method
domains: [artificial-intelligence, embedded-systems]
method:
  problem: |-
    実演時と学習方策の実行時の状態分布のずれを抑える。
  principle: |-
    学習方策が訪れる状態に対して専門家の行動ラベルを収集し、データを集約して更新する。
  applicability: |-
    専門家への問い合わせと安全な状態探索が可能な模倣学習。
  limitations: |-
    問い合わせ費用、専門家の誤り、危険状態、行動の多峰性。理論境界は仮定付き。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

Behavior Cloningは専門家の実演 $(s,a^*)$ を使い、分類なら $-\log\pi_\theta(a^*\mid s)$、連続値なら二乗誤差等を最小化する。学習中は専門家が訪れる状態を観測するが、実行中は学習した方策が訪れる状態を観測するため分布がずれる。

例えば専門家は中央を走るが、学習方策が少し横へずれたときの復帰操作が実演に含まれないと、その後の誤りが増える可能性がある。DAggerは学習方策で訪れた状態について専門家の行動ラベルを得てデータへ集約し、再学習する [@ross2011dagger]。これは固定した実演データだけを使う方式ではない。

## 限界

専門家に問い合わせる費用、危険な状態へ進まない制御、専門家の誤り、行動の多峰性を考慮する。理論の性能境界は損失やオンライン学習等の仮定を伴う。実環境での安全性をそのまま保証しない。[オフラインRL](../offline-reinforcement-learning/offline-reinforcement-learning.md)、[Diffusion Policy](../diffusion-policy/diffusion-policy.md)、[VLA](../vision-language-action-models/vision-language-action-models.md)を参照。

## 調査範囲

数式・例は独自解説。参照文献は既存書誌または今回確認した公開書誌・抄録に基づく。実験条件・定理の完全な精読と独立再現は未実施。
