---
schema_version: 2
id: jiang-2023-activation-path-robustness
title: "On Explaining Neural Network Robustness with Activation Path"
summary: "区分線形活性化を用いるネットワークの計算経路は敵対的脆弱性をどう説明するか。 活性化状態に基づく経路分解による頑健性の説明には既存研究がある。"
kind: work
domains: [artificial-intelligence, mathematics, information-security]
tags: [敵対的頑健性, 文献レビュー]
review:
  motivation: |-
    区分線形活性化を用いるネットワークの計算経路は敵対的脆弱性をどう説明するか。
  insight: |-
    入力変更で活性化状態が変わる経路と変わらない経路を区別する。
  proposed_method: |-
    計算グラフをfixed pathとfloat pathに分解して敵対的サンプルの生成への役割を調べる。
  validation: |-
    会議版の公開抜粋で経路分解の提案を確認した。厳密な分解式、実験条件、脆弱性の分類結果は本文取得後に検証する。
  findings: |-
    活性化状態に基づく経路分解による頑健性の説明には既存研究がある。
  limitations: |-
    区分線形活性化への依存、経路の定義と比較対象の妥当性が重要。本文未取得のため結果の一般化や定量的主張はしない。
reviewed_works: [jiang2023activation-path]
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 活性化状態が変わらなくても分類は変わる

[@jiang2023activation-path] は区分線形なネットワークを、局所的に安定な計算経路と、入力変化によって活性化状態が変化する経路に分けて頑健性を説明する。公開抄録はfixed pathとfloat pathの分解、およびLipschitz vulnerabilityとfloat neuron vulnerabilityという区別を提示する。

## 経路を分けることの数学的な動機

一隠れ層ReLUネットワークを $f(x)=W_2D(x)(W_1x+b_1)+b_2$ と書く。$D(x)$ は各隠れニューロンの活性化状態（0または1）を対角に並べた行列である。同じ状態 $D$ が使われるなら入力摂動による出力変化は $W_2DW_1\delta$ である。状態が変わる場合は

$$
f(x+\delta)-f(x)
=W_2D(x)W_1\delta+
W_2[D(x+\delta)-D(x)](W_1(x+\delta)+b_1)
$$

という分解が成立する。これは本記事による一隠れ層の説明用の恒等式であり、原著の多層計算経路分解を再現したものではない。第一項だけでも分類は変わり得るため、活性化状態が切り替わらないことは頑健性の十分条件ではない。

## 原著が検討する問い

公開抄録によれば、原著は局所的に不安定なニューロンの寄与を調べ、randomized smoothingによる頑健性改善との関連やfloat pathを抑制する分類器を提案する。ただしどの近傍で状態の安定性を判定するか、各種脆弱性の厳密な定義と実験結果は本文未取得のため確定できない。

活性化状態の二値化はReLUなどの区分線形活性化に依存する。滑らかな活性化のネットワークへ同じ分解を適用できるとは限らない。[Croce et al. (2019)](croce-2019-linear-regions.md) の局所線形領域による保証と、[Roth et al. (2020)](roth-2020-operator-norm-regularization.md) の作用素ノルムを区別して読むと、領域内の感度と領域横断という二つの観点が明瞭になる。

原典：[ICLR 2023原著](https://openreview.net/pdf?id=piIsx-G3Gux)。2026-12-12、会議版抄録・公開抜粋を確認。本文アクセスに制約があり、定義式・実験・理論の評価は未完了。本稿は限定的な背景解説であり、原著全体のレビュー完了とは扱わない。
