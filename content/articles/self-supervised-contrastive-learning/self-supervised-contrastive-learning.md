---
schema_version: 2
id: self-supervised-contrastive-learning
title: 自己教師あり学習・対照学習・自己蒸留
summary: ラベルを使わずに表現を学習する方法をSimCLRとBYOLの学習信号と表現崩壊の問題から理解する。
kind: survey
domains: [artificial-intelligence, mathematics]
aliases: [Self-supervised Learning, Contrastive Learning, SimCLR, BYOL]
tags: [表現学習, 対照学習, 自己教師あり学習]
survey:
  question: |-
    人手ラベルなしで意味ある表現をどう獲得するか。
  scope: |-
    SimCLRとBYOLの学習信号、ImageNetでの代表的実証、表現崩壊。
  organizing_principle: |-
    正負例の識別と別ビュー予測、不変性、表現の情報保持を比較する。
  synthesis: |-
    負例がある方式とない方式の双方で、何を不変とするかが重要になる。
  limitations: |-
    変換・次元・正規化・計算量が異なる最高精度は直接比較できず、後続理論は範囲外。
  open_questions: |-
    崩壊の条件と回避、意味ある不変性の定義、下流転移の予測。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 概説

自己教師あり学習（Self-supervised Learning）は、人手で付けたタスクラベルの代わりにデータ自身から学習信号を構成する。SimCLRは同じ画像の異なる変換を近付け、別画像に由来する表現と識別する対照学習を行う。BYOLは明示的な負例を用いず、別の変換から得られたターゲット表現を予測する。いずれも何を不変とみなすか、表現の情報をどう保持するかという設計問題を持つ。

## 背景

画像分類で猫と犬のラベルがなくても、同じ画像を切り抜き、色を変換した二つの画像は元の画像を共有する。この関係を学習信号にできる。ただし変換が分類対象の情報まで消すこともある。たとえば画像内の文字を左右反転すれば、読み取る文字自体が変わり得る。適切な変換は下流タスクに依存する。

自己教師あり学習は学習信号の作り方を指し、対照学習は目的関数の一種である。すべての自己教師あり学習が負例を使うわけではない。

## 原理：SimCLR

同じ元画像から二つの変換ビューを生成し、エンコーダ $f$ と射影ヘッド $g$ に通して表現 $z_i=g(f(v_i))$ を得る。$v_i$ は第 $i$ ビューである。バッチ内の元画像数を $N$ とすると、ビューは $2N$ 個となる。同じ画像由来のビュー $(i,j)$ を正例ペアとして、SimCLRのNT-Xent（Normalized Temperature-scaled Cross Entropy）を

$$
\ell_{i,j}=-\log
\frac{\exp(\operatorname{sim}(z_i,z_j)/\tau)}
{\sum_{k=1,\ k\ne i}^{2N}\exp(\operatorname{sim}(z_i,z_k)/\tau)}
$$

と表す [@chen2020simple, sec. 2.1]。$\operatorname{sim}(u,v)=u^\top v/(\|u\|_2\|v\|_2)$ は非零ベクトルのcosine similarityであり、$\tau>0$ は温度パラメータである。分母には正例も含め、自分自身のみ除く。実際は両方向の正例について損失を平均する。

これは候補の中から対応するビューを正しく識別する交差エントロピーと理解できる。例えば一つの正例の類似度が1、二つの負例の類似度が0、温度が1なら正例への割当ては $e/(e+2)\simeq0.576$、損失は約0.551となる。温度が小さいほどスコア差が強調されるが、最適な温度はデータと学習条件に依存する。

射影ヘッドを学習目的に利用し、下流タスクではエンコーダの出力を利用する点も重要である。原著は変換の組合せ、非線形射影ヘッド、バッチサイズなどを比較した（第3–5節）。別の元画像が同じ意味のクラスに属することもあるため、負例は真の意味で異なるカテゴリを常に表すわけではない。

## 原理：BYOL

BYOL（Bootstrap Your Own Latent）は二つのビューをonline networkとtarget networkに入力する。online側にはエンコーダ $f_\theta$、射影 $g_\theta$、予測器 $q_\theta$ がある。target側はエンコーダ $f_\xi$ と射影 $g_\xi$ を持つ。$\theta,\xi$ は各ネットワークのパラメータである。

online側の予測 $p=q_\theta(g_\theta(f_\theta(v)))$ とtarget側の表現 $z'=g_\xi(f_\xi(v'))$ をそれぞれ単位長に正規化して

$$
\ell=\left\|\frac{p}{\|p\|_2}-\operatorname{sg}\left(\frac{z'}{\|z'\|_2}\right)\right\|_2^2
$$

を最小化する。$\operatorname{sg}$ はstop-gradientであり、値は変えず、逆伝播時にその枝への勾配を止める。原著はビューを入れ替えた損失も使用する。targetのエンコーダと射影のパラメータは、対応するonline側パラメータ $\theta_{\mathrm{enc,proj}}$ の移動平均で更新する。

$$
\xi\leftarrow m\xi+(1-m)\theta_{\mathrm{enc,proj}},\quad 0\leq m\leq1.
$$

例えば一つの重みがtargetで2、onlineで4、$m=0.9$ なら新しいtargetは2.2である。予測目標を急激に変えないための仕組みであり、target側に通常の勾配更新を行う方法ではない [@grill2020bootstrap, sec. 3.1]。

### 表現崩壊

全入力を同じ非零ベクトルに写せば、単純な二つの表現の一致損失は0になる。しかし、その表現は画像ごとの情報を持たない。これを表現崩壊（representation collapse）という。SimCLRの負例との比較はこの定数解を良い識別解にしない。BYOLは予測器、勾配停止、targetの更新を含む非対称な学習により有用な表現を獲得したと報告している。ただし任意のモデル・初期値・学習条件で崩壊を防ぐ数学的保証が原著から直接得られるわけではない。原著第3.2節と第5節の議論・比較は条件を限定して読む。

## 系譜・実証と評価

SimCLRとBYOLはいずれも2020年の自己教師あり画像表現の代表的研究である。前者は負例を含む識別課題、後者は別ビューの表現予測を構成する。ImageNetでの線形評価や少数ラベルを使う転移実験が行われた [@chen2020simple, secs. 2.2, 6; @grill2020bootstrap, sec. 4]。

線形評価（linear evaluation）ではエンコーダを固定して線形分類器を学習する。事前学習された表現からどの程度ラベルを単純な読み出しで予測できるかを見る指標である。全モデルを微調整するfine-tuningとは異なる。分類精度が高くても、因果的に正しい特徴のみを学んだことや分布外・敵対的摂動に対する頑健性を保証しない。

## 限界・未解決課題

変換の選択、表現の次元、負例の数、予測器、正規化、計算量などが学習結果に関係する。異なる論文の最高精度だけで目的関数を比較してはならない。表現の崩壊の十分条件・回避条件、意味のある不変性を定義する方法、下流タスクへの転移の予測は調査すべき問いである。SimSiam、MoCo、マスク予測、DINO等の詳細と崩壊に関する後続理論は本稿の確認範囲外である。

## 主要文献・関連知識

- Chenら [@chen2020simple]：変換、射影ヘッド、対照損失の比較。
- Grillら [@grill2020bootstrap]：負例を使わない表現学習と移動平均ターゲット。
- [特徴学習と敵対的頑健性](../feature-learning-and-adversarial-robustness/feature-learning-and-adversarial-robustness.md)：表現の学習とその信頼性を区別する。

確認範囲：上記原著2件の目的関数と実証概要（2026-11-28）。独立再現・後続研究の網羅調査は未実施。

## 詳細記事への入口

- [対照学習・InfoNCE](../contrastive-learning/contrastive-learning.md)
- [自己蒸留・BYOL](../self-distillation-byol/self-distillation-byol.md)
- [マスク予測・MAE](../masked-modeling/masked-modeling.md)
- [転移学習・Domain Adaptation](../transfer-learning-domain-adaptation/transfer-learning-domain-adaptation.md)

