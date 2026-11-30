---
schema_version: 2
id: neural-normalization
title: "Batch Normalization・Layer Normalization"
summary: "正規化の統計を取る軸と学習・推論の違いを理解する。"
kind: method
domains: [artificial-intelligence, mathematics]
method:
  problem: |-
    学習中の信号の尺度や分布を調整する。
  principle: |-
    平均と分散等を用い、BNはバッチ統計、LNは例内統計で正規化する。
  applicability: |-
    統計を取る軸、学習と推論の挙動、構造内の適用位置を選ぶ。
  limitations: |-
    尺度情報の喪失、分布変化、数値誤差があり、勾配安定性の保証ではない。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

正規化は対象となる値の集合 $S$ について平均 $\mu$、分散 $v$ を求め、

$$
y_i=\gamma_i(x_i-\mu)/\sqrt{v+\epsilon}+\beta_i
$$

と変換する。$\epsilon>0$ は数値安定化、$\gamma_i,\beta_i$ は学習可能なアフィン変換である。添字は手法に応じて特徴等に対応する。重要なのは集合 $S$ の定義である。

入力が2例×2特徴で $(1,3),(5,7)$ のとき、BNの特徴別平均は $(3,5)$、LNの例別平均は1例目2、2例目6である。BNで正規化した1例目は概ね $(-1,-1)$、LNでは $(-1,1)$ となる。実際のCNNでは空間次元も含めてBN統計を取る場合がある。

| 比較 | BN | LN |
| --- | --- | --- |
| 統計 | バッチ・必要に応じ空間方向 | 同一例の指定特徴方向 |
| 推論 | 通常は蓄積した統計 | 入力ごとに計算 |
| 小バッチ | 統計の変動に注意 | バッチ数に直接依存しない |

## 系譜・評価

BNは深層学習の訓練効率を改善する方法として提案された [@ioffe2015batchnormalization]。LNは各例内の統計を利用する方法として提案された [@ba2016layernorm]。BNの提案動機であるInternal Covariate Shiftと実際の最適化改善の因果関係は区別する。

## 限界

正規化により失われる尺度情報、分布変化時のBN統計、Transformer内の正規化の位置、低精度演算の誤差が設計課題である。正規化を使うだけで勾配安定性が保証されるわけではない。[初期化](../weight-initialization/weight-initialization.md)、[残差接続](../residual-learning/residual-learning.md)を参照。

## 調査範囲

原理・例は独自の解説。参照文献は既存記事の書誌または今回確認した公開書誌・抄録に基づく。実験条件・定理の完全な精読と独立再現は未実施。
