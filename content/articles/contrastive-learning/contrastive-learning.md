---
schema_version: 2
id: contrastive-learning
title: "対照学習とInfoNCE"
summary: "正例と負例の相対的な類似度を学ぶ目的と表現崩壊の問題を理解する。"
kind: method
domains: [artificial-intelligence, mathematics]
method:
  problem: |-
    観測の有用な表現を正例と負例の相対関係から学ぶ。
  principle: |-
    類似度と温度を用いた候補中の正例識別を最適化する。
  applicability: |-
    意味を保つ拡張、適切な正負例、温度・表現次元の設定。
  limitations: |-
    偽負例や意味を変える拡張に注意。相互情報量との関係には仮定がある。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

観測 $x$ に対する二つの変換を $x^+,x'$ とし、同じ観測由来の表現を正例、異なる観測由来の表現を負例とする。アンカー $z$ と正例 $z^+$、候補集合 $C$ に対して

$$
L=-\log\frac{\exp(s(z,z^+)/\tau)}{\sum_{u\in C}\exp(s(z,u)/\tau)}
$$

を最小化する。$s$ は類似度、$\tau>0$ は温度、$C$ は正例を含む。例えばスコアを2,0,0としたとき正例の確率は約0.787である。温度を下げるほど高スコアの候補に分布が集中する。

SimCLRは同じ画像の異なる拡張を正例とし、大きなバッチ内の候補を使う [@chen2020simple]。対照目的の出力空間と下流タスクに使う表現の空間を射影ヘッドで分離する。

## 限界

同じクラスの異なる画像が負例になる場合がある。データ拡張が意味を変えると望ましくない不変性を誘導する。負例数、温度、表現次元、下流評価を統制する。相互情報量の下限と関連する定式化は標本化等の仮定が必要であり、単純に全ての対照目的を相互情報量最大化と呼ばない。[自己教師あり学習](../self-supervised-contrastive-learning/self-supervised-contrastive-learning.md)、[CLIP](../clip-vision-language/clip-vision-language.md)を参照。

教師ありタスクで変換候補の許容範囲自体を学習する方法として [Augerino](../augerino-learned-invariances/augerino-learned-invariances.md) がある。対照学習の正例構成とは目的が異なるが、意味を保つ拡張の範囲を考えるうえで関連する。

## 調査範囲

原理と例は独自解説。文献は既存の書誌または今回確認した公開書誌を利用した。全実験の精読・追試は未実施。
