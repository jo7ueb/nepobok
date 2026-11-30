---
schema_version: 2
id: planning-model-based-rl
title: 探索・計画・モデルベース強化学習
summary: 価値推定と木探索を組み合わせ、既知の環境規則と学習した環境モデルによる計画を区別する。
kind: survey
domains: [artificial-intelligence]
tags: [AlphaGo, MuZero, MCTS, モデルベース強化学習]
survey:
  question: |-
    学習された価値や環境モデルを実行前の計画にどう利用するか。
  scope: |-
    AlphaGo・MuZeroを中心とする価値・方策・木探索。
  organizing_principle: |-
    既知の環境規則と学習モデル、推論時探索と方策学習を区別する。
  synthesis: |-
    木探索は推論時の計算活用であり、学習モデルでも計画に必要な予測を得られる場合がある。
  limitations: |-
    有限探索予算、モデル誤差、未訪問状態、実環境の観測不足。ゲーム結果は実機安全性を保証しない。
  open_questions: |-
    モデル誤差と探索予算の影響、未知状態での計画と実機への適用。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 概説

方策を学ぶことと、実行前に候補行動の結果を探索することは異なる。AlphaGoは方策・価値のニューラルネットワークと木探索を組み合わせ、MuZeroは計画に必要な予測を行うモデル自体を学習した。探索は推論時計算の活用の一例でもある。

## 原理

状態 $s$ から行動 $a$ を選ぶ木探索では、訪問数 $N(s,a)$、推定行動価値 $Q(s,a)$、事前方策 $P(s,a)$ 等を使い、既知の良い候補を利用することと、未調査の候補を探索することを両立する。PUCT系の選択規則の説明例は

$$
a=\arg\max_b\left[Q(s,b)+cP(s,b)\frac{\sqrt{\sum_j N(s,j)}}{1+N(s,b)}\right]
$$

である。$b,j$ は候補行動、$c>0$ は探索の強さ。値の高い候補が優先される一方、訪問していない候補には探索ボーナスが付く。展開した先の価値を推定し、探索経路を遡って統計を更新する。上式は一例であってすべてのMCTSに共通する規則ではない。

囲碁のように遷移規則が既知なら探索で合法手を進められる。規則や動力学が不明な場合は、観測から内部状態 $z$ を作り、行動を与えたときの内部状態・報酬等を予測するモデルを学習する設計がある。正確な画像を再現することと、将来の価値・方策を計画に十分な精度で予測することは異なる。

## 系譜・限界

AlphaGoの2016年の報告は深層ネットワークと木探索を統合した代表例である [@silver2016alphago]。MuZeroは明示的な環境規則を必要とせず、計画に関連する報酬・価値・方策を予測するモデルを組み合わせた [@schrittwieser2020muzero]。有限の探索予算、モデル誤差の蓄積、未訪問状態、実環境での観測不足が制約となる。ゲームの実験結果から実機の安全性を推論してはならない。

## 関連知識

- [強化学習の価値・方策](../reinforcement-learning-value-policy/reinforcement-learning-value-policy.md)
- [世界モデルとフィジカルAI](../physical-ai-world-models/physical-ai-world-models.md)
- [推論・エージェント](../reasoning-agents-test-time-compute/reasoning-agents-test-time-compute.md)
- [世界モデル・Dreamer](../world-models-dreamer/world-models-dreamer.md)
- [CoT・Self-Consistency・探索・検証器](../reasoning-search-verification/reasoning-search-verification.md)

## 調査範囲

初稿（2026-11-28）。原理・具体例は独自の解説である。代表文献の公開書誌・抄録は一部照合したが、既存登録を含む全件の独立照合、本文・定量結果の精査、独立再現は未完了。
