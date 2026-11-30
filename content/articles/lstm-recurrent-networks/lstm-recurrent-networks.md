---
schema_version: 2
id: lstm-recurrent-networks
title: "RNN・LSTMと時間方向の信用割当"
summary: "再帰構造の勾配消失とゲートによる記憶状態の制御を理解する。"
kind: method
domains: [artificial-intelligence, mathematics]
method:
  problem: |-
    系列の長期依存を学ぶ際の勾配消失・増大を抑える。
  principle: |-
    ゲートで記憶状態の更新・保持・出力を制御し、BPTTで学習する。
  applicability: |-
    時間順序を持つ観測、有限状態、ゲートの設計。
  limitations: |-
    逐次依存、有限容量、長さ外挿、ゲート飽和が制約になる。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

RNNでは $h_t=\tanh(W_hh_{t-1}+W_xx_t+b)$ と更新する。時刻 $t$ から過去 $s$ への勾配は状態Jacobianの積を通るため、積のノルムが減衰・増大すると長期依存の学習が難しくなる。BPTTは計算グラフを時系列に展開して共有重みの勾配を集約する。

現代のforget gate付きLSTMでは、$i_t,f_t,o_t$ をSigmoidで計算した入力・忘却・出力ゲート、$\tilde c_t$ を候補状態とし、

$$
c_t=f_t\odot c_{t-1}+i_t\odot\tilde c_t,\quad h_t=o_t\odot\tanh c_t
$$

とする。例えば状態値10、忘却ゲート0.9、書込みなしなら1ステップ後9、2ステップ後8.1になる。状態の直接経路の微分はゲートを固定すれば $f_t$ であるが、ゲートも過去状態に依存するため全Jacobianをこの値だけで表せない。

## 系譜・限界

1997年のLSTM原著は長期信用割当の問題を扱った。現代形式には後続のforget gateが含まれるため原著と完全に同一ではない。状態の有限容量、逐次依存、長さ外挿、ゲートの飽和が制約となる。[RNN・SSMの比較](../recurrent-state-space-models/recurrent-state-space-models.md)、[活性化関数](../activation-functions/activation-functions.md)を参照。原著の書誌は[技術年表](../ai-research-timeline/ai-research-timeline.md)を参照。

## 調査範囲

原理・例は独自の解説。参照文献は既存記事の書誌または今回確認した公開書誌・抄録に基づく。個別実験・定理の精読と追試は未実施。
