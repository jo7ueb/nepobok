---
schema_version: 2
id: balaji-2019-instance-adaptive-adversarial-training
title: "Instance adaptive adversarial training: Improved accuracy tradeoffs in neural nets"
summary: "一律の敵対的摂動半径が通常精度を損なう理由を検討する。 摂動集合を定める方式自体が精度と頑健性の関係に影響する。"
kind: work
domains: [artificial-intelligence, mathematics, information-security]
tags: [敵対的頑健性, 文献レビュー]
review:
  motivation: |-
    一律の敵対的摂動半径が通常精度を損なう理由を検討する。
  insight: |-
    各サンプルが分類境界から離れている距離は同じでないため、同一の半径が適切とは限らない。
  proposed_method: |-
    サンプルごとに摂動半径を適応させる学習方法を提案する。
  validation: |-
    CIFAR-10、CIFAR-100、ImageNetで通常精度が改善し頑健性の低下が小さいと著者は報告する。Algorithm 1–2で半径更新、§4.1でPGDの条件を確認。全比較数値は未精査。
  findings: |-
    摂動集合を定める方式自体が精度と頑健性の関係に影響する。
  limitations: |-
    学習済みモデルの境界距離と真の意味的境界は一致しない。評価半径を揃えない比較にも注意が必要。
reviewed_works: [balaji2019instance-adaptive]
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 全標本に同じ摂動半径を要求することの問題

[@balaji2019instance-adaptive] は、標本ごとに分類境界への近さが異なるにもかかわらず、全標本に同じ距離での不変性を要求することが通常精度の低下を引き起こす可能性を調べる。

例えば一次元でラベルが異なる二点が0と2にあり、両方に半径1.5の不変性を要求すると、区間が重なる。重なる点に両方のラベルを同時に要求することは不可能である。これは説明例であり、実画像で真の意味境界が判明しているという意味ではない。

## 標本ごとの半径を更新する方法

原著 §3、Algorithm 1–2 は標本別に摂動半径を記憶する。初期のwarmupでは共通半径を使い、その後は前回半径 $r_i$ の前後 $r_i+\gamma,r_i,r_i-\gamma$ を候補にする。PGDで生成した摂動後も正しく分類できれば半径を増やし、現在半径でも正答できなければ減らす。選択値を $r_i^*$ として、更新は

$$
r_i^{\rm new}=(1-\beta)r_i+\beta r_i^*
$$

と平滑化する。$\gamma$ は探索幅、$\beta$ は平滑化係数。例として前回0.03、選択0.04、$\beta=0.5$ なら更新値は0.035である。これは攻撃による経験的な半径であり、認証された境界距離ではない。

## 比較の設計

CIFAR-10/100のResNet-18とWideResNetをPGD-10で学習し、評価ではPGD-10/100/1000と再開始、転移攻撃、通常の画像破損も調べる（§4.1）。図3では固定半径の複数モデルを比較曲線として用いるため、単一のベースラインとの比較よりも半径調整による差を評価しやすい。

原著は同程度の頑健性に対する通常精度の改善を報告する。評価する摂動半径をモデル間で揃えることが重要であり、訓練時の半径が小さいだけで頑健になったとは言えない。

## 何が分かるか

標本ごとの制約を変えることで精度と頑健性の関係を改善できる可能性がある。一方、モデル自身による正答判定から推定した半径は真の意味境界の位置ではない。通常学習だけで頑健性を獲得したという結果でもない。[Pang et al. (2022)](pang-2022-robustness-accuracy-score.md) は同じ問題を頑健誤差の定義から検討する。

原典：[arXiv v1](https://arxiv.org/html/1910.08051v1) §3–5、Algorithm 1–2、図3。2026-12-12確認。各表の数値・全ハイパーパラメータ・再現は未精査。
