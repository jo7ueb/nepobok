---
schema_version: 2
id: evolution-strategies
title: 進化戦略によるブラックボックス最適化
summary: パラメータの摂動と評価から更新方向を推定する進化戦略を、BPや強化学習との違いから理解する。
kind: survey
domains: [artificial-intelligence]
tags: [Evolution Strategies, ES, ブラックボックス最適化]
survey:
  question: |-
    摂動評価を使うESはBPやRLとどう関係するか。
  scope: |-
    ESの原理、2017年のRL適用、LLM事後学習の代表研究。
  organizing_principle: |-
    目的、微分の必要性、推定分散、候補の並列評価・総費用を比較する。
  synthesis: |-
    ESはRL目的にも使える最適化法で、内部BPを必須としない。
  limitations: |-
    並列化できても総演算量が少ないとは限らない。後続原著の条件精査・独立再現は未実施。
  open_questions: |-
    同条件でのBP・局所学習・ESの性能、電力、通信、頑健性比較。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 概説

進化戦略（Evolution Strategies、ES）は候補解の摂動と評価を通じてパラメータを探索する最適化の系統である。微分可能な損失やネットワーク内部へのBPを必須としない一方、多数の候補の評価が必要になる。強化学習の目的を解くためにも使えるので、RLとESは必ずしも排他的ではない。

## 原理

パラメータ $\theta\in\mathbb R^d$、最大化したい評価 $F(\theta)$、摂動尺度 $\sigma>0$ を用いて、平滑化した目的を

$$
J_\sigma(\theta)=\mathbb E_{\epsilon\sim\mathcal N(0,I)}[F(\theta+\sigma\epsilon)]
$$

とする。適切な可積分性の条件で、正規分布の平均に関する微分から

$$
\nabla_\theta J_\sigma(\theta)=\frac1\sigma\mathbb E_\epsilon[F(\theta+\sigma\epsilon)\epsilon]
$$

が得られる。$\epsilon$ は標準正規乱数ベクトル、$I$ は単位行列である。右辺の期待値を複数の候補で近似し、評価の高い摂動方向へ平均パラメータを動かす。これは元の $F$ の勾配を直接計算する方法ではなく、平滑化目的の勾配推定である。例えば一次元で $F(\theta)=-\theta^2$、$\theta=1,\sigma=0.1$ のとき、対称な摂動±1では評価が-1.21と-0.81になり、有限差分から負の方向への更新が示唆される。

## 系譜・実証

Salimansらは2017年、共通乱数を利用して評価通信を抑え、並列処理によるRL課題へのES適用を報告した [@salimans2017evolutionstrategies]。Qiuらは2025年初出、2026年ICML掲載の研究でLLM事後学習にESを適用した [@qiu2025evolutionstrategies]。数十億パラメータ規模のモデルを対象に探索のスケーリングを検討しているが、評価条件・比較予算の本文精査と独立再現を要する。BPの全用途を代替する結論ではない。

## 限界と今後の問い

候補の評価は並列化できるが、総演算量が少ないとは限らない。摂動分布、次元、ノイズ、候補数、評価環境が勾配推定の分散に影響する。BP、局所学習、ESの比較では精度・報酬・消費電力・通信・頑健性を同じ条件で測る必要がある。ESによって自然に頑健性が得られるかは本稿では検証していない。

## 関連知識

- [誤差逆伝播と代替学習則](../neural-learning-rules/neural-learning-rules.md)
- [強化学習](../reinforcement-learning-value-policy/reinforcement-learning-value-policy.md)
- [SGD・Momentum・Adam・AdamW](../stochastic-gradient-optimization/stochastic-gradient-optimization.md)

## 調査範囲

初稿（2026-11-28）。原理・具体例は独自の解説である。代表文献の公開書誌・抄録は一部照合したが、既存登録を含む全件の独立照合、本文・定量結果の精査、独立再現は未完了。
