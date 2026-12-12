---
schema_version: 2
id: qin-2019-adversarial-local-linearization
title: "Adversarial Robustness through Local Linearization"
summary: "弱い攻撃での訓練が強い攻撃にも耐えるモデルを作るには何が必要か。 局所線形性を促すことが勾配の不明瞭化を抑え、効率の良い学習に役立つ場合がある。"
kind: work
domains: [artificial-intelligence, mathematics, information-security]
tags: [敵対的頑健性, 文献レビュー]
review:
  motivation: |-
    弱い攻撃での訓練が強い攻撃にも耐えるモデルを作るには何が必要か。
  insight: |-
    入力近傍の損失の非線形性が攻撃の勾配を不正確にする可能性に注目する。
  proposed_method: |-
    損失の一次近似との差を抑える局所線形性正則化を導入する。
  validation: |-
    ImageNetのL∞半径4/255で強い非標的白箱攻撃下の精度47%を報告し、CIFAR-10の8/255でも当時の水準に達したとする。
  findings: |-
    局所線形性を促すことが勾配の不明瞭化を抑え、効率の良い学習に役立つ場合がある。
  limitations: |-
    一次近似の精度が高いことと分類境界が遠いことは別。式5–8の定義と図2の設定を確認。全攻撃条件・学習コストは未精査。
reviewed_works: [qin2019local-linearization]
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 攻撃が弱いことを利用する学習を避ける

[@qin2019local-linearization] は計算量を抑えるために弱い攻撃で敵対的学習を行うと、強い攻撃への耐性が得られない場合があることに注目する。局所的な損失曲面が複雑なら、入力勾配を使う攻撃が最悪点を見つけられない可能性がある。

## 一次近似の残差

損失を $\ell(x)$、摂動を $\delta$ とすると原著式5–6の局所線形性指標は

$$
\gamma(\varepsilon,x)=\max_{\|\delta\|\le\varepsilon}|\ell(x+\delta)-\ell(x)-\delta^\top\nabla_x\ell(x)|
$$

である。これは損失の増減そのものではなく一次近似の最大残差である。例えば $\ell(t)=t^2$、$x=1$ では残差は $\delta^2$。半径0.1なら0.01、半径1なら1となる。一次近似の精度は近傍の大きさにも依存する。

三角不等式から

$$
|\ell(x+\delta)-\ell(x)|\le|\delta^\top\nabla_x\ell(x)|+\gamma(\varepsilon,x)
$$

を得る。原著命題4.1はこの関係を用いる。局所線形性だけでなく一次項が小さいことも重要である。例えば傾きが非常に大きい一次関数の残差は常に0でも摂動による損失変化は大きい。

## 提案目的と実験

式8のLLR（Local Linearity Regularizer）は通常損失に残差の最大値と、その最大残差を与える摂動に沿う一次項を加える。最悪損失を直接探すことと、一次近似が最も破れる点を探すことは異なる。

原著図2はCIFAR-10、WideResNet-28-10、半径8/255でPGD学習の内側反復数を比較する。1–2ステップでは残差が概ね10の次数、4以上では0.1の次数に低下する観測が報告される。残差の測定にも50ステップの探索を使っているため厳密最大値ではない。ImageNetでは半径4/255の強い非標的白箱攻撃下で47%の精度を報告する。

## 解釈

損失の局所線形性はReLUの活性化状態が同じことと同値ではない。ロジットがアフィンでも交差エントロピーは非線形である。[Roth et al. (2020)](roth-2020-operator-norm-regularization.md) のロジットヤコビアンとは正則化対象を区別する。

原典：[arXiv v2](https://arxiv.org/html/1907.02610v2) §3–5、式5–8、図2。2026-12-12確認。全実験表・攻撃条件・計算時間・付録の完全な証明は未精査。
