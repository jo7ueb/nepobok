---
schema_version: 2
id: binary-adder
title: "二進加減算器とキャリー高速化"
summary: "半加算器・全加算器から固定幅の加減算と高速化の構造を導く。"
kind: concept
domains: [computer-engineering, computer-science]
aliases: [half adder, full adder, ripple carry, carry lookahead, CLA]
prerequisites: [binary-integers, cmos-logic]
concept:
  definition: "加算器は二進数の各桁の和と桁上がりを計算する組合せ回路。"
  significance: "算術論理演算器を構成し、回路規模とクリティカルパスの設計を理解する。"
  scope: "固定幅の整数演算と理想ゲート遅延モデルを扱い、物理実装の性能は別途検証する。"
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 一桁の加算

二つのビット $a,b$ を足す半加算器（HA）の和 $s$ と桁上がり $c$ は $s=a\oplus b,\ c=ab$ となる。$\oplus$ はXOR、積はANDである。通常の整数として $a+b=s+2c$ が成り立つ。

全加算器（FA）は下位桁からのキャリー $c_i$ も加える。和と次のキャリーは

$$
s_i=a_i\oplus b_i\oplus c_i,\qquad
c_{i+1}=a_ib_i+(a_i\oplus b_i)c_i
$$

である。右辺の $+$ はOR。$a_i,b_i$ は第$i$桁のビット。例えば1+0にキャリー1を加えると和0、次のキャリー1となる。二つの半加算器とキャリーを合成するORで構成できる [@ward-adder-lab]。

## 複数桁と加減算の共有

最下位桁のキャリー入力を0とし、全加算器を下位から上位へ接続するリップルキャリー方式では、最悪時にキャリーが全桁を通る。幅 $n$ の加算結果の下位 $n$ ビットは法 $2^n$ の和である。

減算選択信号 $m$ を使い、各桁の第2入力を $b_i\oplus m$、初期キャリーを $c_0=m$ とすれば、$m=0$ で加算、$m=1$ で $A+\overline B+1$ すなわち減算となる。ここで $A,B$ はビット列全体であり、上線は全ビット反転を意味する。[2の補数](../data-representation/binary-integers.md)の数学と回路構造を結び付ける例である。

符号付き加算・減算のオーバーフローは、最上位桁へのキャリーと最上位桁からのキャリーが異なることで検出できる。符号なし加算の最終キャリーとは区別する。

## キャリールックアヘッド

第$i$桁の生成を $g_i=a_ib_i$、伝播を $p_i=a_i\oplus b_i$ と定義すると

$$
c_{i+1}=g_i+p_i c_i
$$

と表せる。次の桁に代入して展開すれば

$$
c_2=g_1+p_1g_0+p_1p_0c_0
$$

となる。$c_1$ の確定を待たず、入力から直接 $c_2$ を計算できる。複数桁のブロックをまとめると、上位Hと下位Lの生成・伝播は $G=G_H+P_HG_L,\ P=P_HP_L$ で合成できる。この合成を木状に行うことで、理想的な有界ファンインのモデルではキャリー計算の論理深さを線形から対数オーダーへ抑えられる [@ward-design-tradeoffs]。

ただしゲート数、ファンアウト、配線、レイアウトの負担が増える。高速な方式が常に省電力・省面積とは限らない。

## 関連知識

[CMOS論理ゲート](cmos-logic/cmos-logic.md)は物理実装の基礎、[CPUと命令セット](../architecture/processor-isa/processor-isa.md)は加算器の利用先である。[AIアクセラレータとデータフロー](../../artificial-intelligence/efficient-computing/ai-accelerator-architecture.md)では多数の積和演算器を配置するため、幅・蓄積精度・配線・データ供給が重要となる。
