# Nested JSON Flattener 構築レポート（チケット159）

- slug: u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce
- ブランチ: maint/nested-json-flattener-build-159
- 実施日: 2026-12-18
- 状態: 構築完了（bundle 作成・kit check・submit は未実施。後続チケット **160** の担当）

## 段階記録

1. レポート作成: 完了（雛形コミット `fc9c23a`）
2. 環境: `node --version` → `v22.18.0`（22.18 以上を満たす）。`/usr/local/bin/gh auth status` → `Logged in to github.com account shin9898 (keyring)`、Active account: true
3. 資格情報: `~/claude-queue/.makefun/credentials` は存在する（`test -e` のみ。中身は開いていない）
4. requirements 確認（`GET https://make.fun/api/competitions/<slug>/requirements` → HTTP 200）
   - `competition.status` = `open`、harness = `program/v1`
   - `entry_fee` = `null`（参加費 $0、変更なし）
   - `deadlines.entries_close` = `2026-12-19T04:00:00.000Z`（= 2026-12-19 13:00 JST、指示書と一致）
   - deliverables: repo_url / commit_sha / bundle / transcripts（任意）/ title（任意）/ entry_message / entry_signature / LICENSE（OSI 承認）/ **main.ts**（リポジトリ直下、node22）/ `.makefun/owner.json`（GitHub owner がアカウントの login と異なる場合のみ）
5. kit 再取得と照合（`GET https://make.fun/c/<slug>/kit` → HTTP 200、application/gzip、9,671,032 bytes、tarball sha256 `c911ebb40822a44bad3b1f16c3b95e4665bac2c5d8bd36b7505731b09d685bfe`）
   - kit 側 `kit.json` の `bundle_sha256`: `188a6062f68edb3de850edb9672bb3d7709b5a099efe396b9fda10a935809e84`
   - サイト側 requirements の `escrow.hashes.rules_sha256`: `188a6062f68edb3de850edb9672bb3d7709b5a099efe396b9fda10a935809e84`
   - 判定: **一致**
   - 補足: requirements JSON に `bundle_sha256` というキーは無く、同じ値が `rules_sha256` として載っている（153・156 と同じ構造）。competition.yaml 冒頭コメントの bundle_sha256 も同値
6. kit の仕様（competition.yaml の rules から要点）
   - 実行: `node main.ts`（Node.js 22、標準ライブラリのみ、ネットワーク無し）。`/input/<id>.in`（唯一のファイル）を読み `/output/<id>.out` を書く。標準入力は閉じられている
   - 出力: バイト一致比較。全行 LF 終端（最終行も）、BOM 無し。カンマ・`"`・LF・CR を含むフィールドだけ引用し `"` は二重化。ヘッダーは `names.sort()`（UTF-16 コード単位順）。`[]` は LF 1 個
   - 制限: 各テスト wall 1.5 秒（practice 3 秒）、1 CPU、1024 MB、2 回実行で同一バイト必須、リポジトリ 1 MiB 以下、source_only。順位は CPU 時間
   - スターター: kit に starter ディレクトリは無い（`examples/` と `program/scorer/` のみ）
   - compress: kit に compress の要求は無く、提出物は素のソース。正典R11の compress 手順は**対象外**
7. 提出物の構築（構築コミット `274696f5c2d9508ce1a7daa1e9db7747704cc93e`）
   - `main.mjs`: `JSON.parse` 1 回 → 再帰で各セルを 1 度だけ文字列化し、列番号とセル文字列をフラット配列に記録（列マップは `Object.create(null)` で `__proto__` 等も通常キー扱い）→ 列名を既定 `sort()` → 列ごとの順位表で、使い回す行バッファへセルを置いて `join(',')`。配列は `JSON.stringify`、null は空セルだが列は作る、空オブジェクトは列を作らない。ローカル実行用に `main.mjs <in> [<out>]` と標準入出力も受け付ける
   - `main.ts`: `import './main.mjs';` の 1 行（kit rules の指定どおり）
   - `LICENSE`: 1 行目 `SPDX-License-Identifier: MIT`、MIT 本文
   - `README.md`: requirements の `how_to_submit.readme_template` に沿ったバッジ 3 つ（owner/repo は `shin9898/nested-json-flattener`。`{referral_code}` は値が無いため ref パラメータごと外した）、手法、実行方法
8. 観測（ローカル: Node v22.18.0）
   - 公開サンプル（ブリーフの `sample.txt` を `node main.mjs < sample.txt | python3 check_sample.py`）: **`Sample passed.`**
   - kit の公開例 5 件を `node main.ts <in> <out>` で実行し、参照出力と `cmp` でバイト比較:

     | case | 結果 | wall（`/usr/bin/time -p`） |
     |---|---|---|
     | ex1-brief | PASS | 0.22s（初回。キャッシュ前） |
     | ex2-edges | PASS | 0.05s |
     | ex3-empty | PASS | 0.04s |
     | ex4-no-columns | PASS | 0.04s |
     | p1-practice | PASS | 0.10s |

   - 決定性: p1-practice を 2 回実行し `cmp` でバイト一致（sha256 `45035f9c1cd56370661872693fffd0ac029dc280531c720fd65bf7faf70fcc54`）
   - 時間: p1-practice 3 回とも real 0.08s / user 0.09s / sys 0.01s。何もしない `node -e ''` は real 0.02s / user 0.01s
   - 追加の端ケース（`$TMPDIR` の使い捨て入力。CRLF と空白入り）: `__proto__`（オブジェクトと数値の両方）・`constructor`・`toString: null`・ドット入りキー・`"10"`/`"2"`・😀・U+E000・U+FF5A のヘッダー順が UTF-16 順になること、CR を含む値と配列内オブジェクトの引用を目視で確認

## 指示書と kit の食い違い

- 指示書は提出物を `main.mjs` としているが、kit rules と requirements の deliverables は「エントリは `main.ts`（`node main.ts` で実行）。`main.mjs` を残すなら `import './main.mjs';` 1 行の `main.ts` を置く」と定めている。kit に従い、両方をコミットした

## ブランチの差分（`550f599` からのファイル一覧）

| ファイル | 内容 |
|---|---|
| `main.mjs` | 新規。平坦化と CSV 出力の本体 |
| `main.ts` | 新規。採点が実行する entrypoint（1 行） |
| `LICENSE` | 1 行目に SPDX 行を追加 |
| `README.md` | 書き換え。バッジ・手法・実行方法 |
| `docs/audits/nested-json-flattener-report-159.md` | 新規。本レポート |

## 後続チケット160への引き継ぎ

- bundle 作成（`node cli/makefun.mjs bundle ...`）、kit check、署名つき submit は**このチケットでは実施していない**。後続チケット **160** の担当
- 提出対象は watcher が push したこのブランチのコミット。構築コミットは `274696f5c2d9508ce1a7daa1e9db7747704cc93e`（レポート更新コミットはこの後に積まれるので、160 は push 後の HEAD を参照する）
- 160 で bundle_sha256 を再照合すること（今回の値: `188a6062f68edb3de850edb9672bb3d7709b5a099efe396b9fda10a935809e84`）
- 160 で要確認: requirements の `repo_readme` と `repo_about` チェック（GitHub About の description・homepage・topics）。`gh repo edit` は外部への変更なので本チケットでは実施していない
- 締切: 2026-12-19T04:00:00Z（13:00 JST）

## 資格情報の扱い

- `~/claude-queue/.makefun/credentials` は `test -e` で存在のみ確認。読み取り・出力・コピーはしていない
- 本レポートに資格情報の値は含まれない
