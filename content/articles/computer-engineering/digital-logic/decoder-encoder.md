---
schema_version: 2
id: decoder-encoder
title: "デコーダとエンコーダ"
summary: "選択信号と符号化されたビット列を相互変換する回路の原理と制約。"
kind: concept
domains: [computer-engineering, computer-science]
aliases: [decoder, encoder, one-hot]
prerequisites: [combinational-logic]
concept:
  definition: "デコーダは符号を選択信号に変換し、エンコーダは有効な選択信号を符号に変換する。"
  significance: "アドレス選択、命令デコード、割込みの優先順位付けの基本となる。"
  scope: "有効レベル、入力の一意性、イネーブル条件を明示する必要がある。"
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 表現の変換

$n$ ビットの符号を $2^n$ 本の選択線に展開するアクティブHighのデコーダでは、安定した入力に対してちょうど1本が1となる。これをone-hot表現という [@ward-combinational, sec. 7.8.3.1]。$n$ は入力ビット数である。

2ビットの入力を $a_1,a_0$（上位、下位）とすると、

| 入力 | 有効になる出力 |
| --- | --- |
| 00 | $y_0$ |
| 01 | $y_1$ |
| 10 | $y_2$ |
| 11 | $y_3$ |

$$
y_0=\overline{a_1}\overline{a_0},\quad
y_1=\overline{a_1}a_0,\quad
y_2=a_1\overline{a_0},\quad
y_3=a_1a_0
$$

各出力は対応する入力条件をANDで判定する。上線はNOT、積はANDを表す。複数のアドレスを持つ回路で対象のブロックだけを有効にする用途に使える。

## 逆変換が成立する条件

4本の入力 $x_0,\ldots,x_3$ のうち1本だけが1なら、2ビットの符号 $b_1,b_0$ は

$$
b_1=x_2+x_3,\qquad b_0=x_1+x_3
$$

で得られる。$+$ はORであり、上位ビットが1になる番号は2と3、下位ビットが1になる番号は1と3だからである。

全入力が0の場合もこの式は00を返すため、有効な $x_0=1$ と区別できない。複数入力が1の場合も、例えば $x_1=x_2=1$ なら11となり、一意な逆変換ではない。有効フラグや優先順位を仕様として追加する。優先エンコーダの実製品例はTIのSN74HC148である [@ti-hc148]。

## 実装上の注意

デコーダにはアクティブLow出力、イネーブル入力付き、全符号を使わないものもある。例えばメモリ選択用のSN74HC138は3入力8出力のデコーダである [@ti-hc138]。信号の極性や選択条件は個別仕様で確認する。論理式は安定時の動作であり、切替時のグリッチが存在しないことまでは保証しない。

## 関連知識

[組合せ論理回路](combinational-logic.md)の一種であり、[マルチプレクサ](multiplexer.md)の選択制御や[有限状態機械](finite-state-machine/finite-state-machine.md)の出力の復号にも用いられる。
