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
    ReLU等の区分線形活性化を用いるニューラルネットワークでは、入力の微小な変化が活性化状態を切り替える場合と切り替えない場合がある。どちらの変化が敵対的脆弱性に関係するのかを理解するため、本研究はネットワークの計算経路を分けて頑健性を説明することを目指す。
  insight: |-
    近傍内で活性化状態が安定していても、同じアフィン写像の内部で出力が変化して分類境界を越え得る。一方、状態が切り替われば別の計算経路が働くことによる変化も生じる。これらを区別すれば、局所的な感度と活性化状態の不安定性がそれぞれ頑健性に与える影響を解析できるのではないかと考える。
  proposed_method: |-
    原著の公開抄録はネットワークの計算グラフをfixed pathとfloat pathに分解し、敵対的サンプルの生成に対する役割を調べると記述する。またLipschitz vulnerabilityとfloat neuron vulnerabilityを区別し、randomized smoothingとの関係やfloat pathを抑制する分類器を検討する。厳密な多層経路の定義・分解式は本文精査が残る。
  validation: |-
    公開抄録・抜粋は計算経路による脆弱性の分類と、頑健化との関連を調べる提案を確認できる範囲である。現段階では経路の安定性を判定する近傍の定義、通常・敵対的学習の比較条件、randomized smoothingの効果量、提案分類器の評価精度を原著本文に照らして確定できていない。したがって定量的な結論は保留する。
  findings: |-
    区分線形ネットワークの脆弱性を、局所的に同じ計算経路内で起こる感度と、活性化状態の変化に関係する感度に分けて検討する先行研究が存在する。状態が切り替わらないことだけでは頑健性を保証しないという数学的な区別が重要である。ただし原著の各指標がどこまで脆弱性を説明できたかは本文照合後に判断する。
  limitations: |-
    区分線形活性化の状態の安定・不安定という区別に依存するため、滑らかなSigmoid等へ同じ経路分解を直接適用できるとは限らない。一般の局所アフィン分解の説明は原著のfixed/float pathの定義と同一とは扱わない。全文の定義・証明・評価条件を未確認のため、現時点では限定レビューである。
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
