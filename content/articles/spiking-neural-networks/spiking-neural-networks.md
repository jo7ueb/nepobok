---
schema_version: 2
id: spiking-neural-networks
title: "Spiking Neural Networkと時間離散化"
summary: "発火・膜電位・surrogate gradientとイベント駆動計算の関係を整理する。"
kind: method
domains: [artificial-intelligence, mathematics]
method:
  problem: |-
    離散的な発火イベントを使って情報処理する。
  principle: |-
    膜電位を更新し閾値で発火させ、必要に応じsurrogate gradientで学習する。
  applicability: |-
    時間符号化と発火率の区別、イベント駆動実装・時間ステップの設計。
  limitations: |-
    疎な発火だけでは計算・電力利得を保証せず、実機での精度・遅延評価が必要。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

Leaky Integrate-and-Fireの一例として

$$
u_t=\lambda u_{t-1}(1-s_{t-1})+I_t,\quad s_t=\mathbf1[u_t\ge V_{\mathrm{th}}]
$$

を考える。$u$ は膜電位、$s$ は発火、$I_t$ は入力、$\lambda$ は漏れ係数。これは発火後に前時刻の膜電位を破棄する簡略なリセットであり、別のリセット規約もある。$\lambda=0.8,V_{\mathrm{th}}=1,I_t=0.45$ なら初期値0から0.45、0.81、1.098となり、3ステップ目に発火する。

閾値関数はほぼ全域で導関数0、閾値で未定義である。Surrogate Gradientは順方向に離散発火、逆方向に滑らかな近似勾配を使う [@neftci2019surrogate]（方法論レビュー）。これは真の閾値関数の微分ではない。時系列方向のBPTTを使う場合もあり、SNNがBPを使わないことを意味しない。

## 評価と限界

発火率と発火時刻は別の符号化方式。発火が疎でも毎時刻全ユニットを更新する実装では利得が小さいことがある。実機のイベント処理、時間ステップ数、精度、遅延、メモリ移動、電力を測る。[代替構造](../alternative-architectures/alternative-architectures.md)、[計算効率](../efficient-neural-computing/efficient-neural-computing.md)を参照。

## 調査範囲

原理・例は独自の解説。参照文献は既存記事の書誌または今回確認した公開書誌・抄録に基づく。個別実験・定理の精読と追試は未実施。
