---
schema_version: 2
id: graph-neural-networks
title: "GNN・Graph Convolution・Graph Attention"
summary: "グラフ上のメッセージ伝播と置換同変性を理解する。"
kind: method
domains: [artificial-intelligence, mathematics]
method:
  problem: |-
    グラフのノード間関係を利用して表現を学ぶ。
  principle: |-
    近傍からのメッセージ集約と更新を反復し、ノードの置換に同変な計算を構成する。
  applicability: |-
    グラフ構造、近傍、方向や時間依存性に応じた設計。
  limitations: |-
    深層化で均質化・情報ボトルネックが起こり得て、異なるグラフへの転移も要検証。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

隣接行列 $A$ に自己ループを加え $\tilde A=A+I$、次数行列を $\tilde D$ とすると、GCNの一層は

$$
H'=\phi(\tilde D^{-1/2}\tilde A\tilde D^{-1/2}HW)
$$

である。$H$ はノード特徴行列、$W$ は学習重み、$\phi$ は活性化関数 [@kipf2017gcn]。近傍の情報を次数に応じて集約する。ノード番号を置換しても対応する出力の置換になる。グラフ全体の予測なら和などの不変なreadoutを追加する。

GATでは隣接ノードの組 $(i,j)$ のスコア $e_{ij}$ を学習し、近傍内でsoftmaxして $\alpha_{ij}$ を得る。$h'_i=\phi(\sum_{j\in N(i)}\alpha_{ij}Wh_j)$ とする [@velickovic2018gat]。例えば近傍の値2と6に重み0.75と0.25を付ければ3となる。一様平均4とは異なる。

## 限界

層を重ねるほど広い範囲に到達するが、表現の均質化やボトルネックによる情報損失が起こり得る。グラフの対称性、同質性、方向・時間依存の有無、訓練時と異なるグラフへの転移を検証する。[代替構造](../alternative-architectures/alternative-architectures.md)、[Attention](../attention-transformer/attention-transformer.md)を参照。

## 調査範囲

原理・例は独自の解説。参照文献は既存記事の書誌または今回確認した公開書誌・抄録に基づく。個別実験・定理の精読と追試は未実施。
