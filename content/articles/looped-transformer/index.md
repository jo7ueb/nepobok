---
schema_version: 1
id: looped-transformer
title: "Looped Transformerと計算深度の適応"
summary: "重み共有による深さ方向の反復、停止機構、反復数の変更を理解する。"
kind: method
domains: [artificial-intelligence, mathematics]
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

入力のトークン表現 $H_0$ に対し、同じ変換を反復して $H_{t+1}=F_\theta(H_t,t)$ とする。時刻方向のRNNは入力系列を逐次処理するのに対し、Looped Transformerは系列全体の表現に深さ方向の反復を行える。4層ブロックを8回適用すれば32回の層変換だが、反復ブロックの重みは4層分だけである。演算量は概ね反復回数とともに増える。

Universal Transformerは重み共有の反復と適応的停止を組み合わせた [@dehghani2019universal]。Saunshiらはアルゴリズム的推論問題等において、深度とパラメータ数を分離する有効性を検討した [@saunshi2025looped]。LoopFormerは異なる反復回数に応じた計算軌道を整合させる学習を提案した [@jeddi2026loopformer]。時刻とstep sizeを条件に与える点が、単なる同じ層の無条件反復と異なる。

## 評価と限界

比較時は共有・非共有モデルのパラメータ数、学習FLOPs、推論FLOPs、訓練時と推論時の反復数を分けて記録する。反復を増やしたときに収束・振動・精度低下のどれが生じるかを測る。潜在状態の変化が文章化されたCoTと同じ推論過程であるとは断定できない。個々の定理の条件と現実の言語タスクへの一般化は追加精査する。[Attention](../attention-transformer/index.md)、[推論時計算](../reasoning-search-verification/index.md)を参照。

## 調査範囲

数式と例は独自解説。文献は既存書誌または今回確認した公開書誌・抄録を利用する。本文全体の精査と独立再現は未実施。
