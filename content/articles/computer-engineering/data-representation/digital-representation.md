---
schema_version: 2
id: digital-representation
title: "ビットとディジタル表現"
summary: "情報を離散的な符号で表現し、連続的な物理量の上で論理値として扱うための抽象化。"
kind: concept
domains: [computer-engineering, computer-science]
aliases: [ビット, binary digit, digital abstraction]
concept:
  definition: "ビットは二つの値を取る記号であり、複数のビットの組合せで有限個の対象を符号化する。"
  significance: "物理的記憶、数値、文字、命令という異なる対象を同じビット列の処理として扱える。"
  scope: "ビット数が表現容量を定めることと、確率分布に依存する情報量、物理状態の実現を区別する。"
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 表現の容量

$n$ ビットには $2^n$ 通りの組合せがある。$n$ はビット列の長さで、各位置が独立に0または1を取るためである。8ビットは256通り、12ビットは4096通りを区別できる。現在一般的な1バイトは8ビットである。対象の種類数が $M$ なら、固定長の一意な符号に必要な最小ビット数は $\lceil\log_2 M\rceil$ となる。例えば10種類なら4ビットである。これは可能な符号の数の話であり、確率の偏りを考慮したシャノン情報量とは区別する [@ward-information, ch. 3]。

## 物理量から論理値へ

ビットは物質そのものではない。例えば電圧範囲、電荷による状態、磁化方向、光学的性質の差を読み出して論理値に対応付ける。符号と物理的状態の関係は技術ごとに異なる。電圧を使う論理回路は、入力のLow上限 $V_{IL}$、High下限 $V_{IH}$ と、出力のLow上限 $V_{OL}$、High下限 $V_{OH}$ を規定する。保証条件で

$$
NM_L=V_{IL}-V_{OL},\quad NM_H=V_{OH}-V_{IH}
$$

と定義するノイズマージンは、低・高レベルの電圧にどれだけ余裕があるかを表す。入力が有効範囲を外れる場合、論理値は保証されない。値は製品・電源・温度・負荷条件ごとに確認する [@ward-digital-abstraction, ch. 5]。

## ビット列の意味

同じ8ビット列 01000001 は、符号なし整数65、ASCIIの文字 A、あるいは機器固有の命令・設定ビットとして解釈できる。意味は型・符号化規約・命令セットなどが与える。物理的に保存する能力と、意味を正しく復元する能力は異なる。

## 関連知識

[整数表現](binary-integers.md)、[文字符号化](character-encoding.md)、[標本化と量子化](sampling-quantization.md)は意味の異なる符号化である。[CMOS論理ゲート](../digital-logic/cmos-logic/cmos-logic.md)は論理値を物理的に処理する仕組みを与える。
