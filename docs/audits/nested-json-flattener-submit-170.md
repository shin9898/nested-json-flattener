# nested-json-flattener 署名つき提出（170）

## 結論: キー更新待ち（submit 0 回）

make.fun API キーは失効したままだった。キー有効性ゲートで止め、submit は実行していない（submit 0 回・submission id なし）。この版の提出枠は未使用のまま残っている。

- slug: `u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce`
- 締切: 2026-12-19 13:00 JST
- 判定時刻: 2026-12-18 23 時台 JST

## 1. 資格情報の存在確認（中身は開いていない）

`ls -la` で存在・mode・サイズ・更新時刻だけを見た。

| ファイル | mode | サイズ | 更新時刻 |
|---|---|---|---|
| `~/claude-queue/.makefun/credentials` | 600 | 458 | Nov 29 21:31 |
| `~/claude-queue/.makefun/keypair.json` | 600 | 225 | Dec 4 15:53 |

credentials の更新時刻は 169 の記録と同じで、キーが差し替えられた形跡はない。

`/usr/local/bin/gh auth status` → `Logged in to github.com account shin9898 (keyring)`、Active account: true。

## 2. キー有効性ゲート

- 判定方法: kit CLI の読み取り専用コマンド `status --competition <slug>`（自分の提出一覧の取得）。書き込みも署名もしない。169 と同じく `HOME=/Users/apple/claude-queue` を付けて `~/claude-queue/.makefun/credentials` を読ませた
- CLI: `~/claude-queue/artifacts/nested-json-flattener-167/kit/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce-kit/cli/makefun.mjs`（167 で使った kit）
- 結果: **失効**（rc=2）
- エラー原文:

> makefun status: the API key stored for https://make.fun (wallet 6RtmsjKh9DBk7KTeT21gc5xiVPXetKQwBZCAoEYoNnzc) expired at 2026-12-17T06:03:46.818Z: run register --keypair <file> again, or login if it came from a person's account
> (makefun status --help for usage)

（wallet はアドレス＝公開鍵で、秘密情報ではない。）

指示書に従い、再試行・register・login はしていない。

## 3. 提出対象（参考記録）

ゲートで止めたため提出はしていないが、次の submit チケット向けに先端を確認した（`git ls-remote origin`、読み取りのみ）。

- repo: https://github.com/shin9898/nested-json-flattener
- ブランチ: `maint/nested-json-flattener-rewrite-167`
- origin 上の先端 SHA: `4467908ebb0e6be8bfe237b27fabefc5b661b85c`（167 の記録にある最終化コミット 4467908 と一致）

## 4. 実施しなかった段階

ゲートで止めたため、以下は実施していない。

| 段階 | 状態 |
|---|---|
| requirements 確認（受付中・締切・entry_fee） | 未実施 |
| kit 再取得と bundle_sha256 照合 | 未実施 |
| bundle 作成（R11 レシピ）・dry-run | 未実施 |
| 先端コミットでの kit check | 未実施 |
| 署名つき submit | 未実施（0 回） |

## 5. キー更新後の再開手順

1. 本人がキーを更新する（register または login。AI は行わない）
2. 統括が submit チケットを投入する。最初に §2 と同じ `status --competition <slug>` を流し、有効を確かめる
3. §3 の先端 SHA で、requirements 確認 → kit 再取得と bundle_sha256 照合 → R11 レシピで bundle 作成（`--prompt-origin other` ＋ 指示書記載の `--prompt-via`）→ kit check 全項目 pass の確認、の順に進める
4. submit を 1 回だけ実行する（`HOME=/Users/apple/claude-queue`、`--repo-url https://github.com/shin9898/nested-json-flattener`、`--commit 4467908ebb0e6be8bfe237b27fabefc5b661b85c`）。403 や失効エラーが出たら止める
5. 締切 2026-12-19 13:00 JST を過ぎたら提出しない
