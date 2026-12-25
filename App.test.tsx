import { expect, open, test } from "nsh/test";

test("默认情景：领到 100 岁的确定性回报", async () => {
  const app = await open("./App.tsx", { width: 1280, height: 1900 });
  expect(app.texts()).toContain("CN State Pension");
  expect(app.texts("id:hero-irr")).toEqual(["11.7%"]);
  expect(app.texts("id:hero-payout")).toEqual(["40 年"]);
  expect(app.texts("id:hero-monthly")).toEqual(["356 元"]);
  expect(app.texts("id:hero-total")).toEqual(["171,682 元"]);
  expect(app.texts()).toContain("领取年龄 × 缴费档次");
});

test("切换缴费档次后，结果和对比条同步更新", async () => {
  const app = await open("./App.tsx", { width: 1280, height: 1900 });
  await app.press("id:tier-8000");
  expect(app.texts("id:hero-irr")).toEqual(["7.3%"]);
  expect(app.texts("id:hero-monthly")).toEqual(["1,324 元"]);
  expect(app.texts("id:hero-total")).toEqual(["636,601 元"]);
  expect(app.texts("id:bar-8000").join("")).toContain("7.3%");
});

test("切换领取年龄：80 岁与 60 岁", async () => {
  const app = await open("./App.tsx", { width: 1280, height: 1900 });
  await app.press("id:age-80");
  expect(app.texts("id:hero-irr")).toEqual(["10.9%"]);
  expect(app.texts("id:hero-payout")).toEqual(["20 年"]);
  expect(app.texts("id:hero-total")).toEqual(["85,631 元"]);
  expect(app.texts()).toContain("领到 80 岁 · 2045 年开始领取");

  await app.press("id:age-60");
  expect(app.texts("id:hero-irr")).toEqual(["3.8%"]);
  expect(app.texts("id:hero-payout")).toEqual(["0 年"]);
  expect(app.texts("id:hero-total")).toEqual(["20,544 元"]);
  expect(app.texts()).toContain("领到 60 岁累计到手");
  expect(app.texts()).toContain("60 → 60 岁");
});

test("点击矩阵格子切换领取年龄与档次", async () => {
  const app = await open("./App.tsx", { width: 1280, height: 3200 });
  await app.press("id:matrix-cell-60-3000");
  expect(app.texts("id:hero-irr")).toEqual(["3.3%"]);
  expect(app.texts("id:hero-payout")).toEqual(["0 年"]);
  expect(app.texts("id:hero-total")).toEqual(["59,051 元"]);
  expect(app.texts()).toContain("1985 年出生 · 3,000 元档 · 缴 15 年");
  expect(app.texts()).toContain("领到 60 岁 · 2045 年开始领取");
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

test("高级假设：切到 2026 年现行记账利率", async () => {
  const app = await open("./App.tsx", { width: 1280, height: 1900 });
  await app.press("id:advanced-toggle");
  await app.press("text:现行 3.63%");
  expect(app.texts()).toContain("记账 3.63% · 基础 208 元");
  expect(app.texts()).toContain("3.63%");
  expect(app.texts("id:hero-irr")).toEqual(["11.8%"]);
});

test("地区选择器覆盖全国 31 个省级地区，当前开放河北", async () => {
  const app = await open("./App.tsx", { width: 1280, height: 1900 });
  await app.press("id:province-trigger");
  expect(app.texts()).toContain("选择地区");
  expect(app.texts()).toContain("已覆盖 1 / 31 个省级地区");
  expect(app.texts("id:province-hebei").join("")).toContain("河北");
  expect(app.texts("id:province-hebei").join("")).toContain("已覆盖");
  expect(app.texts("id:province-shandong").join("")).toContain("山东");
  await app.press("id:province-hebei");
  expect(app.texts()).not.toContain("选择地区");
});

test("口径与来源默认收起，可展开", async () => {
  const app = await open("./App.tsx", { width: 1280, height: 1900 });
  expect(app.texts()).not.toContain("计算口径");
  await app.press("id:method-toggle");
  expect(app.texts()).toContain("计算口径");
  expect(app.texts()).toContain("数据来源");
  expect(app.texts()).toContain("不使用预期寿命、生命表或生存概率；60–100 岁每年单独计算。");
});

test("手机宽度下正常渲染", async () => {
  const app = await open("./App.tsx", { width: 390, height: 1800 });
  expect(app.texts()).toContain("CN State Pension");
  expect(app.texts()).toContain("测算条件");
  expect(app.texts("id:hero-irr")).toEqual(["11.7%"]);
  expect(app.texts()).toContain("领取到");
});
