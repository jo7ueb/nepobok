---
schema_version: 2
id: waseda-2025-invariance-regularization
title: "Rethinking Invariance Regularization in Adversarial Training to Improve Robustness-Accuracy Trade-off"
summary: "敵対的学習に表現不変性を追加しても通常精度が低下する理由を調べる。 目的関数の競合と正規化統計の混在を区別することで、単に不変性の強さを調整する以外の改善方向が得られる。"
kind: work
domains: [artificial-intelligence, mathematics, information-security]
tags: [敵対的頑健性, 文献レビュー]
review:
  motivation: |-
    敵対的学習に表現不変性を追加しても通常精度が低下する理由を調べる。
  insight: |-
    分類目的と不変性目的の勾配競合、および通常入力と敵対的入力の分布差を分離する。
  proposed_method: |-
    ARATとしてstop-gradient・予測器を用いる非対称な不変性損失と分離BatchNormを導入する。
  validation: |-
    著者公開版表1のCIFAR-10/ResNet-18で、stop-gradient単独は勾配類似度を改善してもAA精度を46.50%から45.21%へ低下させる。split-BN併用で49.30%。
  findings: |-
    目的関数の競合と正規化統計の混在を区別することで、単に不変性の強さを調整する以外の改善方向が得られる。
  limitations: |-
    BatchNormのないモデルへの効果は直接保証されない。stop-gradient単独では勾配競合の緩和が性能改善につながらない条件がある。損失の重み・全比較は未精査。
reviewed_works: [waseda2025invariance-regularization]
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 表現不変性を促すとなぜ分類性能を損なう場合があるのか

[@waseda2025invariance-regularization] は二つの要因を分ける。第一は分類損失と不変性損失の勾配の競合、第二は通常入力と敵対的入力の統計分布の違いによるBatch Normalization（BN）の問題である。

## 対称な表現正則化の問題

通常入力の表現を $z$、敵対的入力を $z'$、距離を $D$ とする。単に $D(z',z)$ を小さくすると両側に勾配が伝わるため、敵対的入力の表現を通常側へ近づけるだけでなく通常側も変化する。原著§3.1、式4は $D(z',\operatorname{sg}(z))$ を用いる。sg（stop-gradient）は順伝播で値を保ち、逆伝播で当該経路の微分を止める。通常側の表現が固定されたモデルになるわけではなく、分類損失からの更新は残る。

二つのパラメータ勾配を $g_C,g_I$ とすれば、内積が負の場合に $-g_I$ 方向へ微小更新すると分類損失は一次近似で増える。これが勾配競合の意味である。

## 正規化統計の混合

BNはバッチ中の平均・分散を用いる。通常入力と敵対的入力の平均が異なると、共通統計で正規化することで両分布の一方または両方に不適切な変換が生じ得る。そこで原著は分離BNと予測器も組み合わせる。非対称損失の効果と正規化の効果を分離して評価する点が重要である。

## 介入結果

著者公開版§5.1、表1のCIFAR-10/ResNet-18：

| stop-gradient | split-BN | 通常精度 | AA精度 | 勾配類似度 |
|---|---|---:|---:|---:|
| なし | なし | 82.93 | 46.50 | 0.06 |
| あり | なし | 82.47 | 45.21 | 0.68 |
| なし | あり | 84.35 | 47.96 | 0.14 |
| あり | あり | 85.51 | 49.30 | 0.59 |

精度はパーセント、AAはAutoAttack。stop-gradient単独で勾配類似度が上昇しても精度は悪化している。したがって勾配競合を減らせば必ず性能が上がるという解釈は表に反する。分離BNと組み合わせた条件を区別する必要がある。

BNのないネットワークでは混合統計の問題は同じ形では生じない。不変性正則化一般の必要十分条件や、通常学習だけでの頑健性獲得を示した研究でもない。

原典：[著者公開版](https://arxiv.org/abs/2402.14648) §3.1、式4、§5.1表1、[ICLR 2025掲載ページ](https://proceedings.iclr.cc/paper_files/paper/2025/hash/6faf3b8ed0df532c14d0fc009e451b6d-Abstract-Conference.html)。2026-12-12確認。会議版との数値差・予測器の完全な設定・再現は未精査。
