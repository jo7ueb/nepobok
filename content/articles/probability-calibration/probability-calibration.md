---
schema_version: 2
id: probability-calibration
title: "予測確率の校正と信頼度"
summary: "信頼度と経験的な正答頻度を比較し、温度調整の性質を理解する。"
kind: method
domains: [artificial-intelligence, mathematics]
method:
  problem: |-
    分類器の信頼度を実際の正答頻度と整合させる。
  principle: |-
    信頼度別の正答頻度を比較し、温度調整でlogitの尺度を調整する。
  applicability: |-
    独立した校正データと評価データ、用途に対応した閾値・群ごとの評価。
  limitations: |-
    分布変化・少数群・ラベル誤りに影響され、平均校正が個別入力の真の確率を保証しない。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

予測クラスの信頼度 $c$ と正答指標 $a$ について、校正は理想的に $\Pr(a=1\mid c=p)=p$ を要求する。例えば信頼度0.8の100件中60件が正解なら、その集合では過信が0.2ある。

Expected Calibration Error（ECE）の代表形は $\sum_b(n_b/n)|\operatorname{acc}(b)-\operatorname{conf}(b)|$ である。$b$ は信頼度のbin、$n_b$ は件数。binの幅や標本数で値が変わり、誤差が相殺されることもある。対数損失・Brier score等も評価に用いる。

Temperature Scalingは $p_i=\operatorname{softmax}(z/T)_i$ として検証データ上で $T>0$ を調整する [@guo2017calibration]。logitの順序は変えないのでargmax分類の精度は通常変わらない。例えばlogit (2,0) の最大確率は $T=1$ で約0.881、$T=2$ で約0.731となる。

## 限界

学習分布と異なる入力、少数群、誤ったラベル、閾値付近での信頼性を個別に評価する。平均校正が良くても各入力の真の正答確率が分かるとは限らない。[品質保証](../ml-quality-assurance/ml-quality-assurance.md)、[OOD検出](../out-of-distribution-detection/out-of-distribution-detection.md)を参照。

## 調査範囲

数式・例は独自解説。参照文献は既存書誌または今回確認した公開書誌・抄録に基づく。実験条件・定理の完全な精読と独立再現は未実施。
