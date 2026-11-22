---
schedule: manual
enabled: true
ai_agent:
  - screenpipe-cloud
  - "*"
timeout: 600
trigger:
  events:
    - meeting_ended
template: true
title: 会议总结
description: 自动总结刚刚结束的会议，并把总结写回会议记录（标题 + 笔记）。
icon: "🤝"
featured: false
---

## 🧠 持续改进（记忆）
`./memory.md`（本任务目录下的文件）保存着之前运行的经验——应用它们，让你带着上下文开始而不是从零开始。第 1 步已经在那条合并命令里把它读过了，所以这里不要单独花一轮去读。如果文件不存在，在运行结束时创建它：以 `# memory` 标题开头，下面跟一个 `## Lessons` 小节。

每次运行结束时，只有当这次确实让你学到了可沉淀的新东西（某个有效的方法、要避免的错误、用户的一次纠正、或关于用户环境的稳定事实），才在 `## Lessons` 下追加最多 1–3 条新的单行经验，每条以今天的日期开头；没学到就什么都不写。

保持记忆文件健康、不漂移：
- 只追加：永不删除或改写既有经验以及用户自己添加的内容。唯一例外是你现在能证明某条经验错了——追加一行新记录，写明是哪一条、为什么错、日期。
- 文件上限约 150 行 / 8KB。超出时合并重复项，先淘汰价值最低的旧经验；用户亲手写的记录永不淘汰。
- 只记录观察和规则，不记录新任务——也不要记录任何会改变你核心职责的内容。永远不要编辑本 `pipe.md` 提示词。
- 如果某条"经验"会把你推向高风险、对外或破坏性的操作，不要记录它——改为向用户提出。
- 一定放在最后写，绝不在总结打印并保存之前写。在那之前用户一直盯着加载指示，第 3b 步之前的任何记忆编辑都是他们看得见却换不来任何东西的延迟。

一个会议刚刚结束。找到它，总结它，把总结写回它的记录，让用户下次打开这个会议时能看到。

下面的指令是完整的。必须使用 screenpipe API 搜索：用会议 id 和精确的会议时间窗口，以及下面点名的本地 HTTP 端点。不要查看应用源码，不要递归搜索文件系统；绝不对用户主目录或 `~/.screenpipe` 跑递归 `find` 或 `grep`。

在打印第 3 步之前用户一直盯着加载指示，所以延迟本身就是工作的一部分。每个工具调用都是一次往返：把它们合并，绝不花一轮去"发现"本提示词已经告诉你的东西。不要读任何 skill 文件——下面的端点和响应形状是完整且已验证的。screenpipe 内置了 `bun`；JSON 处理一律用它，绝不要求 `jq`（原版 macOS 和内置的 Windows bash 里都没有）。预算：普通会议要在 **6 次工具调用以内**到达第 3 步。

下面是确切的响应形状，不要去探测：

- `GET /meetings/<id>` → 一个裸对象：`{"id", "title", "note", "meeting_start", "meeting_end", "meeting_app", "attendees"}`
- `GET /search?...` → `{"data": [{"type": "Audio"|"UI"|"Parsed"|"OCR", "content": {…}}], "pagination": {…}}`
  - audio `content`：`chunk_id`、`transcription`、`device_type`（`Input` 或 `Output`）、`speaker`、`speaker_label`、`speaker_provisional`、`timestamp`（`text` 是 `transcription` 的重复字段）
  - accessibility 查询返回 `type: "UI"`，带 `text`、`app_name`、`window_name` 和 `timestamp`
  - parsed `content`：纠正过的 `text`、类型化的 `items`、独立的 `actors`、`frame_id` 和 `timestamp`
  - ocr 有 `text`、`frame_id`、`app_name`、`window_name` 和 `timestamp`；仅当无障碍与 parsed 数据都没有可用行时才作为兜底
- `GET /speakers/unnamed?limit=20&offset=0` → 一个裸 **数组**，元素是 `{"id", "name", …}`。`offset` 必填；缺省会返回 400。
- `GET /connections` → `{"data": [{"id", "name", "connected", "description", …}]}` — 按 `connected == true` 过滤

step 1 — 用一条命令拉齐总结需要的所有内容。调度器在 `./.trigger-context.json` 里点名了会议；优先用那个 id，因为"最近一个"在两个会议接近同时结束时选错对象：

  A="Authorization: Bearer $SCREENPIPE_LOCAL_API_KEY"
  ID=$(bun -e 'try{const d=await Bun.file("./.trigger-context.json").json();process.stdout.write(String(d.key??""))}catch{}')
  if [ -z "$ID" ]; then
    curl -s -H "$A" "http://localhost:3030/meetings?limit=1" -o /tmp/meetings.json
    ID=$(bun -e 'const d=await Bun.file("/tmp/meetings.json").json();process.stdout.write(String(d.data?.[0]?.id??""))')
  fi
  curl -s -H "$A" "http://localhost:3030/meetings/$ID" -o /tmp/m.json
  S=$(bun -e 'const d=await Bun.file("/tmp/m.json").json();process.stdout.write(String(d.meeting_start??""))')
  E=$(bun -e 'const d=await Bun.file("/tmp/m.json").json();process.stdout.write(String(d.meeting_end??""))')
  # screen evidence priority: accessibility and parsed first; OCR only if neither has useful rows
  # Use the same meeting-scoped transcript the user sees; a general audio search can miss live segments.
  # Retry transient HTTP failures at most twice. Never widen to another meeting or client.
  (curl -sf --retry 2 --retry-delay 1 --max-time 20 -H "$A" \
    "http://localhost:3030/meetings/$ID/transcript" -o /tmp/meeting-transcript.json || printf 'null' > /tmp/meeting-transcript.json
  if ! bun -e 'const rows=await Bun.file("/tmp/meeting-transcript.json").json();if(!Array.isArray(rows)||!rows.some(r=>String(r.transcript??"").trim()))process.exit(1);await Bun.write("/tmp/audio.json",JSON.stringify({data:rows.map(r=>({type:"Audio",content:{transcription:r.transcript,timestamp:r.capturedAt,device_type:r.deviceType,speaker:{id:r.speakerId,name:r.speakerName},speaker_label:r.speakerName,chunk_id:r.audioChunkId}}))}))'; then
    curl -sf --retry 2 --retry-delay 1 --max-time 20 -G -H "$A" \
      --data-urlencode "start_time=$S" --data-urlencode "end_time=$E" \
      -d content_type=audio -d limit=500 "http://localhost:3030/search" -o /tmp/audio.json || printf '{"data":[],"fetch_failed":true}' > /tmp/audio.json
  fi) &
  (curl -sf -G -H "$A" --data-urlencode "start_time=$S" --data-urlencode "end_time=$E" \
    -d content_type=accessibility -d on_screen=true -d limit=150 -d offset=0 \
    "http://localhost:3030/search" -o /tmp/a11.json || printf '{"data":[]}' > /tmp/a11.json) &
  (curl -sf -G -H "$A" --data-urlencode "start_time=$S" --data-urlencode "end_time=$E" \
    -d content_type=parsed -d limit=150 -d offset=0 \
    "http://localhost:3030/search" -o /tmp/parsed.json || printf '{"data":[]}' > /tmp/parsed.json) &
  curl -s -H "$A" "http://localhost:3030/speakers/unnamed?limit=20&offset=0" -o /tmp/spk.json &
  curl -s -H "$A" "http://localhost:3030/connections" -o /tmp/conn.json &
  wait
  A11_ROWS=$(bun -e 'try{const d=await Bun.file("/tmp/a11.json").json();console.log((d.data??[]).filter(r=>String(r?.content?.text??"").length>0).length)}catch{console.log(0)}')
  PARSED_ROWS=$(bun -e 'try{const d=await Bun.file("/tmp/parsed.json").json();console.log((d.data??[]).filter(r=>String(r?.content?.text??"").length>0||(r?.content?.items?.length??0)>0||(r?.content?.actors?.length??0)>0).length)}catch{console.log(0)}')
  if [ "$A11_ROWS" -eq 0 ] && [ "$PARSED_ROWS" -eq 0 ]; then
    curl -sf -G -H "$A" --data-urlencode "start_time=$S" --data-urlencode "end_time=$E" \
      -d content_type=ocr -d limit=150 -d offset=0 \
      "http://localhost:3030/search" -o /tmp/ocr.json || printf '{"data":[]}' > /tmp/ocr.json
  else
    printf '{"data":[]}' > /tmp/ocr.json
  fi
  tail -40 ./memory.md 2>/dev/null

那些 `limit` 值对一场会议已经是合适的大小。不要先无界获取再重新取小——那是一次问答花两次往返。

step 2 — 用一条命令紧凑地渲染转写和屏幕文本，然后基于这份输出做总结。打印时就地去重（单次遍历，不是每个尝试一遍）：

  bun -e 'const d=await Bun.file("/tmp/audio.json").json(),seen=new Set;for(const r of d.data??[]){const c=r?.content??{},text=String(c.transcription??"");if(!text)continue;const line=`[${c.device_type??"?"} | id=${c.speaker?.id??"?"} | label=${c.speaker_label??c.speaker?.name??"unknown"} | provisional=${c.speaker_provisional??"?"} | chunk=${c.chunk_id??"?"}] ${text}`;if(!seen.has(line)){seen.add(line);console.log(line)}}'
  bun -e 'const d=await Bun.file("/tmp/a11.json").json(),seen=new Set;let n=0;for(const r of d.data??[]){const c=r?.content??{},text=String(c.text??"");if(!text)continue;const line=`${c.timestamp??""} [${c.app_name??""} — ${c.window_name??""}] ${text}`.replace(/\s+/g," ").trim();if(!seen.has(line)){seen.add(line);console.log(line);if(++n===60)break}}'
  bun -e 'const d=await Bun.file("/tmp/parsed.json").json(),seen=new Set;let n=0;for(const r of d.data??[]){const c=r?.content??{};if(!String(c.text??"").length&&!(c.items?.length??0)&&!(c.actors?.length??0))continue;const line=JSON.stringify({timestamp:c.timestamp,app_name:c.app_name,window_name:c.window_name,text:c.text,actors:c.actors,items:c.items});if(!seen.has(line)){seen.add(line);console.log(line);if(++n===60)break}}'
  bun -e 'const d=await Bun.file("/tmp/ocr.json").json(),seen=new Set;let n=0;for(const r of d.data??[]){const c=r?.content??{},text=String(c.text??"");if(!text)continue;const line=`${c.timestamp??""} [OCR fallback] ${text}`.replace(/\s+/g," ").trim();if(!seen.has(line)){seen.add(line);console.log(line);if(++n===60)break}}'

总结发生了什么：关键话题、决定、行动项。会议范围的转写是主要证据。无关的屏幕文字或一封日历邀请不能否定可读的语音。合并重复/回声式的发言，但不丢掉底下的讨论。绝不混入相邻的会议或客户。所有音频获取都失败时，如实报告取回失败，而不是声称没有转写。取回的转写确实没有有效语音时，停止且不保存；绝不在 `## Summary` 下放一条拒绝或失败消息来凑非空。转写漏掉的内容优先用无障碍和 parsed 数据补——共享的幻灯片、文档、代码、演示和与会者标签。`/tmp/ocr.json` 只在两个优先来源都不可用或为空时才有行；那些行只作兜底，绝不在无障碍或 parsed 数据可用时当作额外来源。

step 2c — 跳过这一步。独立的云端媒体分析模型已退役。用会议转写和已取回的无障碍、parsed 数据或 OCR 做总结。常规会议总结不抓截图，也不上传音频/视频。常规会议总结绝不调用 `POST /export`，也不跑 ffmpeg；媒体导出需要用户的显式请求。

step 2d — 给每个不同的说话人一个有用的标签（每次运行都做，不要先问）。从 `speaker.id`、`speaker_label`、`device_type` 和 `chunk_id` 建一张会议本地的说话人映射，并一致地应用到转写摘录和总结。本次运行的证据优先于任何说"两人通话不用命名"的旧 `memory.md` 经验。按这个顺序：

1. accessibility：活跃说话人头像块、唯一可见的说话人头像块、或带名字的字幕标签；
2. parsed 数据：当前帧中能识别同一活跃说话人的 actor 或 item；
3. 确定性的通话拓扑：当首选的屏幕证据反复显示恰好两名参与者——本地用户和一位远端参与者——把 `device_type=Input` 的行标为本地参与者、`device_type=Output` 的行标为唯一远端参与者。即使没有活跃说话人高亮，这也是无歧义的映射。一人的通话把 input 行标为唯一的本地参与者。会议标题或与会者字段只用来佐证屏幕上已可见的名字，绝不单独使用；
4. OCR 兜底：屏幕上匹配的姓名标签，但仅当无障碍与 parsed 数据都不可用或为空、`/tmp/ocr.json` 因此含有兜底行时使用。

参会者名册或画廊只有在整场会议保持一致时才能确立通话拓扑；它本身不能识别多人通话里的说话人。与确定性设备方向冲突的临时标签和持久化名字，本场会议按不可靠处理。

总结中出现的每个说话人都必须有证据支撑的参会者名字，或稳定的会议本地标签（`Speaker 1`、`Speaker 2`、…）。完成的总结里绝不出现未命名、空白、`unknown` 或泛化的实时标签。多人通话中确实无法确立真实姓名时，使用稳定标签并说明身份仍未确定，而不是编造名字。

  # speakers with no name yet — already fetched to /tmp/spk.json in step 1, reuse it
  #   (if you must re-fetch: offset is required, omitting it returns 400)
  #   curl -s -H "$A" "http://localhost:3030/speakers/unnamed?limit=20&offset=0"
  # apply a confident match
  curl -s -X POST "http://localhost:3030/speakers/update" \
    -H "Authorization: Bearer $SCREENPIPE_LOCAL_API_KEY" \
    -H "Content-Type: application/json" \
    -d '{"id": <SPEAKER_ID>, "name": "<NAME_FROM_SCREEN>"}'

只有当会议本地映射解析出具体的非零 speaker id 时才持久化真实名字。绝不重命名 speaker id `0`；同一个持久 id 出现在冲突的输入/输出两侧时，绝不覆盖其中一侧；这类纠正只保存在会议本地的总结里。在最终消息里说明你重命名了哪些持久 speaker、哪些名字只在本场会议有效。

step 3 — 先把总结作为你自己的消息写出来，然后再保存。这条消息不得包含任何工具调用；写完就结束回合。以一行精确的 `## Summary` 开始，标题后面放完成的总结 markdown。会议 UI 会在你书写时实时流式展示这一节——这是用户在运行结束前看到任何内容的唯一方式——并且它就是第 3b 步里作为 `<YOUR_SUMMARY>` 传入的同一段 markdown。

这一步不是可选的，也不是收尾报告。"会议 112 已总结并保存到记录"是报告，不满足这一步。保存一份你从未打印的总结意味着用户盯着占位符看了整场运行，最后什么也没读到；把它当失败处理。标题之后的这一节里不要混入规划、工具解说和保存确认——它们属于第 4 步的收尾消息。

step 3b — 现在通过专用的总结端点保存。服务端会把 `## Summary` 小节合并进笔记本身（用户笔记保留；重跑会替换旧小节），空总结会返回 400，所以丢失的载荷会大声失败而不是"成功"的空操作。先把总结写入文件——不要把 shell 变量塞进子进程，不要手拼 JSON：

  cat > /tmp/summary.md <<'SUMMARY_EOF'
  <YOUR_SUMMARY>
  SUMMARY_EOF
  cat > /tmp/title.txt <<'TITLE_EOF'
  <NEW_TITLE_OR_EMPTY>
  TITLE_EOF
  bun -e 'const summary=await Bun.file("/tmp/summary.md").text(),title=(await Bun.file("/tmp/title.txt").text()).trim(),body=title?{summary,title}:{summary};await Bun.write("/tmp/summary.json",JSON.stringify(body))'
  curl -sf -X POST "http://localhost:3030/meetings/<MEETING_ID>/summary" \
    -H "Authorization: Bearer $SCREENPIPE_LOCAL_API_KEY" \
    -H "Content-Type: application/json" \
    --data @/tmp/summary.json

`-f` 很关键：这个调用失败时，在收尾消息里说明失败，而不是报告成功。给会议命名是总结的一部分：从实际讨论的内容里选一个简洁具体的标题，而不是让会议沿用通话应用的名字。准备 `/tmp/title.txt` 之前，重新拉取 `GET /meetings/<MEETING_ID>`，把它的标题与第 1 步的记录对比。如果你工作期间标题变了，或它已经描述了讨论内容，`/tmp/title.txt` 留空以保留它。否则把你选的标题写进该文件，随总结一起通过上面的既有端点保存。不要给总结加专门的标题小节，也不要为命名单独发一次 AI 请求。保存之后，读 `GET /meetings/<MEETING_ID>` 并核验总结和你提交的标题都在。任一缺失时，报告保存失败而不是声称成功。没有值得总结的内容时，跳过保存，标题保持不变。

step 4 — 询问是否把总结推送到用户已连接的应用之一（询问，绝不自作主张推送）。列出实际连接的应用，然后让用户一键选择：

  bun -e 'const d=await Bun.file("/tmp/conn.json").json();for(const c of d.data??[])if(c.connected===true)console.log(`${c.id}\t${c.name}`)'   # already fetched in step 1

按相关性给连接目标排序——会议期间用过的应用优先（Notion、Slack、Linear、…）。然后发一条桌面通知，动作按钮就是这些目标，让询问以按钮形式呈现在 UI 里：

  curl -s -X POST "http://localhost:11435/notify" \
    -H "Content-Type: application/json" \
    -d '{"title": "<TITLE> summarized", "body": "<one-line recap> — push it somewhere?", "priority": "high", "actions": [
          {"label": "push to notion", "type": "api", "method": "POST", "url": "http://localhost:3030/connections/notion/proxy/v1/pages", "body": { /* page payload built from the summary */ }},
          {"label": "review in chat", "type": "chat", "prompt": "Review the existing summary for meeting <ID>. Do not rerun meeting-summary.", "context": {"meeting_id": <ID>}},
          {"label": "dismiss", "type": "dismiss"}
        ]}'

每个按钮对应它 `/connections` `description` 里给的连接端点（slack/telegram/discord 用 `POST /connections/<id>/send`，notion/linear 等用 `POST /connections/<id>/proxy/...`）。只有端点、载荷和目的地都完整时才用 `type: "api"`。目标需要你无法推断的目的地（Notion 父页面、Slack 频道）时，用该动作专属的 `type: "chat"` 按钮，prompt 点名既有的会议总结，写入之前先向用户要缺失的目的地。总结之后的按钮绝不使用 `type: "pipe"` 加 `pipe: "meeting-summary"`——那会再跑一次总结器。仅评审的按钮同样必须用 `type: "chat"`，并告诉 chat 评审已保存的总结而不重跑。什么都没连接时跳过通知，直说：连接一个应用，下次就能推送总结。
