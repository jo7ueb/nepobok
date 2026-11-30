---
schema_version: 2
id: ai-accelerator-architecture
title: "AIアクセラレータとデータフロー"
summary: "積和演算器・オンチップメモリ・外部帯域から実効性能を評価する。"
kind: method
domains: [artificial-intelligence, computer-engineering, embedded-systems]
method:
  problem: |-
    大量の積和演算を実機で効率よく実行する。
  principle: |-
    Systolic Arrayの規則的データ移動と再利用によって外部転送を抑える。
  applicability: |-
    行列積の演算強度、帯域、タイル化、メモリ階層を考慮する。
  limitations: |-
    ピーク性能は実効性能ではなく、利用率・温度・I/O・電力も影響する。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

行列積 $C_{ij}=\sum_k A_{ik}B_{kj}$ は積和演算を多数繰り返す。Systolic Arrayでは処理要素の間に規則的にデータを流し、再利用によって外部メモリへのアクセスを抑える。TPUの初期世代に関するJouppiらの実機評価は専用の行列演算器とメモリ構成を分析した [@jouppi2017tpu]。

ピーク演算能力 $P$、外部メモリ帯域 $B$、演算数 $F$、外部転送byte数 $M$ に対し、理想化した下限時間は $\max(F/P,M/B)$。例えば $F=10^{12}$、$P=10^{13}$演算/秒なら演算下限0.1秒。$M=2\times10^{10}$ byte、$B=10^{11}$ byte/秒なら転送下限0.2秒であり、理想重複でも0.2秒を下回れない。演算強度 $F/M$ を高めるにはタイル化やデータ再利用が有効となる場合がある。

## 限界

ピーク性能は実効性能ではない。演算形式、利用率、形状、バッチ、メモリ階層、データ依存の疎性、温度制約、I/Oを考慮する。エネルギーは処理時間と電力の積分で評価し、演算数のみから推定しない。[量子化](../neural-network-quantization/neural-network-quantization.md)、[FlashAttention](../attention-memory-io/attention-memory-io.md)、[計算効率](../efficient-neural-computing/efficient-neural-computing.md)を参照。

## 調査範囲

数式・例は独自解説。参照文献は既存書誌または今回確認した公開書誌・抄録に基づく。実験条件・定理の完全な精読と独立再現は未実施。
