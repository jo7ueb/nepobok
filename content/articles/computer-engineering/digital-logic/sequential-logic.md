---
schema_version: 2
id: sequential-logic
title: "順序論理回路"
summary: "内部状態によって過去の入力の影響を保持し、時間方向の計算を実現する回路。"
kind: concept
domains: [computer-engineering, computer-science]
aliases: [順序回路, sequential logic]
prerequisites: [combinational-logic]
concept:
  definition: "出力または次状態が現在の入力と保存された状態に依存するディジタル回路。"
  significance: "レジスタ、カウンタ、制御回路など、複数の時点にわたる処理を実現する。"
  scope: "本記事は主に共通クロックに従う同期式のモデルを扱う。"
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 状態が必要になる理由

入力が同じでも、以前に受け取ったデータや実行済みの処理に応じて異なる出力が必要になることがある。例えば入力ビット列に含まれる1の個数が偶数か奇数かを逐次判定する回路では、今の1ビットだけでなく、それ以前の個数の偶奇を記憶する必要がある。

同期式回路の一般的なモデルは次のように表せる [@ward-fsm, sec. 9.2]。

$$
q_{k+1}=f(q_k,x_k),\qquad y_k=g(q_k,x_k)
$$

$k$ はクロック周期の番号、$q_k$ は現在の状態、$x_k$ は入力、$q_{k+1}$ は次状態、$y_k$ は出力である。$f$ は状態遷移を、$g$ は出力を計算する関数である。状態は過去の入力の影響を圧縮して表す。出力が状態だけで決まる設計もある。

偶奇の例では $q=0$ を偶数、$q=1$ を奇数とし、入力 $x$ が1のときのみ反転する。次状態は $q_{k+1}=q_k\oplus x_k$ であり、$\oplus$ はXORである。初期状態を0にすれば入力列1, 1, 0, 1に対して状態は1, 0, 0, 1と変化する。

## 記憶と計算の分離

組合せ回路で次状態を計算し、記憶素子でその結果を保持する。保持された状態は次の計算へ戻される。このフィードバックは記憶素子で区切られており、単なる組合せループとは異なる。典型的な同期回路ではフリップフロップを用いる。

クロックは状態更新の基準であって、電源投入時の初期値を保証するものではない。必要ならリセットなどの初期化を仕様化する。またクロックを持たない非同期式の順序回路も存在するため、順序論理の定義自体にはクロックは必須ではない [@ward-sequential, ch. 8]。

## 関連知識

[ラッチ](digital-latch/digital-latch.md)と[Dフリップフロップ](d-flip-flop/d-flip-flop.md)は状態の保存を担う。[有限状態機械](finite-state-machine.md)は状態遷移と出力を抽象的に設計するためのモデルである。[AIアクセラレータとデータフロー](../../artificial-intelligence/efficient-computing/ai-accelerator-architecture.md)のような計算機構造にもデータ保持と組合せ計算の分離が関係する。
