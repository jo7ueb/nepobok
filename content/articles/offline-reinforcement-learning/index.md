---
schema_version: 1
id: offline-reinforcement-learning
title: "オフライン強化学習と分布外行動"
summary: "固定された経験データから方策を学ぶ際の識別可能性と評価の問題を整理する。"
kind: method
domains: [artificial-intelligence, mathematics]
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

通常のオンラインRLでは新しい方策で環境から経験を集められる。一方オフラインRLでは固定データ $\mathcal D=\{(s,a,r,s')\}$ のみから方策を学ぶ。行動方策 $\mu(a\mid s)$ の支持外では、価値推定に根拠となる観測がない。

例えば状態 $s$ で行動Aの報酬1が100回記録され、Bが一度も試されていないとする。データからBの報酬を識別できないのに、推定モデルがBの報酬10を出力すれば、最大化によりBが選ばれる。これは単なる分類の汎化誤差と異なり、方策改善自身が未観測領域を選ぶ問題である。

行動方策に近い選択を促す制約、未観測行動の価値を保守的に推定する方法、モデルの不確かさを考慮する方法がある。D4RLは複数のデータ収集条件を含む評価用データを提供した [@fu2020d4rl]。

## 限界

データの支持、交絡、方策の履歴、報酬の記録、環境変化に依存する。評価のためだけにオンライン環境を使える場合と実環境で一切試せない場合は異なる。学習中に環境へ問い合わせていないことを確認する。[DQN](../deep-q-network/index.md)、[SAC](../soft-actor-critic/index.md)、[フィジカルAI](../physical-ai-world-models/index.md)を参照。

## 調査範囲

原理と例は独自解説。文献は既存の書誌または今回確認した公開書誌を利用した。全実験の精読・追試は未実施。
