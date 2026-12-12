---
title: 合成档案任务
schedule: manual
enabled: false
agent: synthetic-executor
model: synthetic-profile-model
provider: synthetic-provider
ai_agent:
- synthetic-profile-agent
connections:
- synthetic-mail
- synthetic-notes
permissions:
  allow:
  - Api(GET /search)
  deny:
  - Api(POST /notify)
run_in:
  mode: existing_chat
  chat_id: synthetic-authored-chat
artifacts:
- path: output/fixture.md
  title: 合成产物
  kind: markdown
schedule_config:
  frequency: weeks
  interval: 2
  days_of_week:
  - 1
  - 3
  at_hour: 9
  at_minute: 30
  timezone: Asia/Shanghai
user_extension:
  nested:
  - null
  - false
  - café
  - 東京
---

只处理同一合成档案，保留用户正文。
