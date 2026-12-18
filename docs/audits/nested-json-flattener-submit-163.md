# Nested JSON Flattener 提出 — チケット 163 レポート（160 の再提出）

- slug: `u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce`
- 締切 2026-12-19 13:00 JST（`deadlines.entries_close` = `2026-12-19T04:00:00.000Z`）
- 実施: 2026-12-18 14:39〜14:45 JST ごろ（05:39〜05:45 UTC）。worktree `/Users/apple/claude-queue/worktrees/163`、ブランチ `maint/nested-json-flattener-submit-163`
- 作業ファイル: `/Users/apple/claude-queue/artifacts/nested-json-flattener-163/`（mode 700、リポジトリの外）

## 結論

**bundle の dry-run で止めた。kit check と submit は実行していない。submission id はない。提出枠は使っていない。**

指示書の手順 5 どおり、`--prompt-origin other` で `--prompt-via` を付けずに実行した。kit の CLI は引数エラー（rc=1）を返した。

> makefun bundle: --prompt-origin other names what started the run with --prompt-via "<what started it>"

この kit（`cli/makefun.mjs` sha256 `fafba713…`）では、`other` のとき `--prompt-via` が**必須**になる。指示書の「`other`/`typed` 系では CLI が via の併用を拒否する」という前提とは逆の挙動。チケット 161（Sofa Fluff Denial）と 162（Crack 128）も同じ kit の CLI で、同じ理由で止まっている。

via に書く一行は、プロンプトがどこから来たかの申告になる。実装役が推測で書けば別経路での回避になり、非機能要件と禁止事項に反する。そのためここで止めた。

| 段階 | 結果 |
|---|---|
| 1. 資格情報の存在確認 | OK（存在と mode のみ確認。中身は開いていない） |
| 2. 提出対象コミット | OK: `abc2a49b66910d8acadc5f12f3676fded860d9c9`（origin に存在） |
| 3. requirements / kit 照合 | OK: 受付中（open）、entry_fee null、bundle_sha256 一致 |
| 4. bundle（dry-run） | **停止**: `other` には `--prompt-via` が必須（rc=1） |
| 5. kit check | 未実施（bundle がないため） |
| 6. submit | 未実施（0 回） |

受け入れ基準: AC1 ✓、AC2 ✓、AC3 ✗（bundle 未作成）、AC4 ✗（提出 0 回）、AC5 ✓（本ファイル）。

## 1. 資格情報

`ls -la` で存在と mode だけ確認した。中身は開いていない。

| ファイル | mode | bytes |
|---|---|---|
| `~/claude-queue/.makefun/credentials` | 600 | 458 |
| `~/claude-queue/.makefun/keypair.json` | 600 | 225 |
| `~/claude-queue/assets/makefun/prompt-free0.txt` | 644 | 128 |
| `~/claude-queue/assets/makefun/redact.txt` | 644 | 54 |

`/usr/local/bin/gh auth status` → 指示書が指定するアカウントでログイン済み（Active account: true）。

## 2. 提出対象コミット

- ブランチ: `maint/nested-json-flattener-build-159`
- `git ls-remote origin refs/heads/maint/nested-json-flattener-build-159` → `abc2a49b66910d8acadc5f12f3676fded860d9c9`（origin に存在）
- fetch 後の `origin/maint/nested-json-flattener-build-159` も同じ SHA（160 の記録とも同じ）
- 先端のツリー: `LICENSE`、`README.md`、`docs/audits/nested-json-flattener-report-159.md`、`main.mjs`、`main.ts`
- submit で使う予定だった repo-url: `https://github.com/shin9898/nested-json-flattener`

## 3. requirements と kit（再取得）

- `GET https://make.fun/api/competitions/<slug>/requirements` → HTTP 200
  - `competition.status` = `open`（受付中）
  - `entry_fee` = `null`（キーはあり、値が null。参加費 $0）
  - `deadlines.entries_close` = `2026-12-19T04:00:00.000Z`。確認時点（05:39Z、12/18）は締切前
- `GET https://make.fun/c/<slug>/kit` → HTTP 200、application/gzip、9,671,032 bytes
- `cli/makefun.mjs` sha256 `fafba713b42dc5272c7e0d0428c5702c432d1360e2d2cfb56183100f8ec84473`（160・162 と同じ）、node v22.18.0

| 出所 | bundle_sha256 |
|---|---|
| kit 側（`kit.json` の `bundle_sha256`） | `188a6062f68edb3de850edb9672bb3d7709b5a099efe396b9fda10a935809e84` |
| サイト側（`/api/competitions/<slug>/kit` の `bundle_sha256`） | `188a6062f68edb3de850edb9672bb3d7709b5a099efe396b9fda10a935809e84` |
| サイト側（requirements の `escrow.hashes.rules_sha256`。requirements にトップレベルの `bundle_sha256` は無い） | `188a6062f68edb3de850edb9672bb3d7709b5a099efe396b9fda10a935809e84` |

**一致**（160 の記録とも同じ値）。

## 4. bundle（dry-run）

構築 worktree 159 は削除済みなので、discovery では構築セッションを見つけられない（160 で確認済み）。そこで指示書の手順 5 どおり、構築セッションの実ファイルを `--session` で指定した。`--prompt-via` と `--parent-session` は指示書の指定どおり付けていない。

```
node cli/makefun.mjs bundle --repo /Users/apple/claude-queue/worktrees/163 \
  --prompt-file ~/claude-queue/assets/makefun/prompt-free0.txt --prompt-origin other \
  --redact-file ~/claude-queue/assets/makefun/redact.txt \
  --session ~/.claude/projects/-Users-apple-claude-queue-worktrees-159/734f5212-9308-4681-a6b1-1b0f32a3ec03.jsonl \
  --session ~/.claude/projects/-Users-apple-claude-queue-worktrees-159/e07299cc-7397-431a-b6be-d5589dcadd62.jsonl \
  --out <work>/bundle.tar.gz --dry-run
```

結果は **rc=1**。出力の全文（SQLite の ExperimentalWarning 2 行を除く）:

> makefun bundle: --prompt-origin other names what started the run with --prompt-via "<what started it>"

`bundle --help` の該当箇所（原文）:

> [--prompt-file <file>] [--prompt-origin typed|scheduled|handed-off|other]
> [--prompt-via "<what started it>"]
> …
> person's words in a file with --prompt-file <file>, say how they reached you with --prompt-origin
> typed|scheduled|handed-off|other and, unless they were typed, say in one line what started the run
> with --prompt-via "<what started it>".

160 の dry-run で出た fix 文にも同じ要件が書かれている（原文抜粋）: "a prompt the person typed into no session the upload can carry, written in another app or handed over as a file, was handed off by no session: pass it with --prompt-file, --prompt-origin other and a --prompt-via line saying where it came from"。

## 5〜6. kit check と submit

どちらも実行していない。bundle がないので check に渡せるものがない。submit は 0 回で、この版の提出枠はまだ使っていない。make.fun キーの scope の確認（403 の有無）にも進んでいない。

## koki が判断・対応すること（締切 2026-12-19 13:00 JST）

1. **`--prompt-via` に書く一行を決める。** `other` の意味（どのセッションにも打ち込まれていないプロンプト。別アプリで書いた、ファイルで渡した、など）に合わせて、prompt-free0.txt の出所を一行で書く。
2. 指示書テンプレートの手順 5 にある「`other`/`typed` 系では via 併用を CLI が拒否する」という記述を直す。今の kit では、`typed` 以外の origin で via が必須になる。
3. 上の 2 点を反映して再投入する。今回も submit は 0 回なので、再投入しても二重提出にはならない。

## 矛盾・気づき

- **指示書の手順 5 と kit CLI の挙動が逆になっている。** 指示書は「origin が other/typed 系なら CLI が via の併用を拒否する前例がある」として via を外している。しかし今の kit（`fafba713…`）は `other` で via を必須にしている。161・162 の結果ファイルですでに同じ指摘が出ていたが、本チケットの指示書には反映されていなかった。
- 160 の結果ファイルの DEBT（テンプレートに `--parent-session` の指定がない）への対応として `other` へ切り替えた。この切り替え自体は fix 文の案内と合っている。足りなかったのは via の一行だけ。

## 資格情報の扱い

credentials と keypair.json は `ls -la` で存在と mode を見ただけで、読み取り・出力・コピーはしていない。本レポートには資格情報の値も redact 対象語も含めていない。dry-run は引数チェックで終わったため、redact の note を含む出力は生成されていない。
