---
schema_version: 2
id: recurrent-state-space-models
title: RNN・LSTM・状態空間モデル
summary: 系列を内部状態に蓄積する再帰モデルの原理と、入力依存の選択的状態空間を理解する。
kind: survey
domains: [artificial-intelligence]
tags: [RNN, LSTM, SSM, Mamba]
survey:
  question: |-
    系列を内部状態に蓄積する設計はAttentionとどう異なるか。
  scope: |-
    RNN、LSTM、SSM、選択的SSMの代表原理。
  organizing_principle: |-
    系列方向の状態更新、入力依存選択、位置間比較、深さ方向の反復を区別する。
  synthesis: |-
    再帰モデルは有限状態に過去を要約し、Mambaは入力依存で更新を変える。
  limitations: |-
    状態容量、長距離検索、長さ外挿、実測性能の比較条件に依存する。
  open_questions: |-
    長文脈検索、学習と推論の効率、SSM・Attentionの同条件比較。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 概説

系列処理には全ての位置を直接比較するAttentionと、過去を内部状態に要約しながら処理する再帰型の設計がある。RNN、LSTM、State Space Model（SSM）は後者の考え方に属する。Mambaは入力に応じて状態の更新を変える選択的SSMを提案した [@gu2023mamba]。

## 背景と原理

RNN（Recurrent Neural Network）の基本形は $h_t=\phi(W_hh_{t-1}+W_xx_t+b)$ である。$x_t$ は時刻 $t$ の入力、$h_t$ は内部状態、$W_h,W_x,b$ は学習パラメータ、$\phi$ は活性化関数である。時間方向に同じ変換を繰り返すため、過去の情報を状態に保持できる一方、誤差信号が多数のJacobianの積を通る。

LSTM（Long Short-Term Memory）は状態への書込み・保持・読出しをゲートで制御する。現代の代表的なforget gate付きの形式では

$$
c_t=f_t\odot c_{t-1}+i_t\odot\tilde c_t,\qquad
h_t=o_t\odot\tanh(c_t)
$$

となる。$c_t$ は記憶状態、$f_t,i_t,o_t$ はそれぞれ忘却・入力・出力ゲート、$\tilde c_t$ は書込み候補、$\odot$ は成分ごとの積である。例えばある成分で忘却率0.99、書込み0なら10ステップ後も初期値の約90%が残る。ゲート付きの経路は長期依存を扱うための構造であり、任意長の記憶を保証するものではない。1997年の原型と後のforget gate付き形式は区別する。

### State Space Model

線形の離散状態空間モデルを

$$
h_t=Ah_{t-1}+Bx_t,\qquad y_t=Ch_t+Dx_t
$$

と書く。$A$ は状態遷移、$B$ は入力から状態への写像、$C$ は状態から出力への写像、$D$ は直接経路である。初期状態0かつ係数一定なら $h_t=\sum_{k=1}^t A^{t-k}Bx_k$ となり、過去入力の重み付き和として書ける。これは再帰と畳み込みの関係を示す。例えば一次元で $A=0.5,B=1$ なら、過去の入力は1ステップ経過ごとに半分の寄与になる。

Mambaでは入力依存の状態空間パラメータによって、どの情報を保持するかを変化させる。係数一定の単純な畳み込みとしては扱えないため、並列scanとハードウェアを考慮した実装を組み合わせる。原著は系列長に対する線形の計算スケーリングと複数のモダリティでの評価を報告した。これは全ての系列タスクでAttentionより優れることを意味しない。

## 系譜と比較

| 構造 | 過去の扱い | 主要な制約 |
| --- | --- | --- |
| RNN・LSTM | 状態に逐次蓄積 | 長距離情報の保持・訓練の並列性 |
| 密な自己Attention | 位置間の直接比較 | 系列長の二乗に対応するスコア計算 |
| 選択的SSM | 入力依存の状態更新 | 固定サイズ状態の情報圧縮・カーネル実装 |

位置方向の再帰と、同一入力に対して共有変換を反復するUniversal Transformerの深さ方向の計算は別である。

## 限界と今後の問い

長文脈での正確な情報検索、状態の次元と容量、学習時と推論時の速度、メモリ帯域、系列長の外挿を同条件で比較する必要がある。S4、Mamba-2、Attentionとのハイブリッドの詳細は次の調査対象である。

## 詳細記事への入口

- [RNN・LSTM・BPTT](../lstm-recurrent-networks/lstm-recurrent-networks.md)
- [S4・Mamba](../selective-state-space-models/selective-state-space-models.md)
- [Looped Transformer・適応的計算深度](../looped-transformer/looped-transformer.md)

## 関連知識

- [AttentionとTransformer](../attention-transformer/attention-transformer.md)
- [表現能力](../neural-network-expressivity/neural-network-expressivity.md)

## 調査範囲

初稿（2026-11-28）。原理・具体例は独自の解説である。代表文献の公開書誌・抄録は一部照合したが、既存登録を含む全件の独立照合、本文・定量結果の精査、独立再現は未完了。
