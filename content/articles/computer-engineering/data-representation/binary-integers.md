---
schema_version: 2
id: binary-integers
title: "二進整数と2の補数"
summary: "位取り記数法、固定幅の整数、加減算とオーバーフローを統一的に理解する。"
kind: concept
domains: [computer-engineering, computer-science]
aliases: [two's complement, 2の補数, 二進数]
prerequisites: [digital-representation]
concept:
  definition: "二進数は各桁に2のべき乗の重みを与える。2の補数では最上位桁の重みを負とする。"
  significance: "符号付き・符号なし整数を同じ加算回路で処理できる理由を理解する。"
  scope: "固定幅の演算と数学上の整数演算、言語やISAが定めるオーバーフロー規則は区別する。"
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 位取り記数法

$n$ ビットの符号なし整数 $U$ は、各ビット $b_i\in\{0,1\}$ について

$$
U=\sum_{i=0}^{n-1}b_i2^i
$$

で求まる。$i=0$ が最下位桁である。例えば10110は16+4+2=22。16進数は4ビットを1桁として表せるため、この例は16進数16である。逆変換は2で割った余りを最下位桁から並べればよい。

## 2の補数の数学的意味

固定幅 $n$ のビット列を2の補数として解釈する場合、

$$
V=-b_{n-1}2^{n-1}+\sum_{i=0}^{n-2}b_i2^i
$$

となる。$V$ は符号付き整数で、範囲は $-2^{n-1}$ から $2^{n-1}-1$。8ビットでは -128 から127である。同じビット列でも解釈により意味が変わる。

下位 $n$ ビットだけを残す加算は $2^n$ を法とする演算である。ビット反転は $U$ を $2^n-1-U$ に変えるので、さらに1を加えると $2^n-U$ となり、法 $2^n$ で $-U$ と合同になる。

例として4ビットで6-4を求める。4は0100、その反転は1011、1を足すと1100。0110+1100=10010の下位4ビット0010が答え2となる。

## オーバーフロー

4ビット符号付きの7+1は0111+0001=1000となり、結果を符号付きとして読むと-8になる。数学的な8は表現範囲外である。逆に符号なしでは8は範囲内なので、桁上がりと符号付きオーバーフローは同じではない。RV32IのADD/SUBは下位32ビットを結果にするが、すべてのプログラミング言語がこの挙動を保証するわけではない [@riscv-rv32i-2-1]。

## 関連知識

[加減算器](../digital-logic/binary-adder.md)ではこの合同式を回路化する。[浮動小数点](floating-point.md)は異なる表現範囲と誤差の問題を持つ。[ニューラルネットワークの量子化](../../artificial-intelligence/efficient-computing/neural-network-quantization.md)では低ビット幅の整数の範囲と演算途中の幅が重要となる。
