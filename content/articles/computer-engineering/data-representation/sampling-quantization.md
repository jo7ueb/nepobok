---
schema_version: 2
id: sampling-quantization
title: "標本化と量子化"
summary: "連続信号を離散時間・有限精度のデータへ変換する原理。"
kind: concept
domains: [computer-engineering, computer-science]
aliases: [sampling, quantization, ADC, 標本化定理]
prerequisites: [digital-representation]
concept:
  definition: "標本化は時間や空間の離散化、量子化は振幅を有限個の代表値に対応付ける操作。"
  significance: "センサ信号、音声、画像を計算機やAIモデルで処理できる形へ変換する。"
  scope: "標本化定理は帯域制限などの条件を持ち、量子化誤差の評価には量子化方式と入力範囲を明示する。"
provenance:
  initial_creation: ai
  human_contribution: false
  ai_contributors:
    - tool: ChatGPT
      model: GPT-6.2
---

## 時間と振幅を別々に離散化する

連続時間の信号 $x(t)$ から、間隔 $T_s$ ごとに $x[k]=x(kT_s)$ を得る操作が標本化である。$k$ は整数の標本番号、標本化周波数は $f_s=1/T_s$。時間の離散化だけでは振幅はまだ連続値になり得る。

最高周波数 $B$ Hzの帯域制限信号は理想条件のもとで $f_s>2B$ を満たせば標本列から復元できる。条件を満たさない場合、異なる周波数が同じ標本列を生むエイリアシングが起きる。例えば1 kHzで標本化すると900 Hzと100 Hzの余弦波は同じ離散値になる。実際にはアナログの帯域制限フィルタの遷移帯域も考慮する [@adi-data-acquisition]。

## 振幅の量子化

範囲 $[0,V)$ を $2^n$ 個の等幅区間に分け、各区間の中心を代表値とする理想化した方式では

$$
\Delta=V/2^n
$$

が量子化幅である。$V$ は入力範囲の幅、$n$ はビット数。範囲内の量子化誤差は最大 $\Delta/2$。例えば4 V幅を8ビットで区切ると刻みは15.625 mV、最大誤差は7.8125 mVとなる。範囲外では飽和等の処理が必要になり、この誤差上限は適用できない。

## データ量とAIとの関係

非圧縮で標本あたり $n$ ビット、$c$ チャネルならデータ率は $f_snc$ bit/s。例えば16 kHz、16ビット、1チャネルの音声は256 kbit/sである。画像では空間方向の標本化と各画素の振幅の量子化に対応する。

センサの量子化は観測の段階で情報を制限する。一方、[ニューラルネットワークの量子化](../../artificial-intelligence/efficient-computing/neural-network-quantization.md)は重みや中間表現を低精度化する。どちらも有限個の代表値への対応付けだが、前者は物理観測、後者は計算資源とモデル精度のトレードオフである。
