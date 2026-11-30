---
schema_version: 2
id: out-of-distribution-detection
title: "Out-of-Distribution（OOD）検出"
summary: "未知の入力を保留する問題と分類信頼度の限界を理解する。"
kind: method
domains: [artificial-intelligence, mathematics]
method:
  problem: |-
    既知分布に属さない入力を検出して予測を保留する。
  principle: |-
    分類器の信頼度等のスコアを閾値で判定する。
  applicability: |-
    既知・未知分布を定義し、閾値選択と独立テストを分ける。
  limitations: |-
    softmax値は分布所属確率ではなく、未知分布は多様であり敵対的頑健性とも別である。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

学習対象分布 $P_{\rm in}$ と運用中の未知分布 $P_{\rm out}$ を区別する。入力 $x$ に対してスコア $s(x)$ を計算し、閾値で受理・保留を決める。最大softmax確率を利用するbaselineは既存分類器をそのまま用いる [@hendrycks2017baseline]。高いsoftmax値は既知クラス間での相対的確信であり、既知分布に属する確率ではない。

例えば既知100件のうち95件を受理し、未知100件のうち30件も受理する閾値なら、既知受理率は95%、未知の誤受理率は30%である。閾値を変えると双方が変わる。AUROCはスコアによる順位の性質を測るが、実際の運用閾値での誤受理率も必要である。

## 限界

未知分布は単一ではなく、近いクラス、異常なセンサ値、環境変化で性能が異なる。未知分布を評価で使って閾値を調整した場合は別の未知分布をテストに残す。OOD検出は敵対的摂動に対する頑健性と同義でない。[校正](../probability-calibration/probability-calibration.md)、[品質保証](../ml-quality-assurance/ml-quality-assurance.md)を参照。

## 調査範囲

数式・例は独自解説。参照文献は既存書誌または今回確認した公開書誌・抄録に基づく。実験条件・定理の完全な精読と独立再現は未実施。
