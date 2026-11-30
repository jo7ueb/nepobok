---
schema_version: 2
id: reasoning-search-verification
title: "Chain-of-Thought・探索・検証器"
summary: "中間解の生成、複数候補の探索、過程と結果の評価を区別する。"
kind: method
domains: [artificial-intelligence, mathematics]
method:
  problem: |-
    単一の生成候補に含まれる推論誤りを減らす。
  principle: |-
    複数の中間解・最終回答を生成し、一致度や検証器で選択する。
  applicability: |-
    独立性・相関を考慮した候補生成と、正解・過程の評価が可能な課題。
  limitations: |-
    多数決や検証結果は正しさを保証しない。生成成功率と選択成功率を分ける。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

CoTは中間的な解答列を生成する方法である [@wei2022cot]。単一の候補では誤りをそのまま引き継ぐ場合がある。Self-Consistencyは複数の推論列を標本化し、最終回答の一致を集計する [@wang2023selfconsistency]。例えば5候補で回答Aが3件、Bが2件なら多数決はAであるが、Aの根拠が正しいという保証はない。

Tree of Thoughtsはトークンより大きな中間状態を単位に候補生成・評価・探索を組み合わせる [@yao2023treeofthoughts]。深さ $d$、各状態の分岐数 $b$ の全探索は最大で $b^d$ 個程度の末端を持つ。評価関数で候補を絞ると費用を抑えられるが、正解経路を枝刈りする可能性がある。

結果報酬は最終答の成否を、過程報酬は中間段階の品質を評価する。Lightmanらは数学課題で両者を比較した [@lightman2023verify]。過程評価を正確に得るにはアノテーションや検証方法が必要になる。

## 評価と限界

生成候補の中に正答が含まれる割合と、検証器がそれを選ぶ割合を分離する。計算量を揃えた比較、複数試行、正答と推論過程の忠実性の区別が必要である。実際の問題が一意解を持つとは限らない。[エージェント](../reasoning-agents-test-time-compute/reasoning-agents-test-time-compute.md)、[Looped Transformer](../looped-transformer/looped-transformer.md)を参照。

## 調査範囲

数式と例は独自解説。文献は既存書誌または今回確認した公開書誌・抄録を利用する。本文全体の精査と独立再現は未実施。
