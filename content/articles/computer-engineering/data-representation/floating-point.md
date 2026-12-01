---
schema_version: 2
id: floating-point
title: "二進小数と浮動小数点"
summary: "有限ビットで実数を近似する原理と丸め・表現範囲の制約。"
kind: concept
domains: [computer-engineering, computer-science]
aliases: [floating point, fixed point]
prerequisites: [binary-integers]
concept:
  definition: "固定小数点は桁位置を固定し、浮動小数点は仮数と指数によって尺度を変える数値表現。"
  significance: "有限精度演算の誤差、AIの低精度演算、数値計算の再現性を理解する基礎となる。"
  scope: "有限ビット幅で表現可能な値は離散的であり、非正規化数や特殊値は規格に従う。"
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 二進小数

小数点の右側の桁は $2^{-1},2^{-2},\ldots$ の重みを持つ。例えば $10.011_2=2+1/4+1/8=2.375$。一方、10進数0.1は二進数で有限桁にはならない。有限桁の二進小数は整数を2のべき乗で割った値に限られる。

固定小数点では最小刻みを一定にして整数値をスケーリングする。例えば8ビット符号付き整数に倍率 $2^{-4}$ を掛ける方式では刻みは1/16、範囲は-8から7.9375となる。

## 浮動小数点

IEEE 754のbinary32は32ビットを符号1、指数8、仮数の小数部23に分け、通常の正規化数は

$$
x=(-1)^s 2^{e-127}(1+f)
$$

と表す。$s$ は符号ビット、$e$ は指数欄の整数値（1から254）、$f$ は23ビットで表す二進小数である。例えば $s=0,e=128,f=0.25$ なら $2(1.25)=2.5$。binary64は64ビットで仮数精度53ビット、binary32は24ビットである（暗黙の先頭1を含む） [@oracle-ieee-arithmetic]。指数欄0や最大値の場合はこの通常の式を適用せず、ゼロ・非正規化数・無限大・NaNなどを別規則で扱う。

## 丸めの影響

絶対値が大きいほど隣接する浮動小数点数の間隔が広くなる。binary32では $2^{24}$ の直上にある表現可能な整数は $2^{24}+2$。最近接・偶数丸めなら $2^{24}+1$ は $2^{24}$ に丸められる。このため結合法則が実装上の演算結果では成立しない場合がある。丸めモードや例外は仕様を確認する [@oracle-ieee-arithmetic]。

## 関連知識

[整数表現](binary-integers.md)は固定幅整数の解釈を説明する。[ニューラルネットワークの量子化](../../artificial-intelligence/efficient-computing/neural-network-quantization.md)と浮動小数点の低精度化は関連するが同一ではない。例えば整数量子化では尺度やゼロ点の選択も必要となる。
