---
schema_version: 2
id: sim-to-real-domain-randomization
title: "Sim2RealとDomain Randomization"
summary: "環境差のモデル化、分布に対する学習と実環境検証を整理する。"
kind: method
domains: [artificial-intelligence, embedded-systems]
method:
  problem: |-
    シミュレーションで学んだ方策を実環境へ転移する。
  principle: |-
    質量・摩擦・遅延等の環境パラメータを分布から変えながら平均目的を最適化する。
  applicability: |-
    実環境差を含むパラメータ分布の設定と未使用実機条件での検証。
  limitations: |-
    平均性能は極端条件での安全を保証せず、段階試験・制限・非常停止が必要。
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 原理

シミュレータの動力学を $s_{t+1}=f_\xi(s_t,a_t)$ とし、$\xi$ に質量、摩擦、遅延、センサノイズ等を含める。固定した $\xi_0$ で学習するとその条件固有の行動へ過適合する場合がある。Domain Randomizationでは $\xi\sim q(\xi)$ を変えながら $\max_\pi\mathbb E_\xi[J(\pi;\xi)]$ を解く。

例えば摩擦係数を0.3から0.7の範囲で標本化すれば、単一値0.5だけの学習より広い条件を経験できる。ただし実機の摩擦や接触モデルがこの範囲・モデル族に含まれるかは別途確認が必要である。Pengらは動力学のランダム化によるロボット制御の転移を評価した [@peng2018simreal]。

## 限界と評価

平均報酬が高くても極端な条件で失敗し得る。実機では段階的な試験、速度・力の制限、非常停止、未使用環境への転移、失敗率の信頼区間が重要となる。System Identificationによる実機パラメータ推定とDomain Randomizationは組み合わせられる。学習中の実機データの有無を明示する。[世界モデル](../world-models-dreamer/world-models-dreamer.md)、[品質保証](../ml-quality-assurance/ml-quality-assurance.md)を参照。

## 調査範囲

数式と例は独自解説。文献は既存書誌または今回確認した公開書誌・抄録を利用する。本文全体の精査と独立再現は未実施。
