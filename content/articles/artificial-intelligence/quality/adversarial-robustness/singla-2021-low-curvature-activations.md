---
schema_version: 2
id: singla-2021-low-curvature-activations
title: "Low Curvature Activations Reduce Overfitting in Adversarial Training"
summary: "敵対的学習で大きな汎化差が生じることと活性化関数の選択は関係するか。 活性化関数の選択が頑健過学習と汎化に影響する可能性を示す。"
kind: work
domains: [artificial-intelligence, mathematics, information-security]
tags: [敵対的頑健性, 文献レビュー]
review:
  motivation: |-
    敵対的学習で大きな汎化差が生じることと活性化関数の選択は関係するか。
  insight: |-
    活性化の曲率を学習済みモデルの損失の曲率および汎化と関連付ける。
  proposed_method: |-
    SiLUやLeakyReLUなど曲率または近似曲率の小さい活性化と他の活性化を比較する。
  validation: |-
    CIFAR-10で低曲率活性化は汎化差を抑える傾向を示す。PSwishの表2では曲率調整パラメータ0.5と10で頑健精度の訓練・テスト差が1.76から38.57ポイントに増えるが、テスト頑健精度も45.24%から50.63%へ増える。
  findings: |-
    活性化関数の選択が頑健過学習と汎化に影響する可能性を示す。
  limitations: |-
    活性化単体の曲率がネットワーク全体の曲率を一意に決めるわけではない。低曲率で汎化差が縮小してもテスト頑健精度が最大になるとは限らない。全条件・版差は未精査。
reviewed_works: [singla2021low-curvature]
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 滑らかさより曲率に注目する理由

[@singla2021low-curvature] は敵対的学習での頑健過学習と活性化関数の選択の関係を調べる。単に微分可能な活性化へ変更すれば改善するのではなく、滑らかな関数でも曲率が大きければ悪化する場合があるという観点である。

## 活性化の曲率とネットワークの曲率

原著は滑らかな活性化について二階微分の最大値を曲率の指標とする。これは一般の曲線の幾何学的曲率とは定義が異なる。スカラー出力の二層ネットワーク $f(x)=v^\top a(Wx)$ では入力Hessianが

$$
\nabla_x^2f(x)=W^\top\operatorname{diag}(v\odot a''(Wx))W
$$

となる。$W$ は入力から隠れ層への重み、$v$ は出力重み、$a''$ は活性化の成分ごとの二階微分、$\odot$ は要素積である。活性化の二階微分が小さければHessianを抑える要因になるが、重みの大きさ・学習後のパラメータも関係するため、これだけで頑健性の単調な改善は証明できない。原著§4.1も理論説明の位置付けを限定している。

## 実験：小さい汎化差と高い頑健精度は別

著者公開版§4.2–4.3ではCIFAR-10/100、ResNet-18、L∞半径8/255、PGD-10学習、PGD-20・5再開始評価を用いる。CIFAR-10のParametric Swishの最終チェックポイント（表2）：

| 曲率を調整するパラメータ | 訓練頑健精度 | テスト頑健精度 | 差 |
|---:|---:|---:|---:|
| 0.5 | 47.00 | 45.24 | 1.76 |
| 1 | 56.15 | 48.91 | 7.31 |
| 10 | 89.20 | 50.63 | 38.57 |

単位はパーセント（差はポイント）。低曲率で差が小さい場合でもテスト頑健精度そのものが最高になるとは限らない。訓練性能も低下して差が縮まる可能性を区別する。

## 非滑らかな活性化での比較

LeakyReLUの負側傾きを $k$ とすると原著は傾きの差 $|1-k|$ を近似曲率とする。非滑らかな関数の通常の二階微分が定義できないことを認めた上で比較している。表3ではこの指標と汎化差の関連が報告される。したがって「ReLUでないこと」や「滑らかであること」だけが説明ではない。

原典：[著者公開版](https://arxiv.org/abs/2102.07861) §4–5、式2、表2–3、[ICCV 2021掲載版](https://openaccess.thecvf.com/content/ICCV2021/html/Singla_Low_Curvature_Activations_Reduce_Overfitting_in_Adversarial_Training_ICCV_2021_paper.html)。2026-12-12確認。版間の表の差、全実験・理論の仮定は未精査。
