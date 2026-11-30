---
schema_version: 2
id: federated-learning
title: "Federated LearningとFederated Averaging"
summary: "分散したデータを直接集約せずにモデル更新を共有する仕組みを整理する。"
kind: method
domains: [artificial-intelligence, information-security, computer-engineering]
method:
  problem: |-
    分散した生データを直接集約せず学習する。
  principle: |-
    中央モデルを局所学習し、クライアントの更新を件数等で重み付け集約する。
  applicability: |-
    複数端末の局所データ、通信・参加条件・集約方法の設計。
  limitations: |-
    非IID性、通信断、参加偏り、更新からの情報推定。差分プライバシー等は別の機構。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

中央サーバがモデル $\theta_t$ を配布し、選ばれたクライアントが局所データで数ステップ学習する。クライアント $k$ のデータ数を $n_k$、更新後のパラメータを $\theta_{t,k}$ とするとFederated Averagingの一例は

$$
\theta_{t+1}=\sum_{k\in S_t}\frac{n_k}{\sum_{j\in S_t}n_j}\theta_{t,k}
$$

である。McMahanらは分散したデータに対する通信効率の高い深層学習を検討した [@mcmahan2017fedavg]。例えば二クライアントの値が2と8、データ数が3と1なら集約値は3.5になる。局所更新が複数回の場合は全データの一回のSGDと一般に一致しない。

## 限界

端末ごとのデータの非IID性、通信断、デバイス性能、参加者の偏りが問題になる。生データを送らなくても勾配やモデル更新から情報が推定される可能性がある。Secure Aggregationや差分プライバシーは別の機構として検討する。悪意のある参加者の更新、監査、モデル性能の群間差も評価する。[分散学習](../distributed-training/distributed-training.md)、[差分プライバシー](../differential-privacy-learning/differential-privacy-learning.md)を参照。

## 調査範囲

数式・例は独自解説。参照文献は既存書誌または今回確認した公開書誌・抄録に基づく。実験条件・定理の完全な精読と独立再現は未実施。
