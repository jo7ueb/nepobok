---
schema_version: 2
id: continual-learning
title: 継続学習と破滅的忘却
summary: 時系列で変化するタスクを学ぶ際の過去知識の保持と新規適応の関係を整理する。
kind: survey
domains: [artificial-intelligence]
tags: [Continual Learning, Catastrophic Forgetting, EWC]
survey:
  question: |-
    時間とともに変わるタスクへの適応と既存知識の保持をどう両立するか。
  scope: |-
    継続学習、破滅的忘却、代表的な保持・適応手法。
  organizing_principle: |-
    安定性と可塑性、メモリ・演算予算、タスク情報と評価時点。
  synthesis: |-
    旧知識保持、新規適応、資源は独立に評価すべきであり最終平均精度だけでは不十分。
  limitations: |-
    タスクIDやクラス集合などに依存し、後続研究の体系的比較は未実施。
  open_questions: |-
    有限資源での適応と保持、現実的なストリーム、実機の安全な更新。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 概説

継続学習（Continual Learning）は、データやタスクが時間とともに到着する状況で知識を更新する研究領域である。新しい課題に適応すると、以前に学んだ課題の性能が低下することがある。これを破滅的忘却という。学習データを全て保持して再学習する方法、過去の知識を保存する方法、新旧のパラメータを分離する方法などは異なる資源と仮定を必要とする。

## 原理

### 安定性と可塑性

最初の課題Aに対する損失を $L_A(\theta)$、次の課題Bに対する損失を $L_B(\theta)$ とする。Bの損失だけを最小化するとAに重要なパラメータが変化する可能性がある。旧タスクの解 $\theta_A^*$ を保存し、重要なパラメータを変えすぎないようにする方法としてEWC（Elastic Weight Consolidation）がある [@kirkpatrick2017ewc]。

$$
L(\theta)=L_B(\theta)+\frac{\lambda}{2}\sum_i F_i(\theta_i-\theta_{A,i}^*)^2
$$

$\lambda\geq0$ は正則化の強さ、$F_i$ は旧タスクにおけるパラメータの重要度を近似するFisher情報の対角成分である。例えば重み変化0.1に対し $F_i=10$ の成分は $F_i=1$ の成分の10倍の罰則を受ける。すべての重みを固定するのではなく、重要度に応じて変化を制約する。対角近似や旧タスクの分布への依存があるので、全課題の保持を保証しない。

### 他のアプローチ

Replayは保存した旧データや生成した疑似データを新データとともに学ぶ。保存容量、個人情報、旧分布の再現性が制約になる。パラメータ分離はタスクごとに異なる部分を使うことで干渉を減らせるが、モデル規模の増加やタスク識別が問題になる。タスクが明確に区切られる場合と、境界なく分布が変化する場合は区別する。

## 評価と限界

各時点 $t$ の各課題 $i$ に対する精度 $A_{t,i}$ を記録すれば、新規学習後に過去課題の精度がどう変化したかを比較できる。最終平均精度だけでなく、忘却量、新規適応速度、メモリ・演算の予算を評価する。タスクIDが推論時に分かるか、クラス集合が増えるか等の評価設定も明示する。

継続学習は単なるモデルの再学習や転移学習とは異なる。未知の課題への適応と旧知識の保持を有限資源で両立する方法、現実的なデータストリームの評価、実機での安全な更新が研究課題である。後続研究の体系的比較は今後の対象とする。

## 関連知識

- [最適化と暗黙的バイアス](../neural-network-optimization-implicit-bias/neural-network-optimization-implicit-bias.md)
- [フィジカルAI](../physical-ai-world-models/physical-ai-world-models.md)
- [機械学習の品質保証](../ml-quality-assurance/ml-quality-assurance.md)
- [転移学習・Domain Adaptation](../transfer-learning-domain-adaptation/transfer-learning-domain-adaptation.md)

## 調査範囲

初稿（2026-11-28）。原理・具体例は独自の解説である。代表文献の公開書誌・抄録は一部照合したが、既存登録を含む全件の独立照合、本文・定量結果の精査、独立再現は未完了。
