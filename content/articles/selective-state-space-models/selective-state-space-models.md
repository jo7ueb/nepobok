---
schema_version: 2
id: selective-state-space-models
title: "S4・Mambaと選択的状態空間"
summary: "連続時間の状態方程式から離散再帰と入力依存の更新へ接続する。"
kind: method
domains: [artificial-intelligence, mathematics]
method:
  problem: |-
    系列を状態空間で効率よく処理し、入力に応じて情報を保持・更新する。
  principle: |-
    連続状態方程式の離散化から再帰を構成し、入力依存の選択的更新を行う。
  applicability: |-
    状態次元、系列長、並列化と推論時の状態保持を考慮する。
  limitations: |-
    固定状態容量と長距離検索、実測時間、メモリ帯域に依存する。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

連続系 $\dot h=Ah+Bx$ で区間幅 $\Delta$ の間に入力が一定と仮定すると、

$$
h_{t+1}=\bar A h_t+\bar B x_t,\quad
\bar A=e^{\Delta A},\quad \bar B=\int_0^\Delta e^{sA}B\,ds
$$

となる。$A$ は状態遷移、$B$ は入力写像。一次元で $A=-1,B=1,\Delta=1$ なら $\bar A=e^{-1}$、$\bar B=1-e^{-1}$。$\Delta$ の変更が記憶の残り方を変える。

係数一定なら出力はインパルス応答による畳み込みと等価になる。S4は構造化状態空間によって長系列を効率的に扱う方法を提案した [@gu2022s4]。Mambaは入力に依存した選択的パラメータで状態への記憶・読出しを調整する [@gu2023mamba]。入力依存の場合は単一の固定畳み込み核にならない。アフィン変換の合成が結合的であることを利用したscan等の実装が重要となる。

## 評価

固定幅での系列長に対する計算の増え方と実測時間を分離する。状態の次元、長い情報検索、学習時の並列性、推論時キャッシュ、ハードウェア上の転送を同条件で比較する。[RNN・SSM](../recurrent-state-space-models/recurrent-state-space-models.md)、[Attention](../attention-transformer/attention-transformer.md)を参照。

## 調査範囲

原理・例は独自の解説。参照文献は既存記事の書誌または今回確認した公開書誌・抄録に基づく。個別実験・定理の精読と追試は未実施。
