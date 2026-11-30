---
schema_version: 2
id: attention-memory-io
title: "FlashAttentionとメモリ階層"
summary: "Attentionの厳密な計算を維持しながら中間行列の転送を抑える原理を理解する。"
kind: method
domains: [artificial-intelligence, computer-engineering]
method:
  problem: |-
    密なAttentionの中間行列転送を減らす。
  principle: |-
    ブロックごとの最大値・指数和・重み付き和を統合して正確なsoftmaxを計算する。
  applicability: |-
    メモリ階層を利用したタイル処理。系列長、ヘッド次元、GPU等を考慮する。
  limitations: |-
    密なAttentionの二乗の組合せ数は消えず、浮動小数点の演算順序で差が出る。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

Attentionの一行の出力はスコア $s_j$ と値 $v_j$ から $o=\sum_j e^{s_j}v_j/\sum_j e^{s_j}$ で計算する。最大値 $m=\max_j s_j$ を引けば、分子・分母に同じ係数が掛かるので結果は変わらない。

ブロックごとに局所最大値 $m_b$、和 $l_b=\sum_{j\in b}e^{s_j-m_b}$、分子 $u_b=\sum_{j\in b}e^{s_j-m_b}v_j$ を求める。全体最大値 $m$ に合わせて

$$
o=\frac{\sum_b e^{m_b-m}u_b}{\sum_b e^{m_b-m}l_b}
$$

と統合できる。このオンラインsoftmaxの原理により全スコア行列を一度に保存する必要がない。FlashAttentionはGPUの高速なオンチップメモリと外部メモリ間の転送を考慮してタイル化した厳密Attentionを実現する [@dao2022flashattention]。

## 限界

密なAttentionの組合せ数 $n^2$ 自体は消えない。浮動小数点の演算順序の違いでビット一致しない場合がある。系列長、ヘッド次元、データ型、GPU、バッチサイズを指定して評価する。[Attention](../attention-transformer/attention-transformer.md)、[KV cache](../kv-cache-serving/kv-cache-serving.md)、[計算効率](../efficient-neural-computing/efficient-neural-computing.md)を参照。

## 調査範囲

数式と例は独自解説。文献は既存書誌または今回確認した公開書誌・抄録を利用する。本文全体の精査と独立再現は未実施。
