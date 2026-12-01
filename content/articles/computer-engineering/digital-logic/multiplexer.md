---
schema_version: 2
id: multiplexer
title: "マルチプレクサ"
summary: "制御信号によって複数の入力から一つを選択する組合せ回路。"
kind: concept
domains: [computer-engineering, computer-science]
aliases: [MUX, セレクタ, multiplexer]
prerequisites: [combinational-logic]
concept:
  definition: "選択信号によって指定されたデータ入力を出力へ接続する論理回路。"
  significance: "演算器の入力選択、レジスタの更新制御、データ経路の共有に使われる。"
  scope: "信号極性、入力幅、伝搬遅延、未使用の選択符号を考慮する。"
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 選択を論理式で表す

2入力1出力のマルチプレクサ（MUX）では選択ビット $s$ に応じて、データ入力 $a,b$ の一方を出力 $y$ に伝える。ここでは $s=0$ で $a$、$s=1$ で $b$ を選ぶ。

$$
y=\overline s a+sb
$$

上線はNOT、積はAND、加算はORである。$s=0$ なら第2項が0となり $y=a$、$s=1$ なら第1項が0となり $y=b$ となる。これは入力条件から直接合成できる [@ward-combinational, sec. 7.6.1]。

| $s$ | $a$ | $b$ | $y$ |
| --- | --- | --- | --- |
| 0 | 0 | 任意 | 0 |
| 0 | 1 | 任意 | 1 |
| 1 | 任意 | 0 | 0 |
| 1 | 任意 | 1 | 1 |

任意とは選択されない入力の値が出力の安定値に影響しないという意味であり、物理的に入力を未接続にしてよいという意味ではない。

## 幅と入力数の拡張

幅 $w$ ビットの2入力MUXは、同一の選択信号を共有する $w$ 個の1ビットMUXで構成できる。$w$ はデータ列の幅である。4入力なら2ビットの選択信号を用い、2入力MUXを木状に接続して構成できる。段数の増加は遅延や配線量に影響する。

入力数とデータ幅は異なる設計変数である。例えば4入力8ビットMUXは4本の8ビットデータ列から1本を選ぶ。

## 状態更新との接続

MUXの一方の入力に新データ、もう一方に保持中の値を与えれば更新・保持を選べる。ただしMUX単体は状態を保存しない。安定な記憶には適切なフィードバックや記憶素子が必要である [@ward-sequential, sec. 8.2.1.1]。

## 関連知識

[デコーダとエンコーダ](decoder-encoder.md)は符号と選択線の変換を担い、MUXは実際のデータを選択する。[ラッチ](digital-latch/digital-latch.md)や[順序論理回路](sequential-logic/sequential-logic.md)では選択を状態保持・更新に利用できる。
