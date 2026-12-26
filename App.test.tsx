import { expect, open, test } from "nsh/test";

test("默认情景：河北 1985 年出生、1000 元档、领到 100 岁", async () => {
  const app = await open("./App.tsx", { width: 1280, height: 1900 });
  expect(app.texts()).toContain("CN State Pension");
  expect(app.texts("id:hero-irr")).toEqual(["11.7%"]);
  expect(app.texts("id:hero-payout")).toEqual(["40 年"]);
  expect(app.texts("id:hero-monthly")).toEqual(["356 元"]);
  expect(app.texts("id:hero-total")).toEqual(["171,682 元"]);
  expect(app.texts()).toContain("领取年龄 × 缴费档次");
  expect(app.texts()).not.toContain("当前");
  expect(app.shows("id:target-age-slider")).toBe(false);
});

test("切换缴费档次后，结果和对比条同步更新", async () => {
  const app = await open("./App.tsx", { width: 1280, height: 1900 });
  await app.press("id:tier-8000");
  expect(app.texts("id:hero-irr")).toEqual(["7.3%"]);
  expect(app.texts("id:hero-monthly")).toEqual(["1,324 元"]);
  expect(app.texts("id:hero-total")).toEqual(["636,601 元"]);
  expect(app.texts()).toContain("净多拿 516,601 元");
  expect(app.texts("id:bar-8000").join("")).toContain("7.3%");
});

test("各档次同时展示净多拿、比上一档多拿和三个目标档位", async () => {
  const app = await open("./App.tsx", { width: 1280, height: 1900 });
  expect(app.texts()).toContain("最多净多拿");
  expect(app.texts()).toContain("8000 元档 · 516,601 元");
  expect(app.texts()).toContain("每多缴 1 元，边际净得最高");
  expect(app.texts()).toContain("300 元档 · 4.06 元");
  expect(app.texts("id:bar-8000").join("")).toContain("516,601 元");
  expect(app.texts("id:bar-8000").join("")).toContain("+153,968 元");
  expect(app.texts("id:bar-200").join("")).toContain("基准档");
});

test("对比区按年龄逐年比较，并给出临界年龄", async () => {
  const app = await open("./App.tsx", { width: 1280, height: 1900 });
  expect(app.texts("id:critical-age")).toEqual(["60"]);
  await app.press("text:股票 7.0%");
  expect(app.texts("id:critical-age")).toEqual(["64"]);
  expect(app.texts()).toContain("活过 64 岁，居民养老的期末财富超过 7.0% 自行投资。");
  expect(app.texts()).toContain("居民养老期末财富");
  await app.press("id:tier-8000");
  expect(app.texts("id:critical-age")).toEqual(["92"]);
});

test("整页可以滚动到口径与来源", async () => {
  const app = await open("./App.tsx", { width: 1280, height: 760 });
  const before = app.layout("id:method-toggle");
  expect(before).not.toBeNull();
  await app.scroll("id:page-scroll", 600);
  const after = app.layout("id:method-toggle");
  expect(after).not.toBeNull();
  expect((before!.y - after!.y) > 250).toBe(true);
  await app.press("id:method-toggle");
  expect(app.texts()).toContain("计算口径");
});

test("点击矩阵格子同时切换领取年龄与档次，整页重算", async () => {
  const app = await open("./App.tsx", { width: 1280, height: 3200 });
  await app.press("id:matrix-cell-60-3000");
  expect(app.texts("id:hero-irr")).toEqual(["3.3%"]);
  expect(app.texts("id:hero-payout")).toEqual(["0 年"]);
  expect(app.texts("id:hero-total")).toEqual(["59,051 元"]);
  expect(app.texts()).toContain("1985 年出生 · 3,000 元档 · 缴 15 年");
  expect(app.texts()).toContain("领到 60 岁 · 2045 年开始领取");

  await app.press("id:matrix-cell-65-1000");
  expect(app.texts("id:hero-irr")).toEqual(["7.7%"]);
  expect(app.texts("id:hero-payout")).toEqual(["5 年"]);
  expect(app.texts()).toContain("1985 年出生 · 1,000 元档 · 缴 15 年");
  expect(app.texts()).toContain("领到 65 岁 · 2045 年开始领取");
  expect(app.texts()).toContain("净多拿 20,747 元");
  expect(app.texts()).toContain("已选");
});

test("出生年份可直接输入，用于确定退休年份", async () => {
  const app = await open("./App.tsx", { width: 1280, height: 1900 });
  expect(app.value("id:birth-year-input")).toBe("1985");
  await app.clear("id:birth-year-input");
  await app.type("id:birth-year-input", "1990");
  expect(app.value("id:birth-year-input")).toBe("1990");
  expect(app.texts()).toContain("1990 年出生 · 1,000 元档 · 缴 15 年");
  expect(app.texts()).toContain("领到 100 岁 · 2050 年开始领取");
  expect(app.texts("id:hero-irr")).toEqual(["11.7%"]);

  await app.clear("id:birth-year-input");
  await app.type("id:birth-year-input", "1950");
  expect(app.texts()).toContain("请输入 1960–2010；当前仍按 1990 年计算");
  expect(app.texts("id:hero-irr")).toEqual(["11.7%"]);
});

test("法定退休年份：居民养老 60 岁，职工养老按 2025 新规", async () => {
  const app = await open("./App.tsx", { width: 1280, height: 1900 });
  expect(app.texts("id:resident-retire-year")).toEqual(["2045 年"]);
  expect(app.texts("id:employee-retire-date")).toEqual(["2048 年 1 月"]);
  expect(app.texts()).toContain("63 岁退休");
  expect(app.texts()).toContain("延迟 36 个月 · 最低缴费年限 20 年");

  await app.clear("id:birth-year-input");
  await app.type("id:birth-year-input", "1965");
  expect(app.texts("id:resident-retire-year")).toEqual(["2025 年"]);
  expect(app.texts("id:employee-retire-date")).toEqual(["2025 年 2 月"]);
  expect(app.texts()).toContain("60 岁 1 个月退休");
  expect(app.texts()).toContain("延迟 1 个月 · 最低缴费年限 15 年");

  await app.clear("id:birth-year-input");
  await app.type("id:birth-year-input", "1975");
  await app.press("id:employee-female50");
  expect(app.texts("id:employee-retire-date")).toEqual(["2025 年 2 月"]);
  expect(app.texts()).toContain("50 岁 1 个月退休");
});

test("高级假设：切到 2026 年现行记账利率", async () => {
  const app = await open("./App.tsx", { width: 1280, height: 1900 });
  await app.press("id:advanced-toggle");
  await app.press("text:现行 3.63%");
  expect(app.texts()).toContain("记账 3.63% · 基础 208 元");
  expect(app.texts()).toContain("3.63%");
  expect(app.texts("id:hero-irr")).toEqual(["11.8%"]);
});

test("地区选择器：全国 33 个地区，9 个已开放", async () => {
  const app = await open("./App.tsx", { width: 1280, height: 1900 });
  await app.press("id:province-trigger");
  expect(app.texts()).toContain("选择地区");
  expect(app.texts()).toContain("已覆盖 9 / 33 个地区 · 31 省 + 2 市");
  expect(app.texts("id:province-hebei").join("")).toContain("河北");
  expect(app.texts("id:province-shenzhen").join("")).toContain("深圳");
  await app.press("id:province-hebei");
  expect(app.texts()).not.toContain("选择地区");
});

test("北上广深与山河四省：逐一切换并重算", async () => {
  const app = await open("./App.tsx", { width: 1280, height: 1900 });
  const cases = [
    ["beijing", "北京市", "15.7%"],
    ["shanghai", "上海市", "19.3%"],
    ["guangzhou", "广州市", "12.2%"],
    ["shenzhen", "深圳市", "15.1%"],
    ["shandong", "山东省", "11.8%"],
    ["shanxi", "山西省", "11.2%"],
    ["henan", "河南省", "11.6%"],
    ["guangdong", "广东省", "11.4%"],
    ["hebei", "河北省", "11.7%"],
  ];
  for (const [id, name, irr] of cases) {
    await app.press("id:province-trigger");
    await app.press(`id:province-${id}`);
    expect(app.texts()).toContain(name);
    expect(app.texts("id:hero-irr")).toEqual([irr]);
  }
});

test("口径与来源默认收起，可展开", async () => {
  const app = await open("./App.tsx", { width: 1280, height: 1900 });
  expect(app.texts()).not.toContain("计算口径");
  await app.press("id:method-toggle");
  expect(app.texts()).toContain("计算口径");
  expect(app.texts()).toContain("数据来源");
  expect(app.texts()).toContain("全国性政策");
  expect(app.texts()).toContain("全国人大常委会关于实施渐进式延迟法定退休年龄的决定");
  expect(app.texts()).toContain("不使用预期寿命、生命表或生存概率；60–100 岁每年单独计算。");
});

test("手机宽度下正常渲染", async () => {
  const app = await open("./App.tsx", { width: 390, height: 1800 });
  expect(app.texts()).toContain("CN State Pension");
  expect(app.texts()).toContain("测算条件");
  expect(app.texts("id:hero-irr")).toEqual(["11.7%"]);
  expect(app.texts()).toContain("各档次：收益率与净多拿");
});
