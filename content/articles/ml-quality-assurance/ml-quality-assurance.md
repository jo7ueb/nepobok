---
schema_version: 2
id: ml-quality-assurance
title: 機械学習の品質保証・校正・分布変化
summary: 精度、確率の校正、分布外検出、頑健性、検証を異なる品質属性として区別する。
kind: survey
domains: [artificial-intelligence]
tags: [Calibration, OOD, 品質保証, 分布変化]
survey:
  question: |-
    テスト精度だけでは測れないMLシステムの品質をどう評価するか。
  scope: |-
    精度、校正、OOD、敵対的頑健性、検証、システム保証。
  organizing_principle: |-
    予測の品質属性と、誤り発生時のシステム動作を区別する。
  synthesis: |-
    モデル単体の高精度は校正・分布変化への強さ・安全性を保証しない。
  limitations: |-
    評価設定・脅威モデル・仕様によって保証範囲が異なる。
  open_questions: |-
    未知条件での保証、信頼度による判断、形式検証の拡張、汚染検出、実環境安全性。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 概説

テスト精度は重要だが、AIシステムの信頼性を単独では表せない。予測確率と実際の正答頻度の一致、入力分布の変化、意図的な摂動、誤り発生時のシステム動作を別々に評価する。モデルの評価と、モデルを含むシステム全体の保証も異なる。

## 原理

### 精度と校正

分類器の最も高い予測確率を $c(x)$、正答の有無を $a(x)\in\{0,1\}$ とする。完全に校正された信頼度は概念的に $\mathbb E[a\mid c=p]=p$ を満たす。例えば信頼度0.9を出した100件のうち90件が正しければ、その集団では校正されている。全体精度が高くても過信することがある。

Guoらは現代のニューラルネットワークの校正を評価し、Temperature Scalingを検討した [@guo2017calibration]。logit $z_i$ を正の温度 $T$ で割ると

$$
p_i=\frac{\exp(z_i/T)}{\sum_j\exp(z_j/T)}
$$

となる。$T$ は検証データ等で調整する。正の温度を用いる限り最大logitの順位を変えないため、通常の分類精度を変更せずに確率分布を調整できる。未観測の分布でも校正される保証はない。

### 分布外検出

学習時の分布と運用時の分布が異なる場合、既知クラスに対する高い予測確率を信用できないことがある。HendrycksとGimpelは最大softmax確率を用いる分布外（Out-of-Distribution、OOD）検出のbaselineを評価した [@hendrycks2017baseline]。例えば閾値0.7で信頼度0.6の入力を保留する設計は、未知入力を全て検出するわけではない。既知入力を誤って保留する割合と、未知入力を受理する割合を評価する必要がある。

### 頑健性と検証

入力集合 $\mathcal X$ と許容摂動集合 $\Delta(x)$ を決めたとき、分類の頑健性の一例は

$$
\forall x'\in\Delta(x),\quad f(x')=f(x)
$$

という性質である。ここで $f$ は予測クラスを返す関数である。反例を探索するテストは性質の破れを示せるが、反例が見つからないことは普遍命題の証明にならない。形式検証は定義した集合と性質に対する保証を目指すが、検証対象のモデル、数値誤差、近似の条件に依存する。

### システムとしての評価

運用では入力の監視、モデル・データの版管理、テストセットの独立性、異常時の保留や代替手段、ログ、更新時の回帰試験が必要になる。誤りの重大性が異なる用途では、平均精度よりも特定の失敗条件や最悪ケースを優先する場合がある。プライバシー、公平性、セキュリティも独立した品質属性である。

## 限界と今後の問い

学習時に観測しなかった条件に対する保証、信頼度を利用する判断の設計、形式検証のスケーリング、評価汚染の検出、実環境での安全性が研究課題である。敵対的攻撃・防御の詳細は既存記事へ委ね、形式検証・公平性・プライバシーと評価汚染の原理は以下の詳細記事で扱う。

## 詳細記事への入口

- [評価データ汚染と学習データ所属の推定](../benchmark-contamination/benchmark-contamination.md)
- [予測確率の校正](../probability-calibration/probability-calibration.md)
- [OOD検出](../out-of-distribution-detection/out-of-distribution-detection.md)
- [形式検証・Reluplex](../neural-network-formal-verification/neural-network-formal-verification.md)
- [認証付き頑健性・Randomized Smoothing](../certified-robustness/certified-robustness.md)
- [差分プライバシー・DP-SGD](../differential-privacy-learning/differential-privacy-learning.md)
- [機械学習の公平性](../fairness-in-machine-learning/fairness-in-machine-learning.md)

## 関連知識

- [敵対的攻撃と頑健性](../adversarial-robustness/adversarial-robustness.md)
- [特徴学習と敵対的頑健性](../feature-learning-and-adversarial-robustness/feature-learning-and-adversarial-robustness.md)
- [フィジカルAI](../physical-ai-world-models/physical-ai-world-models.md)

## 調査範囲

初稿（2026-11-28）。原理・具体例は独自の解説である。代表文献の公開書誌・抄録は一部照合したが、既存登録を含む全件の独立照合、本文・定量結果の精査、独立再現は未完了。
