---
schema_version: 1
id: kv-cache-serving
title: "KV CacheとLLM推論サービング"
summary: "自己回帰生成時の再計算削減と記憶容量・転送量を整理する。"
kind: method
domains: [artificial-intelligence, computer-engineering]
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

因果Attentionでは新しいトークンを生成するとき過去トークンのkey・valueを再利用できる。層数 $L$、バッチ $B$、系列長 $n$、KV head数 $h$、head次元 $d$、要素サイズ $b$ byteとすると、単純なKV cache容量は

$$
M=2LBnhdb
$$

byteである。2はkeyとvalue。例えば32層、1系列、4096トークン、8 KV head、head次元128、FP16なら512 MiBとなる（管理情報を除く）。Grouped Query Attentionではquery headとKV head数が異なるため後者で計算する。

PagedAttentionは連続領域に全系列を確保する代わりにブロックでKV cacheを管理し、断片化や共有の問題を扱う [@kwon2023pagedattention]。プロンプトを処理するprefillと1トークンずつのdecodeでは演算・転送の性質が異なる。

## 評価

最初のトークンまでの時間、トークン間遅延、同時ユーザ数、スループット、最大メモリを測る。KV cacheを小さくする近似・量子化は出力の変化も評価する。モデルのパラメータ容量とキャッシュ容量を混同しない。[FlashAttention](../attention-memory-io/index.md)、[自己回帰LM](../autoregressive-language-model/index.md)を参照。

## 調査範囲

数式と例は独自解説。文献は既存書誌または今回確認した公開書誌・抄録を利用する。本文全体の精査と独立再現は未実施。
