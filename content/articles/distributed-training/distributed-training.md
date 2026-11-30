---
schema_version: 2
id: distributed-training
title: "分散学習・Data Parallel・Tensor Parallel"
summary: "勾配の集約、モデルの分割、計算と通信の関係を整理する。"
kind: method
domains: [artificial-intelligence, computer-engineering]
method:
  problem: |-
    学習計算と記憶負荷を複数ワーカに分ける。
  principle: |-
    データ並列の勾配集約とモデル・状態の分割を組み合わせる。
  applicability: |-
    各ワーカの件数、通信帯域、分割対象、バッチ設定を考慮する。
  limitations: |-
    通信、同期、学習ダイナミクス、障害回復、演算順序、電力に依存する。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

Data Parallelでは各ワーカが同じパラメータを持ち、異なるミニバッチの勾配 $g_i$ を計算する。同じ件数なら平均 $\bar g=K^{-1}\sum_{i=1}^K g_i$ を用いることで、一つの大きなバッチの勾配と一致する。件数が違えば重み付き平均が必要になる。

モデルが一台の記憶容量に収まらない場合、Tensor Parallelでは行列・テンソルを分割し、Pipeline Parallelでは層群を異なるデバイスへ配置する。Megatron-LMはTransformerのモデル並列による大規模化を検討した [@shoeybi2019megatron]。通信と計算を重ねること、microbatchの分割、デバイス間帯域が性能を左右する。

例えば8台で計算部分が理想的に1/8になっても、各反復で固定の通信時間が加われば速度向上は8倍未満になる。通信量・演算量・待ち時間を測る。

## 限界

パラメータ、勾配、optimizer state、活性化のどれを分割するかで必要記憶容量が変わる。バッチ拡大による学習ダイナミクスの変化、演算順序、障害回復、電力を考慮する。[計算効率](../efficient-neural-computing/efficient-neural-computing.md)、[MoE](../mixture-of-experts/mixture-of-experts.md)を参照。

## 調査範囲

数式・例は独自解説。参照文献は既存書誌または今回確認した公開書誌・抄録に基づく。実験条件・定理の完全な精読と独立再現は未実施。
