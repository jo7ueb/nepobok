---
schema_version: 2
id: efficient-neural-computing
title: ニューラルネットワークの計算効率と実装
summary: 量子化、枝刈り、蒸留、疎な専門家モデル、メモリ転送最適化を異なる効率化の原理として理解する。
kind: survey
domains: [artificial-intelligence]
tags: [量子化, Pruning, Knowledge Distillation, MoE, FlashAttention]
survey:
  question: |-
    モデルの計算効率をどう改善・評価するか。
  scope: |-
    量子化、枝刈り、蒸留、MoE、FlashAttention等。
  organizing_principle: |-
    容量、演算、転送、通信、遅延、スループット、電力を区別する。
  synthesis: |-
    効率化手法は異なるボトルネックを対象とし、パラメータ数だけでは決まらない。
  limitations: |-
    実機条件によって効果が変わり、定量的な実機比較は未実施。
  open_questions: |-
    精度と遅延・電力の関係、動的計算の最悪時間、量子化と頑健性。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 概説

AIモデルの効率はパラメータ数だけでは決まらない。記憶容量、演算量、メモリ転送、通信、実測遅延、スループット、消費電力を区別する必要がある。量子化と枝刈りは表現や演算の縮小、蒸留は小さなモデルへの知識移転、MoEは入力依存の計算選択、FlashAttentionはメモリ階層を意識した計算方法である。

## 原理

### 量子化と枝刈り

一様なaffine量子化の例は

$$
q=\operatorname{clip}(\operatorname{round}(x/s)+z,q_{\min},q_{\max}),\qquad
\hat x=s(q-z)
$$

である。$x$ は実数値、$s>0$ は尺度、$z$ は整数のゼロ点、$q$ は整数表現、$\hat x$ は復元値である。例えば $s=0.1,z=0,x=0.34$ なら $q=3,\hat x=0.3$ となる。飽和を除けば丸め誤差は一般に $s/2$ 以下だが、範囲外の値はクリップされる。重みと活性化、学習後量子化と量子化を考慮した学習は区別する。

枝刈りは重みや構造の一部を除去する。Hanらは枝刈り、学習された量子化、符号化を組み合わせるDeep Compressionを報告した [@han2016compression]。不規則な疎性を効率よく実行できないハードウェアでは、重みの削減がそのまま速度改善にはならない。

### 知識蒸留

教師モデルのlogit $a$、生徒モデルのlogit $b$、温度 $T>0$ に対して $p_T=\operatorname{softmax}(a/T)$ と $q_T=\operatorname{softmax}(b/T)$ を得る。教師と生徒の出力分布の差 $D_{\rm KL}(p_T\|q_T)$ を小さくすることで、単一の正解ラベルだけでは表さないクラス間の相対関係も学習信号にできる [@hinton2015distilling]。教師が持つ誤りやバイアスも移転する可能性がある。蒸留は圧縮率を直接指定する演算ではなく、生徒の構造と組み合わせて効果を得る。

### Mixture of Experts

入力 $x$ に対してルータが専門家 $e$ の重み $g_e(x)$ を選び、出力を

$$
y=\sum_{e\in S(x)}g_e(x)f_e(x)
$$

とする。$f_e$ は専門家の変換、$S(x)$ は選択された専門家の集合である。例えば8個の専門家のうち1個だけ実行すれば、専門家部分の演算は全て実行する場合の1/8になる。しかし全モデルの演算量が1/8になるわけではなく、全専門家の重み格納、ルータ、通信、負荷不均衡も考慮する。Switch Transformerはこの疎な計算選択を大規模モデルに適用した [@fedus2022switch]。

### メモリ階層とAttention

演算能力 $P$（演算/秒）、メモリ帯域 $B$（byte/秒）、必要演算数 $F$、転送量 $M$ を考える。理想的に演算と転送が重なるなら実行時間の下限は少なくとも $\max(F/P,M/B)$ である。演算数が同じでも転送を減らすことで高速化できる余地がある。

FlashAttentionはタイル分割等によってGPUのメモリ階層間の転送を抑え、近似ではないAttentionを計算する [@dao2022flashattention]。密なAttentionの演算量が線形になるという意味ではない。浮動小数点演算の順序が異なる場合にはビット単位で同一になるとも限らない。

## 限界と今後の問い

メモリ階層、キャッシュ、数値形式、並列実行、バッチサイズ、系列長、通信トポロジが実測性能を左右する。精度とレイテンシのトレードオフ、実機上のエネルギー、動的計算の最悪実行時間、量子化と頑健性を評価する必要がある。各原理は詳細記事で扱う。実機による定量評価は今後の精査対象である。

## 詳細記事への入口

- [量子化・混合精度](../neural-network-quantization/neural-network-quantization.md)
- [枝刈り・疎性](../model-pruning-sparsity/model-pruning-sparsity.md)
- [Knowledge Distillation](../knowledge-distillation/knowledge-distillation.md)
- [Mixture of Experts](../mixture-of-experts/mixture-of-experts.md)
- [FlashAttention](../attention-memory-io/attention-memory-io.md)
- [KV Cache・推論サービング](../kv-cache-serving/kv-cache-serving.md)
- [分散学習](../distributed-training/distributed-training.md)
- [Federated Learning](../federated-learning/federated-learning.md)
- [AIアクセラレータ・データフロー](../ai-accelerator-architecture/ai-accelerator-architecture.md)

## 関連知識

- [Attention](../attention-transformer/attention-transformer.md)
- [最適化](../neural-network-optimization-implicit-bias/neural-network-optimization-implicit-bias.md)
- [基盤モデル](../language-foundation-models/language-foundation-models.md)

## 調査範囲

初稿（2026-11-28）。原理・具体例は独自の解説である。代表文献の公開書誌・抄録は一部照合したが、既存登録を含む全件の独立照合、本文・定量結果の精査、独立再現は未完了。
