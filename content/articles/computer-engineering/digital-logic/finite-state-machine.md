---
schema_version: 2
id: finite-state-machine
title: "有限状態機械"
summary: "状態と遷移の仕様を組合せ論理と記憶素子からなる同期回路へ変換する。"
kind: concept
domains: [computer-engineering, computer-science]
aliases: [FSM, finite state machine, 状態機械]
prerequisites: [sequential-logic, d-flip-flop, decoder-encoder]
concept:
  definition: "有限個の状態と、現在状態・入力から次状態および出力を決める規則を持つ抽象モデル。"
  significance: "制御装置の動作仕様と実装を分離し、網羅的な遷移検証を可能にする。"
  scope: "ここでは決定的な同期式の有限状態機械を扱う。状態数とビット幅、未使用符号、初期化を区別する。"
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 状態と遷移

有限状態機械（FSM）は、有限の状態集合 $S$、入力集合 $X$、出力集合 $Y$、初期状態 $s_0$、遷移関数 $\delta$、出力関数 $\lambda$ によって仕様を表す。各時刻の現在状態 $s$ と入力 $x$ から $\delta(s,x)$ を求める。Moore型では出力は $\lambda(s)$、Mealy型では $\lambda(s,x)$ となる [@ward-fsm, secs. 9.2–9.2.3]。

状態遷移図は状態を頂点、遷移を有向辺にした表現である。決定的で完全な仕様では、各状態と入力の組に対し次状態が一つ存在する。

## 独立した設計例：4周期の制御信号

入力のない同期式制御器で、待機、準備、処理、完了の4状態を一周期ずつ循環させる。完了状態でだけ出力 $v$ を1にする。2個のD-FFで状態を符号化する。

| 現在状態 | $q_1q_0$ | 次状態 $d_1d_0$ | $v$ |
| --- | --- | --- | --- |
| 待機 | 00 | 01 | 0 |
| 準備 | 01 | 10 | 0 |
| 処理 | 10 | 11 | 0 |
| 完了 | 11 | 00 | 1 |

$q_1,q_0$ は現在状態を保持するビット、$d_1,d_0$ は各D-FFに与える次状態ビットである。表で出力が1となる条件を集めれば、

$$
d_0=\overline{q_0},\qquad
d_1=\overline{q_1}q_0+q_1\overline{q_0}
=q_1\oplus q_0,\qquad v=q_1q_0
$$

となる。上線はNOT、積はAND、$+$ はOR、$\oplus$ はXORである。D-FF2個、反転、XOR、ANDから構成できる。初期状態を00に設定してクロックを与えると00、01、10、11、00と進み、出力は完了周期だけ1になる。これは論理的な導出例であり、実機測定ではない。

## 状態符号化と検証

$N$ 個の状態を区別するための最小ビット数は $\lceil\log_2 N\rceil$ である。$N$ は状態数、天井記号は切り上げを表す。例えば5状態には3ビットが必要で、8通りのうち3通りが未使用になる。状態ごとに1ビットを割り当てるone-hot方式など、最小ビット数以外の符号化も存在する。ビット数、論理回路規模、速度のトレードオフを考える [@ward-fsm, secs. 9.2.4–9.2.5]。

仕様の完全性は論理レベルの要件である。未使用符号が生じた場合に回復させるか、到達しないという前提のもとで未規定にするかを選ぶ必要がある。前者でもすべての故障を検出できるわけではない。初期化、非同期入力の同期化、タイミング成立、出力のグリッチも別途検証する。

## 関連知識

[順序論理回路](sequential-logic.md)は実装の一般モデル、[Dフリップフロップ](d-flip-flop/d-flip-flop.md)は状態記憶の基本素子、[デコーダとエンコーダ](decoder-encoder.md)は状態符号と出力の変換を担う。
