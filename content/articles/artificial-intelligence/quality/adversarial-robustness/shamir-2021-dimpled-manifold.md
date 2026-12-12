---
schema_version: 2
id: shamir-2021-dimpled-manifold
title: "The Dimpled Manifold Model of Adversarial Examples in Machine Learning"
summary: "微小な摂動で誤分類が起きる理由を分類境界の形成過程から説明する。 境界が多様体の近傍に形成されると、自然画像をほとんど変えずに境界を横断できるという幾何学的な説明候補になる。"
kind: work
domains: [artificial-intelligence, mathematics, information-security]
tags: [敵対的頑健性, 文献レビュー]
review:
  motivation: |-
    微小な摂動で誤分類が起きる理由を分類境界の形成過程から説明する。
  insight: |-
    学習初期に境界がデータ多様体に近づく過程と、標本付近で境界に局所的な凹凸が生じる過程を区別する。
  proposed_method: |-
    Dimpled Manifold Modelを提案し、低次元の合成データと高次元の自然画像で境界の挙動を検討する。
  validation: |-
    著者は二段階の境界形成、多様体内外の摂動の差、敵対的学習による凹凸の深まりを支持する実験を報告する。
  findings: |-
    境界が多様体の近傍に形成されると、自然画像をほとんど変えずに境界を横断できるという幾何学的な説明候補になる。
  limitations: |-
    概念モデルであり、任意のネットワークで二段階過程が成立する保証ではない。多様体の推定、境界の可視化、実験数値は本文未照合。
reviewed_works: [shamir2021dimpled-manifold]
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 分類境界が学習中にどのように形成されるのか

[@shamir2021dimpled-manifold] は敵対的脆弱性を、データ多様体の近傍に形成される分類境界の形状から説明する概念モデルを提案する。通常の分類が成功しても、データ多様体に直交する方向へ少し動かすだけで境界を越える可能性がある。

## Clingingとdimpling

原著は二段階を区別する。初期に分類境界がデータ多様体へ近づく段階（clinging）と、その後に標本のラベルに合うよう局所的な凹凸を形成する段階（dimpling）である。

説明用に二次元でデータが横軸上に並び、分類境界が $y=g(x)$ という曲線で表される場合を考える。ラベルによって $g(x_i)$ の符号が異なるよう学習すると、横軸上の標本は分類できる。しかし $|g(x_i)|$ が小さければ、垂直方向の微小な変化で分類結果が変わる。これは仮説の幾何学的直感であり、一般の学習アルゴリズムがこの曲線形状を必ず選ぶことの証明ではない。

## 何を実際に観測したのか

§6、図5では二次元空間の一次元直線と三次元空間の二次元部分空間をデータ多様体とし、二層ネットワークの境界を学習時点ごとに可視化する。図6ではCIFAR-10/ResNet-50でテスト入力から境界への平均距離の変化を調べ、初期の減少とその後の変動を報告する。

低次元実験では境界を直接見ることができるが、高次元実験では平均距離が代理指標になる。平均距離の減少だけで境界の凹凸や法線方向が確定するわけではない。これは二つの実験が支持する主張の範囲の違いである。

## 敵対的学習との関係

著者は敵対的学習による凹凸の深まりという説明も提示する（§5.1）。ただし、頑健性の改善を示す観測と、境界形成の特定の機構が正しいことを示す証拠は分ける必要がある。[Xiao et al. (2022)](xiao-2022-on-manifold-adversarial-robustness.md) が扱う多様体近似方向での攻撃や、[Bell et al. (2025)](bell-2025-persistent-classification.md) の確率的安定性は、異なる幾何学的観測を提供する。

原典：[arXiv v2](https://arxiv.org/html/2106.10151v2) §3–7、図5–6。2026-12-12確認。高次元の距離推定方法・多様体近似・全実験は未精査。
