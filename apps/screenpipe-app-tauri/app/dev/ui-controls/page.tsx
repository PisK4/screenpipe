// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function UiControlsPreview() {
  const [dark, setDark] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [selected, setSelected] = useState("ready");
  const [enabled, setEnabled] = useState(true);
  const originalDark = useRef<boolean | null>(null);

  useEffect(() => {
    if (process.env.NEXT_PUBLIC_SCREENPIPE_WEB_DEV !== "mock") return;
    const root = document.documentElement;
    originalDark.current = root.classList.contains("dark");
    const syncTheme = () => setDark(root.classList.contains("dark"));
    const observer = new MutationObserver(syncTheme);
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    syncTheme();
    setMounted(true);
    return () => {
      observer.disconnect();
      if (originalDark.current !== null) {
        root.classList.toggle("dark", originalDark.current);
      }
    };
  }, []);

  if (process.env.NEXT_PUBLIC_SCREENPIPE_WEB_DEV !== "mock" || !mounted) return null;

  return (
    <main data-ui-controls-gallery className="h-screen overflow-y-auto bg-background px-6 py-8 text-foreground">
      <div className="mx-auto max-w-5xl space-y-6">
        <header className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5">
          <div>
            <p className="text-xs text-muted-foreground">仅浏览器模拟 · 合成控件状态</p>
            <h1 className="mt-2 font-sans text-2xl font-semibold">共享控件</h1>
            <p className="mt-1 text-sm text-muted-foreground">用于检查键盘操作、焦点和主题样式。</p>
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() => document.documentElement.classList.toggle("dark")}
          >
            切换到{dark ? "亮" : "暗"}色主题
          </Button>
        </header>

        <div className="grid gap-6 md:grid-cols-2">
          <section aria-labelledby="buttons-heading" className="space-y-3 border-b border-border pb-6 md:border-b-0">
            <h2 id="buttons-heading" className="font-sans text-lg font-medium">按钮</h2>
            <div className="flex flex-wrap items-center gap-3">
              <Button type="button">保存更改</Button>
              <Button type="button" variant="outline">次要操作</Button>
              <Button type="button" variant="ghost">轻量操作</Button>
              <Button type="button" disabled>不可用</Button>
            </div>
          </section>

          <section aria-labelledby="input-heading" className="space-y-3 border-b border-border pb-6 md:border-b-0">
            <h2 id="input-heading" className="font-sans text-lg font-medium">输入框</h2>
            <div className="space-y-2">
              <Label htmlFor="ui-controls-name">显示名称</Label>
              <Input id="ui-controls-name" placeholder="输入名称" defaultValue="Screenpipe" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ui-controls-invalid">无效值示例</Label>
              <Input id="ui-controls-invalid" aria-invalid="true" aria-describedby="ui-controls-error" defaultValue="" placeholder="需要填写" />
              <p id="ui-controls-error" className="text-sm text-destructive">请填写名称后继续。</p>
            </div>
            <p className="font-mono text-xs text-muted-foreground">技术值示例：/Users/example/recordings</p>
          </section>

          <section aria-labelledby="select-heading" className="space-y-3 border-b border-border pb-6 md:border-b-0">
            <h2 id="select-heading" className="font-sans text-lg font-medium">选择框</h2>
            <Select value={selected} onValueChange={setSelected}>
              <SelectTrigger aria-label="运行状态">
                <SelectValue placeholder="选择状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ready">已就绪</SelectItem>
                <SelectItem value="paused">已暂停</SelectItem>
                <SelectItem value="long">这是一个较长的合成状态名称，用于检查菜单宽度</SelectItem>
                <SelectItem value="disabled" disabled>不可选择</SelectItem>
              </SelectContent>
            </Select>
            <p role="status" className="text-sm text-muted-foreground">当前：{selected}</p>
          </section>

          <section aria-labelledby="switch-heading" className="space-y-3 border-b border-border pb-6 md:border-b-0">
            <h2 id="switch-heading" className="font-sans text-lg font-medium">开关</h2>
            <div className="flex items-center gap-3">
              <Switch aria-label="合成开关状态" checked={enabled} onCheckedChange={setEnabled} />
              <span>{enabled ? "已启用" : "已停用"}</span>
              <Switch aria-label="不可用的开关" disabled />
            </div>
          </section>

          <section aria-labelledby="tabs-heading" className="space-y-3 border-b border-border pb-6 md:border-b-0">
            <h2 id="tabs-heading" className="font-sans text-lg font-medium">选项卡</h2>
            <Tabs defaultValue="summary">
              <TabsList aria-label="合成内容视图">
                <TabsTrigger value="summary">摘要</TabsTrigger>
                <TabsTrigger value="details">详细信息</TabsTrigger>
              </TabsList>
              <TabsContent value="summary">摘要内容保持普通正文阅读样式。</TabsContent>
              <TabsContent value="details">技术值 <code className="font-mono">frame_count=120</code></TabsContent>
            </Tabs>
          </section>

          <section aria-labelledby="dialog-heading" className="space-y-3">
            <h2 id="dialog-heading" className="font-sans text-lg font-medium">对话框</h2>
            <Dialog>
              <DialogTrigger asChild>
                <Button type="button" variant="outline">打开对话框</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogTitle>合成对话框</DialogTitle>
                <DialogDescription>用 Escape 关闭，并检查焦点返回到打开按钮。</DialogDescription>
                <p className="text-sm">这里不连接后端，也不保存输入。</p>
              </DialogContent>
            </Dialog>
          </section>
        </div>
      </div>
    </main>
  );
}
