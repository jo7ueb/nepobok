---
schema_version: 2
id: liu-2021-adversarial-noise-propagation
title: "Training Robust Deep Neural Networks via Adversarial Noise Propagation"
summary: "入力だけに敵対的ノイズを加える学習では一般的なノイズに耐えにくい場合がある。 入力摂動への耐性だけでなく、内部表現を直接変化させた場合の耐性も学習設計の対象になる。"
kind: work
domains: [artificial-intelligence, mathematics, information-security]
tags: [敵対的頑健性, 文献レビュー]
review:
  motivation: |-
    入力だけに敵対的ノイズを加える学習では一般的なノイズに耐えにくい場合がある。
  insight: |-
    中間層ごとのノイズ耐性と通常精度への寄与を比較する。
  proposed_method: |-
    Adversarial Noise Propagation (ANP)として隠れ層に層別にノイズを注入する学習を提案する。
  validation: |-
    著者はMNIST、CIFAR-10、CIFAR-10-C/P、ImageNetで実験し、浅い層の影響が比較的大きいことと各種ノイズへの耐性改善を報告する。
  findings: |-
    入力摂動への耐性だけでなく、内部表現を直接変化させた場合の耐性も学習設計の対象になる。
  limitations: |-
    中間層の任意の摂動は実際の入力から到達可能とは限らない。ノイズ制約・学習コスト・評価数値・層別結果の本文確認が必要。
reviewed_works: [liu2021adversarial-noise-propagation]
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 入力だけでなく中間層のノイズ耐性を学習する

[@liu2021adversarial-noise-propagation] は入力の敵対的サンプルを使う学習に加え、各層の応答へ直接ノイズを加える方法ANP（Adversarial Noise Propagation）を提案する。入力摂動の伝播を観測するだけでなく、中間層の応答を介入対象にする点が特徴である。

## ノイズを保持しながら学習する

第 $m$ 層の応答を $z^m$、ノイズを $r^m$ とする。著者公開版Algorithm 1では逆伝播でパラメータを更新するとともに層ごとの敵対的勾配 $g^m$ を計算し、ノイズを記憶する。

$$
r^{m,t}=(1-\eta)r^{m,t-1}+
\frac{\varepsilon}{k}\frac{g^{m,t-1}}{\|g^{m,t-1}\|_p}
$$

$t$ は反復番号、$k$ は反復回数、$\eta$ は保持量を調整する係数、$\varepsilon$ はノイズ強度に関係するパラメータである。通常の逆伝播を利用し、次の順伝播ではノイズ付きの内部応答を用いる。これは全ての層で独立の入力攻撃を実行する方式ではない。正規化・制約の実装は版間の確認が必要である。

## 入力摂動と中間層介入は同じではない

例えば $F(x)=(x,x)$ なら入力摂動による特徴変化は $(\delta,\delta)$ に限定される。中間層のノイズ $(\eta,-\eta)$ は任意の入力摂動からは生成できない。内部へのノイズを許す学習は、入力から到達できる特徴の集合を越えた応答変化も対象にできる。

## 実証と限界

正式誌版の抄録はMNIST、CIFAR-10、CIFAR-10-C/P、ImageNetで敵対的ノイズと一般的な画像破損への耐性を比較し、浅い層の影響が比較的大きいと報告する。画像破損への平均性能と最悪入力摂動に対する性能は別の指標である。層別の効果についても各層のノイズ強度や正規化を揃えた比較が必要になる。

原典：[著者公開版](https://arxiv.org/abs/1909.09034) §IV-B、Algorithm 1、[IEEE誌版書誌・抄録](https://pubmed.ncbi.nlm.nih.gov/34161231/)。2026-12-12確認。プレプリントと正式版の差、全実験数値・再現は未精査。[Zhang et al. (2021)](zhang-2021-neuron-sensitivity.md) の観測・安定化との違いに注意する。
