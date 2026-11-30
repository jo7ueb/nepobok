---
schema_version: 2
id: neural-network-quantization
title: "ニューラルネットワークの量子化"
summary: "整数表現、尺度、丸め誤差、混合精度を理解する。"
kind: method
domains: [artificial-intelligence, computer-engineering]
method:
  problem: |-
    低精度表現により記憶・演算コストを削減する。
  principle: |-
    尺度・ゼロ点・丸め・飽和で実数を整数等に近似する。
  applicability: |-
    PTQ・QAT、校正データ、対象層、実装カーネルを選ぶ。
  limitations: |-
    丸め・飽和・外れ値に伴う誤差があり、ビット数だけで速度向上を保証しない。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

実数 $x$ を整数 $q=\operatorname{clip}(\operatorname{round}(x/s)+z,q_{\min},q_{\max})$ に変換し、$\hat x=s(q-z)$ で近似する。$s>0$ は尺度、$z$ はゼロ点。飽和しない範囲で丸め誤差は $s/2$ 以下である。例えば $s=0.05,z=0,x=0.18$ なら $q=4,\hat x=0.20$。

重みをFP16からINT8にすれば重みの理論格納量は半分だが、scale、zero point、padding、活性化、KV cache等の記憶量は別である。重みと活性化が量子化されても積和の蓄積はより広い整数幅が必要な場合がある。チャネル単位・グループ単位で尺度を変えると誤差を抑えやすい反面、管理データが増える。

LLM.int8()はTransformerの外れ値成分を高精度で処理する混合精度の方法を提案した [@dettmers2022llmint8]。

## 評価

学習後量子化（PTQ）と量子化を考慮した学習（QAT）を区別する。校正データの分布、外れ値、量子化対象、実装カーネル、推論バッチで結果が変わる。精度・消費電力・遅延・実メモリを測る。bit数だけで速度向上を主張しない。[計算効率](../efficient-neural-computing/efficient-neural-computing.md)、[LoRA](../lora-parameter-efficient-finetuning/lora-parameter-efficient-finetuning.md)を参照。

## 調査範囲

数式と例は独自解説。文献は既存書誌または今回確認した公開書誌・抄録を利用する。本文全体の精査と独立再現は未実施。
