---
schema_version: 2
id: generalization-double-descent
title: "汎化・補間・Double Descent"
summary: "経験リスクと期待リスクの差および過剰パラメータ領域を整理する。"
kind: concept
domains: [artificial-intelligence, mathematics]
concept:
  definition: |-
    期待リスクと経験リスクの差、および補間付近で誤差が変化するDouble Descent。
  significance: |-
    訓練誤差や容量だけでは未知データの性能を判断できないことを示す。
  scope: |-
    分布・標本抽出・モデル選択・最適化条件に依存し、分布内汎化と分布外頑健性を区別する。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

未知データ分布 $P$ に対するリスク $R(f)=\mathbb E_{(x,y)\sim P}\ell(f(x),y)$ と訓練集合の経験リスク $\hat R_n(f)=n^{-1}\sum_i\ell(f(x_i),y_i)$ は異なる。汎化ギャップ $R-\hat R_n$ は分布からの標本抽出やモデル選択に依存する。有限のテスト集合で得る値は期待リスクの推定である。

Zhangらはランダムなラベルにも適合できる深層ネットを実験し、表現能力だけでは実データでの良好な汎化を説明できないことを示した [@zhang2017understanding]。ラベルを記憶できる能力と、通常ラベルの下で実際に選択される解は区別する。

Belkinらは補間閾値付近でテスト誤差が増加し、さらに容量を増やすと再び低下するDouble Descentの観測を整理した [@belkin2019double]。補間とは訓練データに誤差なく適合すること。ノイズ、特徴行列の条件数、最小ノルム解の性質が関係する。全モデル・全データで二重降下が必ず観測されるわけではない。

## 実験設計と限界

訓練・検証・テストを分離し、容量を変えるときは最適化時間、停止条件、正則化も記録する。学習が未収束の点と補間解の点を混同しない。分布内汎化と分布外への頑健性も別の問題である。[暗黙的バイアス](../neural-network-optimization-implicit-bias/neural-network-optimization-implicit-bias.md)、[NTK](../neural-tangent-kernel/neural-tangent-kernel.md)、[品質保証](../ml-quality-assurance/ml-quality-assurance.md)を参照。

## 調査範囲

原理・例は独自の解説。参照文献は既存記事の書誌または今回確認した公開書誌・抄録に基づく。実験条件・定理の完全な精読と独立再現は未実施。
