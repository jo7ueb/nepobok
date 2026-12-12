---
schema_version: 2
id: li-2024-single-step-adversarial-training
title: "Revisiting single-step adversarial training for robustness and generalization"
summary: "単一ステップ敵対的学習が途中で強い攻撃への耐性を急に失う問題を抑えたい。 単一ステップ攻撃に対する見かけの耐性と、より強い攻撃での耐性を分けて評価する必要がある。"
kind: work
domains: [artificial-intelligence, mathematics, information-security]
tags: [敵対的頑健性, 文献レビュー]
review:
  motivation: |-
    単一ステップ敵対的学習が途中で強い攻撃への耐性を急に失う問題を抑えたい。
  insight: |-
    損失の局所線形性が崩れると、単一ステップ攻撃が内側最適化を十分に近似できなくなるという観点をとる。
  proposed_method: |-
    一次近似誤差を抑える正則化を用いるSEATを提案する。
  validation: |-
    著者はCIFAR-10、L∞半径8/255、PGD-50評価で頑健精度51%を報告し、10ステップ学習法と同程度の性能を約3%の計算コストで得たとする（抄録）。
  findings: |-
    単一ステップ攻撃に対する見かけの耐性と、より強い攻撃での耐性を分けて評価する必要がある。
  limitations: |-
    計算コストの定義、モデル・攻撃詳細、再開始、AutoAttackの結果、正則化の理論は未精査。報告値は他の設定に一般化できない。
reviewed_works: [li2024single-step]
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 破滅的過学習と単一ステップ攻撃

[@li2024single-step] はFGSMなどの単一ステップ攻撃で学習したモデルが、ある時点から反復攻撃に対する頑健性を急激に失う破滅的過学習を扱う。訓練時の弱い攻撃に対する精度が改善していても、強い攻撃への頑健性を獲得できているとは限らない。

## 一次近似が破れると何が起こるか

L∞制約で一次近似した損失の最大化は $\delta=\varepsilon\operatorname{sign}(\nabla_x\ell)$ で実現できる。しかしこれは近似した目的の解であり、真の非線形損失の最大点とは限らない。例えば半径1で損失を説明用に $\ell(t)=t+3t^2-3t^3$、初期点0とすると勾配は正なのでFGSMは1を選ぶが、$t=0.7$ の損失は1より大きい。勾配がゼロでなくても有限ステップでの近似は不十分になり得る。

原著はFGSM学習と反復型の学習を比較し、破滅的過学習時に一次近似誤差が急増する観測を報告する（図1）。SEATはこの近似の破れを抑える正則化を加える。正則化の厳密な式は公開範囲から確認できていないので、[Qin et al. (2019)](qin-2019-adversarial-local-linearization.md) のLLRと同一とは扱わない。

## 報告値を読む

公式抄録ではCIFAR-10、L∞半径8/255、PGD-50評価で51%の頑健精度を報告する。10ステップの反復型学習と同程度の性能を約3%の計算コストで得たという主張である。計算コストの対象、測定環境、再開始数、他攻撃への耐性は本文で確認する必要がある。

## 頑健性の喪失の種類

この研究は弱い内側最適化が適切な攻撃を生成しなくなる問題に焦点を当てる。[Wei et al. (2025)](wei-2025-cross-class-features-adversarial-training.md) が扱う通常の頑健過学習は、強い攻撃で学習していてもテスト頑健精度が低下する現象であり、同一視できない。

原典：[出版社公開抄録・導入](https://www.sciencedirect.com/science/article/abs/pii/S0031320324001079)。2026-12-12確認。本文の取得に制約があり、正則化式、理論証明、全実験は未精査。本稿は公開範囲に基づく限定レビュー。
