---
schema_version: 2
id: world-models-dreamer
title: "世界モデルとDreamer"
summary: "潜在状態による環境予測と仮想軌道からの方策学習を理解する。"
kind: method
domains: [artificial-intelligence, mathematics]
method:
  problem: |-
    実環境の試行だけに頼らず潜在状態で将来を予測し方策を学ぶ。
  principle: |-
    潜在遷移と報酬モデルを学び、モデル内の仮想軌道から価値・方策を更新する。
  applicability: |-
    観測・行動・報酬、履歴や再帰状態、予測区間を設定するモデルベースRL。
  limitations: |-
    多段予測でモデル誤差が累積し得る。再構成・行動予測・収益・実機安全性は別々に評価する。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

観測 $o_t$、行動 $a_t$、潜在状態 $z_t$ に対して学習した遷移 $p_\theta(z_{t+1}\mid z_t,a_t)$ と報酬予測 $r_\theta(z_t,a_t)$ を利用する。観測が状態を完全に表さない場合は履歴や再帰状態も必要になる。

世界モデル内で $H$ ステップの仮想軌道を生成し、$\sum_{k=0}^{H-1}\gamma^k\hat r_{t+k}$ と末端価値などから行動を評価する。Dreamerは潜在空間で想像した軌道を利用する方策学習を提案した [@hafner2020dreamer]。画像を毎回生成して学習する必要がない構造を採る。World Modelsは圧縮した観測表現と潜在時間モデルを制御器に接続した [@ha2018worldmodels]。

## 限界

モデル誤差は多段予測に蓄積し得る。例えば決定論的な系で1ステップの一様誤差上限が $\delta$、遷移のLipschitz定数が $L$ なら初期誤差0の $H$ ステップ後の上限は $\delta\sum_{j=0}^{H-1}L^j$ となる。この上限は仮定が成立する場合に限る。モデルの再構成精度、行動による変化の予測精度、方策の収益、実環境の安全性を別々に評価する。[モデルベースRL](../planning-model-based-rl/planning-model-based-rl.md)、[フィジカルAI](../physical-ai-world-models/physical-ai-world-models.md)を参照。

## 調査範囲

数式と例は独自解説。文献は既存書誌または今回確認した公開書誌・抄録を利用する。本文全体の精査と独立再現は未実施。
