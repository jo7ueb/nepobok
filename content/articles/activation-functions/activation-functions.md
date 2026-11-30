---
schema_version: 2
id: activation-functions
title: "活性化関数と勾配伝播"
summary: "非線形性・飽和・分散の観点からSigmoid、Tanh、ReLUを比較する。"
kind: concept
domains: [artificial-intelligence, mathematics]
concept:
  definition: |-
    各層で線形写像の出力を変換する関数。Sigmoid、Tanh、ReLUなどがある。
  significance: |-
    非線形な変換により、アフィン写像の合成だけでは得られない表現が可能になる。
  scope: |-
    表現能力と勾配による学習容易性は別問題であり、勾配伝播は活性化だけでなく重みや構造にも依存する。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 問題設定

線形写像を何層重ねても一つのアフィン写像にまとめられる。非線形な活性化関数 $\phi$ を各層に挿入することで、入力空間の異なる部分に異なる変換を割り当てられる。これは表現能力の問題であり、勾配による学習の容易さは別問題である。

## 原理

| 関数 | 定義 | 導関数の特徴 |
| --- | --- | --- |
| Sigmoid | $\sigma(x)=1/(1+e^{-x})$ | $\sigma(x)(1-\sigma(x))\leq1/4$ |
| Tanh | $\tanh x$ | $1-\tanh^2 x$ |
| ReLU | $\max(0,x)$ | 正側1、負側0 |
| PReLU | $\max(0,x)+a\min(0,x)$ | 負側の傾き $a$ を学ぶ |

微分可能な領域で合成関数の勾配は各層のJacobianの積になる。例えば重みを1とする10個のSigmoidの直列合成では、入力に関する導関数の上限は $(1/4)^{10}\simeq9.5\times10^{-7}$ となる。一方ReLUの正側は活性化による減衰を起こさないが、負側の勾配が0である。0での微分は定義されないため、実装では選択した劣勾配等を使う。

## 系譜と証拠

GlorotとBengioはSigmoidの飽和や層間の信号伝播を検討した [@glorot2010understanding]。HeらはPReLUと整流型活性化に適した初期化を提案し、ImageNetで評価した [@he2015rectifiers]。改善を活性化単独の効果とみなすには初期化や構造を統制した比較が必要である。

## 限界・関連知識

ReLUは勾配の大きさや生きたユニットの数を保証しない。GELU、SiLU、ゲート付きFFNなどは後続の設計であり、計算精度・用途との関係も別に評価する。[表現能力](../neural-network-expressivity/neural-network-expressivity.md)、[初期化](../weight-initialization/weight-initialization.md)、[深層学習の再興](../deep-learning-revival/deep-learning-revival.md)を参照。

入力勾配そのものを正則化する目的では活性化関数の高階微分が重要になる。[自然入力勾配による敵対的堅牢性](../natural-input-gradients-rodriguez-munoz-2024/natural-input-gradients-rodriguez-munoz-2024.md)はReLU・GeLU・SiLUの統制比較と混合二階微分の関係を解説する。

## 調査範囲

原理・例は独自の解説。参照文献は既存記事の書誌または今回確認した公開書誌・抄録に基づく。実験条件・定理の完全な精読と独立再現は未実施。
