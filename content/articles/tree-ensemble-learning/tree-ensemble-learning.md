---
schema_version: 2
id: tree-ensemble-learning
title: 決定木・アンサンブル・勾配ブースティング
summary: 深層学習以外の主要な機械学習の系統として決定木の加法モデルと勾配ブースティングを整理する。
kind: survey
domains: [artificial-intelligence]
tags: [Decision Tree, Ensemble, Gradient Boosting, XGBoost]
survey:
  question: |-
    決定木を組み合わせて予測を改善する原理は何か。
  scope: |-
    決定木、bagging、boosting、勾配ブースティング、XGBoost。
  organizing_principle: |-
    弱学習器の構造、平均化と逐次追加、損失と計算効率を区別する。
  synthesis: |-
    勾配ブースティングは損失を改善する木を順に加える方式であり、深層学習とは異なる設計である。
  limitations: |-
    特徴・データ量・欠損・調整・分布変化に依存し、多数の木の統合は単純に説明可能とは限らない。
  open_questions: |-
    同一評価分割・調整予算・資源での木モデルとニューラルモデルの比較、後続手法の精査。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 概説

第三次AIブーム以降の研究は深層学習だけではない。表形式データを扱う決定木のアンサンブルも実用的な機械学習の重要な系統である。勾配ブースティングは損失を改善する弱学習器を順に追加する。XGBoostは木ブースティングの学習を大規模化する実装とアルゴリズムを提案した。

## 原理

決定木 $f(x)$ は特徴値に対する分岐を順に評価し、到達した葉で予測する。複数の木の平均を取るbaggingと、既存モデルの誤りを補正する木を順に追加するboostingは異なる。

ブースティングの加法モデルは

$$
F_m(x)=F_{m-1}(x)+\eta f_m(x)
$$

と表せる。$m$ は追加した木の番号、$F_{m-1}$ は既存モデル、$f_m$ は新しい木、$\eta>0$ は学習率である。二乗誤差では残差 $r_i=y_i-F_{m-1}(x_i)$ が負勾配に相当し、新しい木をこの残差に適合させることができる。例えば予測2、正解5、新しい木の予測3、学習率0.1なら予測は2.3に更新される。

一般の損失では一次・二次の微分に基づく近似を用い、葉の出力や分岐を選ぶ方法もある。XGBoostは疎な入力への対応、近似的な木構築、キャッシュや分散処理等を含む実装を報告した [@chen2016xgboost]。

## 限界と今後の問い

表形式データでの性能は特徴表現、データ量、欠損、チューニング、分布変化に依存する。決定木の分岐が見えることと、多数の木を統合したモデル全体が説明可能であることは異なる。ニューラルネットとの優劣は同じ評価分割、調整予算、計算資源で比較する必要がある。Random Forest、LightGBM、CatBoost、カーネル法、確率的グラフィカルモデルの詳細は別途調査する。

## 関連知識

- [ニューラルネットの最適化](../neural-network-optimization-implicit-bias/neural-network-optimization-implicit-bias.md)
- [品質保証](../ml-quality-assurance/ml-quality-assurance.md)
- [計算効率](../efficient-neural-computing/efficient-neural-computing.md)
- [GNN・SNN・ニューロシンボリックAI（概説）](../alternative-architectures/alternative-architectures.md)

## 調査範囲

初稿（2026-11-28）。原理・具体例は独自の解説である。代表文献の公開書誌・抄録は一部照合したが、既存登録を含む全件の独立照合、本文・定量結果の精査、独立再現は未完了。
