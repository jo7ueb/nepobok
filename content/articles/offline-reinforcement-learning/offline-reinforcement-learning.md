---
schema_version: 2
id: offline-reinforcement-learning
title: "オフライン強化学習と分布外行動"
summary: "固定された経験データから方策を学ぶ際の識別可能性と評価の問題を整理する。"
kind: method
domains: [artificial-intelligence, mathematics]
method:
  problem: |-
    環境を新たに探索せず、固定経験データから方策を学ぶ。
  principle: |-
    観測された遷移・報酬を利用し、行動方策の支持外での価値推定を制約する。
  applicability: |-
    固定データの支持、報酬・方策履歴、オフライン評価の条件を明示する。
  limitations: |-
    支持外の行動、交絡、環境変化により推定や評価が難しい。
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

データの支持、交絡、方策の履歴、報酬の記録、環境変化に依存する。評価のためだけにオンライン環境を使える場合と実環境で一切試せない場合は異なる。学習中に環境へ問い合わせていないことを確認する。[DQN](../deep-q-network/deep-q-network.md)、[SAC](../soft-actor-critic/soft-actor-critic.md)、[フィジカルAI](../physical-ai-world-models/physical-ai-world-models.md)を参照。

## 調査範囲

原理と例は独自解説。文献は既存の書誌または今回確認した公開書誌を利用した。全実験の精読・追試は未実施。
