---
schema_version: 2
id: reinforcement-learning-value-policy
title: 強化学習の価値学習と方策最適化
summary: 累積報酬の最大化を基礎に、Deep Q-learningによる価値推定とPPOによる方策の直接最適化を比較する。
kind: survey
domains: [artificial-intelligence, mathematics]
aliases: [Reinforcement Learning, Q-learning, DQN, PPO]
tags: [強化学習, 価値関数, 方策勾配]
survey:
  question: |-
    逐次意思決定で将来の累積報酬をどう最大化するか。
  scope: |-
    価値ベースのDeep Q-learningと方策ベースのPPO、MDPの基礎。
  organizing_principle: |-
    価値推定、方策分布の最適化、探索・経験取得費用を区別する。
  synthesis: |-
    価値関数から行動を選ぶ方式と方策分布を直接改善する方式は異なる。
  limitations: |-
    対象環境での報酬改善は実機安全性・大域最適性を保証しない。
  open_questions: |-
    高価な相互作用、危険な探索、報酬誤指定、部分観測、実環境との差。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 概説

強化学習（Reinforcement Learning）は、環境との相互作用を通じて将来の累積報酬を高める行動を学ぶ。価値ベースの方法は行動の価値を推定して行動を選択する。方策ベースの方法は行動を選ぶ分布そのものを最適化する。Deep Q-learningとPPO（Proximal Policy Optimization）はこれらの代表例である。報酬の最大化は人間が期待する目的や安全性と常に一致するわけではない。

## 背景：逐次意思決定

教師あり学習では各入力に対応する目標が与えられることが多い。強化学習では行動が次の観測や報酬を変えるため、どの行動が良いかをその場の報酬だけでは判断できない。例えばロボットが目的地へ進むには一時的に目的地から遠ざかって障害物を回避することも必要になる。

環境の状態集合 $S$、行動集合 $A$、遷移確率 $P(s'|s,a)$、報酬の規則から構成されるMarkov Decision Process（MDP）を考える。$s$ は状態、$a$ は行動、$s'$ は次状態である。Markov性は現在の状態と行動が将来の条件付き分布を決めるという仮定であり、実際のセンサ観測が十分な状態情報を持つとは限らない。

時刻 $t$ の行動に対する報酬を $R_{t+1}$ とし、割引率 $0\leq\gamma<1$ を使って

$$
G_t=\sum_{k=0}^{\infty}\gamma^k R_{t+k+1}
$$

を収益（return）とする。有界報酬ならこの級数は収束する。エピソードが終端する場合はそこで和を打ち切る。たとえば報酬が0, 0, 10で割引率0.9なら最初の収益は8.1である。将来の報酬も評価しつつ、遠い将来ほど重みを小さくする。

方策 $\pi(a|s)$ は状態 $s$ で行動 $a$ を選ぶ確率分布である。期待収益を大きくする方策を学ぶことが目的となる。

## 原理：価値関数とQ-learning

方策 $\pi$ に従うときの行動価値を

$$
Q^\pi(s,a)=\mathbb E_\pi[G_t|S_t=s,A_t=a]
$$

とする。$S_t,A_t$ は時刻 $t$ の状態・行動の確率変数である。最初に指定の行動を取り、その後方策に従ったときの収益の期待値を表す。

有限状態・有限行動の割引MDPでは、最適行動価値 $Q^*$ はBellman最適方程式

$$
Q^*(s,a)=\mathbb E[R_{t+1}+\gamma\max_{a'}Q^*(S_{t+1},a')|s,a]
$$

を満たす。現在の行動による報酬と、次の状態から最適に行動する場合の価値を足し合わせる。終端状態の将来価値は0とする。

表形式のQ-learningでは一つの遷移 $(s,a,r,s')$ に対し、学習率 $\alpha\in(0,1]$ を用いて

$$
Q(s,a)\leftarrow Q(s,a)+\alpha[r+\gamma\max_{a'}Q(s',a')-Q(s,a)]
$$

と更新する（非終端の場合）。角括弧の中は時間差分誤差であり、現在の推定と新しい目標の差を表す。例えば現在値2、報酬1、次状態の最大価値4、割引率0.9、学習率0.1なら目標は4.6、更新後の値は2.26となる。

### Deep Q-learning

高次元の観測に対して状態ごとの表を作れないとき、$Q_\theta(s,a)$ をニューラルネットワークで近似する。Mnihらの2013年のDeep Q-learningはAtariの画素入力を処理し、行動ごとの価値を推定する [@mnih2013playing, secs. 3–4]。過去の遷移を蓄えるexperience replayを使い、ランダムなミニバッチから

$$
L(\theta)=(y-Q_\theta(s,a))^2
$$

を小さくする。$y$ は前述のBellman型の目標値で、勾配計算中は目標を固定する。遷移を再利用して連続した観測の相関を弱めることが意図されている。別のパラメータを持つ固定target networkを利用する後年のDQNと、2013年の原型の手順を同一視しない。

表形式でのQ-learningの収束条件は、非線形な関数近似にそのまま適用できない。探索が不足すれば、未訪問の状態や行動の価値を正しく推定できない。

## 原理：方策勾配とPPO

確率的方策 $\pi_\theta(a|s)$ を直接学ぶ方法では、推定されたadvantage $\hat A_t$ を使って

$$
\hat g=\hat{\mathbb E}_t[\nabla_\theta\log\pi_\theta(A_t|S_t)\hat A_t]
$$

という勾配推定量を構成できる [@schulman2017proximal, sec. 2.1]。$\hat{\mathbb E}_t$ は取得した標本に対する経験平均である。advantageは、その状態での基準となる期待収益に比べて行動がどれだけ良いかを表す推定値である。正のadvantageなら行動の確率を増やす方向、負なら減らす方向へ学ぶ。

同じ軌跡を何度も使って方策を大きく変えると、標本を取得した旧方策と現在の方策が乖離する。PPOは旧方策 $\pi_{\theta_{\mathrm{old}}}$ に対する行動確率（連続行動では密度）の比

$$
\rho_t(\theta)=\frac{\pi_\theta(A_t|S_t)}{\pi_{\theta_{\mathrm{old}}}(A_t|S_t)}
$$

を使う。分母は収集された行動について正とする。PPO-Clipの主要な代理目的は

$$
L^{\mathrm{CLIP}}(\theta)=\hat{\mathbb E}_t
[\min(\rho_t\hat A_t,\operatorname{clip}(\rho_t,1-\varepsilon,1+\varepsilon)\hat A_t)]
$$

である。$\varepsilon>0$ はクリップ幅、$\operatorname{clip}$ は指定区間に値を収める関数。$\hat A_t=2,\rho_t=1.5,\varepsilon=0.2$ なら非クリップ項3とクリップ項2.4のうち小さい2.4を採用する。望ましい方向への過度な変化から利益を得にくくする一方、望ましくない方向の変化には罰則が残る [@schulman2017proximal, sec. 3, eq. 7]。

これは目的関数のクリップであり、全ての行動確率比やKL divergenceに厳密な上限を課すものではない。一般的な実装では価値関数の誤差やエントロピー項も組み合わせる。

## 系譜・実証と比較

2013年のDeep Q-learningの報告は7種のAtariゲームを対象とする初期の研究であり、PPOの2017年の原著はシミュレーション上の連続制御とAtari等で方策最適化法を比較した。どちらも対象環境における実験であって、他環境での安全な学習や大域最適性を保証しない。

| 観点 | Deep Q-learning | PPO-Clip |
| --- | --- | --- |
| 主な学習対象 | 行動価値 | 方策（通常は価値推定器も併用） |
| 経験の利用 | 過去の経験をreplay | 直近の旧方策で収集した軌跡を複数epoch使用 |
| 行動選択 | 価値に基づく選択と探索 | 確率的方策等 |
| 比較時の注意 | 価値推定誤差、探索、関数近似 | advantage推定、方策変化、標本効率 |

## 限界・未解決課題

環境からのデータ取得が高価な場合、同じ報酬を達成するまでの相互作用回数が重要になる。探索の危険、報酬の誤指定、部分観測、訓練環境と現実の差も別個の問題である。実機で行動できることと、危険な行動を選ばない保証があることを区別する。

価値推定の安定性、オフラインデータからの学習、モデルベースRL、長期報酬の信用割当て、制約を満たす探索の評価は今後の調査対象である。Q-learningの収束証明、2015年版DQN、TRPO、SAC等の詳細は本稿の範囲外である。

## 主要文献・関連知識

- Mnihら [@mnih2013playing]：Deep Q-learningとexperience replayの初期実験。
- Schulmanら [@schulman2017proximal]：PPOの代理目的とベンチマーク。2017年のarXivプレプリントとして参照する。
- [最適化と暗黙的バイアス](../neural-network-optimization-implicit-bias/neural-network-optimization-implicit-bias.md)：目的関数と最適化による解の選択。

調査範囲：代表原著に基づく原理解説。本文・定量結果の全件再確認、独立再現は未完了。

## 詳細記事への入口

- [DQN](../deep-q-network/deep-q-network.md)
- [方策勾配・PPO](../policy-gradient-ppo/policy-gradient-ppo.md)
- [Soft Actor-Critic](../soft-actor-critic/soft-actor-critic.md)
- [オフライン強化学習](../offline-reinforcement-learning/offline-reinforcement-learning.md)
- [AlphaGo・MuZero・探索と計画](../planning-model-based-rl/planning-model-based-rl.md)
- [GRPO・推論モデル](../grpo-reasoning-reinforcement-learning/grpo-reasoning-reinforcement-learning.md)

