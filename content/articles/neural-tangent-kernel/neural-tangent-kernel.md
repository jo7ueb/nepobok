---
schema_version: 2
id: neural-tangent-kernel
title: "Neural Tangent Kernel（NTK）"
summary: "パラメータ勾配の内積から関数空間の学習ダイナミクスを理解する。"
kind: concept
domains: [artificial-intelligence, mathematics]
concept:
  definition: |-
    入力ごとのパラメータ勾配の内積で定義されるカーネル。
  significance: |-
    関数空間で訓練点間の干渉と誤差伝播・学習速度を記述できる。
  scope: |-
    特定のパラメータ化と無限幅・活性化等の条件で固定カーネル極限が成立し、有限幅や入力線形性・頑健性の保証ではない。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## なぜパラメータ空間から関数空間へ移るのか

同じ予測関数を異なるパラメータで表現できるため、パラメータの移動量だけでは学習の意味を判断できない。[暗黙的バイアス](../neural-network-optimization-implicit-bias/neural-network-optimization-implicit-bias.md)の議論を関数空間で具体化するのがNTKである。基本的なカーネル法の説明は原著第2–3節に委ね、本稿では訓練点の誤差が未観測点にどう伝わるか、また入力に対する線形性とはなぜ別物かを扱う。

## 原理：訓練例間の干渉を行列で表す

スカラー出力 $f_\theta(x)$、パラメータ $\theta\in\mathbb R^P$、訓練点 $x_i$ と目標 $y_i$ ($i=1,\ldots,n$) を考える。二乗損失を $L=\frac12\sum_i(f_\theta(x_i)-y_i)^2$ とし、時間 $t$ の勾配流 $\dot\theta=-\nabla_\theta L$ を仮定する。平均損失を使う場合は時間スケールに $1/n$ が入る。

$$
\dot\theta=-\sum_i (f_\theta(x_i)-y_i)\nabla_\theta f_\theta(x_i).
$$

これを連鎖律 $\dot f_\theta(x)=\nabla_\theta f_\theta(x)^\top\dot\theta$ に代入すると、

$$
\dot f_\theta(x)=-\sum_i K_\theta(x,x_i)(f_\theta(x_i)-y_i),\qquad
K_\theta(x,x_i)=\nabla_\theta f_\theta(x)^\top\nabla_\theta f_\theta(x_i).
$$

$K$ が正なら、ある訓練点の出力を減少させる更新は別の点も減少させる方向に作用する。負なら逆方向、ゼロならその瞬間の一次の影響はない。各行を $\nabla_\theta f_\theta(x_i)^\top$ とする $n\times P$ 行列 $J$ を用いると訓練点のGram行列は $K=JJ^\top$ である。任意の $v\in\mathbb R^n$ について $v^\top Kv=\|J^\top v\|_2^2\ge0$ なので半正定値である。

## 固定カーネルの学習速度と未観測点の予測

訓練点の残差を $e_i(t)=f_{\theta(t)}(x_i)-y_i$ とする。訓練中にカーネルが一定なら $\dot e=-Ke$ となる。固有値 $\lambda_j\ge0$ と正規直交固有ベクトル $u_j$ を用いると

$$
e(t)=\sum_j e^{-\lambda_j t}(u_j^\top e(0))u_j.
$$

例えば二点のGram行列を $K=\begin{pmatrix}1&0.9\\0.9&1\end{pmatrix}$ とすると、同符号の残差方向 $(1,1)$ の固有値は1.9、異符号 $(1,-1)$ の固有値は0.1である。時間1で残差の各成分は初期値の約0.150倍と0.905倍になる。似た点に異なる目標値を当てる方向が遅いという、カーネルに相対的な学習の偏りである。早期停止は遅い方向の適合を抑え得るが、遅い方向が必ず雑音だとはいえない。

未観測点 $x$ と訓練点のカーネル値を並べた列ベクトルを $k_x$ とする。$K$ が正定値かつ $k_x$ も一定なら、$\dot f(x)=-k_x^\top e(t)$ を積分して

$$
f_t(x)=f_0(x)+k_x^\top K^{-1}(I-e^{-Kt})(y-f_0(X))
$$

を得る。$X$ は訓練点集合、$f_0(X)$ と $y$ は訓練点上の初期出力と目標値の列ベクトル、$I$ は単位行列である。$t\to\infty$ で訓練点を補間するが、未観測点の予測は $k_x$ と初期関数に依存する。全ての訓練誤差がゼロでも未知入力への予測が一致するとは限らない。$K$ が特異なら零固有値方向の残差はこの固定カーネルモデルでは消えない。

## 三つの線形性を混同しない

| 対象 | 意味 | 何を説明するか |
| --- | --- | --- |
| パラメータの線形化 | $f_\theta(x)\approx f_{\theta_0}(x)+\nabla_\theta f_{\theta_0}(x)^\top(\theta-\theta_0)$ | 初期値近傍での学習ダイナミクス |
| 入力の線形化 | $f_\theta(x+\delta)\approx f_\theta(x)+\nabla_x f_\theta(x)^\top\delta$ | 入力摂動への局所応答 |
| 固定カーネルの線形微分方程式 | $\dot e=-Ke$ | 二乗損失における残差の時間発展 |

例として $f_\theta(x)=\theta x^2$ はパラメータに対して厳密に線形だが入力には非線形である。NTKが一定であることは入力空間の線形性、分類マージン、敵対的頑健性を直接保証しない。[表現能力](../neural-network-expressivity/neural-network-expressivity.md)および[敵対的サンプルの発生原理](../adversarial-example-origins/adversarial-example-origins.md)を参照。

## 原著の成立条件と証拠

Jacotらの原著 [@jacot2018ntk, sec. 4–6] は、特定のパラメータ化の全結合ネットワークで隠れ層幅を順に無限大へ送る極限を扱う。定理1はLipschitz連続な活性化で初期カーネルが決定論的極限へ確率収束すること、定理2は二階微分可能かつ二階導関数が有界な活性化等の追加条件と有限時間の訓練方向の積分の有界性の下で、訓練中のカーネルが一定の極限に近づくことを述べる。有限幅で厳密に一定という主張ではない。

原著第6.1節・図1では、単位円上の入力、深さ4、隠れ層幅500と10000、各10初期化のReLUネットワークでカーネルの変化を比較している。幅が大きい条件で初期化間・学習前後の差が小さい傾向を観察した。ReLUは定理2の滑らかさの仮定を直接満たさないため、この実験をその定理の形式的な証明とみなしてはいけない。二乗損失の結果を交差エントロピーの分類やAdamの学習へ無条件に移すこともできない。

## 有限幅モデルで何を測ればよいか

理論の適用範囲を検討するため、同じ観測点集合・同じ出力成分で初期と学習後のGram行列を測り、

$$
D_K(t)=\frac{\|K_t-K_0\|_F}{\|K_0\|_F}
$$

を比較する方法が考えられる。$\|\cdot\|_F$ は成分二乗和の平方根（Frobeniusノルム）、分母は非零とする。これは本稿の評価案であり、原著の報告値ではない。相対変化が小さくても全入力でのカーネル不変性は示せない。初期カーネルに基づく予測と実モデルの出力の差、固有値方向別残差、入力に関するJacobian、通常精度・頑健精度を別々に比較することで、固定カーネル近似の妥当性と頑健性を切り分けられる。

## 調査範囲

NeurIPS 2018原著の第4–6節、定理1・2、図1の対応箇所を確認した。全証明の再検証・独立再現、有限幅および異なるパラメータ化の後続理論の網羅は未実施。上の二点例、三つの線形性の整理、評価案は独自の説明である。

## 関連知識

- [最適化と暗黙的バイアス](../neural-network-optimization-implicit-bias/neural-network-optimization-implicit-bias.md)
- [特徴学習と敵対的頑健性](../feature-learning-and-adversarial-robustness/feature-learning-and-adversarial-robustness.md)
- [汎化とDouble Descent](../generalization-double-descent/generalization-double-descent.md)
