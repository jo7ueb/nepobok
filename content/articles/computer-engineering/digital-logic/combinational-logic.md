---
schema_version: 2
id: combinational-logic
title: "組合せ論理回路"
summary: "現在の入力から出力を定める論理回路を、真理値表・論理式・伝搬遅延の観点から理解する。"
kind: concept
domains: [computer-engineering, computer-science]
aliases: [組合せ回路, combinational logic]
concept:
  definition: "安定した入力の各組合せに対して、内部状態に依存せず出力が定まるディジタル回路。"
  significance: "演算器、データ経路、アドレス選択、状態遷移の計算を構成する基本要素となる。"
  scope: "論理値が有効で、入力変化後に伝搬遅延を経て出力が安定した場合の機能モデル。"
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 入力と出力の関係

組合せ論理回路は、入力ビット列 $x$ から出力ビット列 $y$ を計算する関数 $y=f(x)$ として扱える。$x$ は入力、$y$ は出力、$f$ は回路の機能を表す。過去の入力を覚えるための状態変数は含まない。真理値表は入力の全組合せを列挙した関数の仕様であり、論理式は同じ仕様を演算で表したものである [@ward-combinational, secs. 7.1–7.3]。

例えば、2ビット入力 $a,b$ の排他的論理和（XOR）は、両者が異なるときだけ1を出力する。

| $a$ | $b$ | $y$ |
| --- | --- | --- |
| 0 | 0 | 0 |
| 0 | 1 | 1 |
| 1 | 0 | 1 |
| 1 | 1 | 0 |

出力が1になる行をそれぞれANDで表し、ORでまとめると

$$
y=\overline a b+a\overline b
$$

となる。上線はNOT（否定）、積はAND（論理積）、加算記号はOR（論理和）を意味する。通常の整数演算とは異なり $1+1=1$ である。このように出力が1となる入力条件を集める方法が積和形による合成である [@ward-combinational, sec. 7.6]。

## 構成と実装上の制約

AND、OR、NOTの組合せから任意の有限入力のブール関数を構成できる。NANDまたはNORだけでもこれらの演算を実現できるため、いずれも万能ゲートとなる。ただし、等価な論理式であってもゲート数、論理段数、配線や消費電力が同じとは限らない。

現実の回路は入力の変更に瞬時に応答しない。異なる経路の遅延によって一時的に意図しない出力（グリッチ）が生じ得る。論理的な等価性とタイミング上の正しさは独立に確認する必要がある [@ward-combinational, sec. 7.7]。真理値表の一致は安定時の機能を保証するが、タイミング検証の代わりにはならない。

## 関連知識

[デコーダ・エンコーダ](decoder-encoder.md)は情報表現の変換、[マルチプレクサ](multiplexer.md)は入力経路の選択を行う。[順序論理回路](sequential-logic/sequential-logic.md)では組合せ論理と記憶素子を組み合わせて、過去に依存する機能を実現する。
