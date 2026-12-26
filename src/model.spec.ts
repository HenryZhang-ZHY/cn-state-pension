import assert from "node:assert/strict";
import { test } from "node:test";
import {
  CN_PROVINCES,
  HEBEI,
  PROVINCES,
  accountBalanceAt60,
  calculate,
  calculateEmployeeRetirement,
  calculateRow,
  formatPct,
  futureValueOfContributions,
  makeScenario,
} from "./model.ts";

test("已接入地区：参数完整且默认情景可计算", () => {
  for (const policy of Object.values(PROVINCES)) {
    assert.ok(policy.tiers.length > 0, policy.id);
    assert.ok(policy.tiers.some((tier) => tier.amount === policy.defaultTier), policy.id);
    assert.ok(policy.sources.length > 0, policy.id);
    assert.ok(policy.basePension > 0, policy.id);
    const result = calculate(
      policy,
      makeScenario({
        tier: policy.defaultTier,
        accountRate: policy.accountRateBaseline,
        basePension: policy.basePension,
      }),
    );
    assert.ok(Number.isFinite(result.irr), policy.id);
    assert.ok(result.irr > 0, policy.id);
  }
  assert.equal(
    CN_PROVINCES.filter((province) => province.ready).length,
    Object.keys(PROVINCES).length,
  );
});

test("河北缴费档次与补贴", () => {
  assert.deepEqual(
    HEBEI.tiers.map((tier) => [tier.amount, tier.subsidy]),
    [
      [200, 30],
      [300, 45],
      [500, 60],
      [1000, 75],
      [3000, 90],
      [5000, 105],
      [8000, 120],
    ],
  );
});

test("个人账户余额：1000 元档缴 15 年、记账 3%", () => {
  const balance = accountBalanceAt60(1000, 75, 15, 0.03);
  assert.ok(Math.abs(balance - 20544) < 2, `balance=${balance}`);
  assert.ok(Math.abs(balance - 1000 * 15) > 5000);
});

test("自行投资终值", () => {
  assert.equal(futureValueOfContributions(1000, 15, 0), 15000);
  const fv = futureValueOfContributions(1000, 15, 0.03);
  assert.ok(Math.abs(fv - 19157) < 2, `fv=${fv}`);
});

test("基准情景：1985 年出生、1000 元档、缴 15 年、领到 100 岁", () => {
  const result = calculate(HEBEI, makeScenario());
  assert.equal(result.birthYear, 1985);
  assert.equal(result.retirementYear, 2045);
  assert.equal(result.targetAge, 100);
  assert.equal(result.payoutYears, 40);
  assert.equal(result.tier, 1000);
  assert.equal(result.years, 15);
  assert.equal(result.totalPaid, 15000);
  assert.equal(result.totalSubsidy, 1125);
  assert.ok(Math.abs(result.monthlyPensionAt60 - 355.8) < 1, `monthly=${result.monthlyPensionAt60}`);
  assert.ok(Math.abs(result.irr - 0.1166) < 0.001, `irr=${result.irr}`);
  assert.equal(formatPct(result.irr), "11.7%");
  assert.ok(Math.abs(result.totalReceived - 171682) < 10, `total=${result.totalReceived}`);
  assert.equal(result.deathBenefit, 0);
  assert.ok(result.breakEvenAge > 63 && result.breakEvenAge < 64);
  assert.ok(result.multipleOfContributions > 11);
});

test("领得越久，年化回报越高；60 岁身故也有个人账户继承", () => {
  const at60 = calculate(HEBEI, makeScenario({ targetAge: 60 }));
  const at80 = calculate(HEBEI, makeScenario({ targetAge: 80 }));
  const at100 = calculate(HEBEI, makeScenario({ targetAge: 100 }));
  assert.ok(at60.irr > 0.03 && at60.irr < 0.05, `at60=${at60.irr}`);
  assert.ok(Math.abs(at80.irr - 0.1093) < 0.001, `at80=${at80.irr}`);
  assert.ok(at60.irr < at80.irr && at80.irr < at100.irr);
  assert.ok(at60.deathBenefit > 0);
  assert.ok(at80.deathBenefit >= 0);
  assert.equal(at80.targetAge - 60, 20);
});

test("高档 8000 元：领到 60 / 80 / 100 岁的回报", () => {
  const at60 = calculate(HEBEI, makeScenario({ tier: 8000, targetAge: 60 }));
  const at80 = calculate(HEBEI, makeScenario({ tier: 8000, targetAge: 80 }));
  const at100 = calculate(HEBEI, makeScenario({ tier: 8000, targetAge: 100 }));
  assert.ok(Math.abs(at60.irr - 0.0315) < 0.001, `at60=${at60.irr}`);
  assert.ok(Math.abs(at80.irr - 0.0587) < 0.001, `at80=${at80.irr}`);
  assert.ok(Math.abs(at100.irr - 0.0728) < 0.001, `at100=${at100.irr}`);
  assert.ok(at60.irr < at80.irr && at80.irr < at100.irr);
});

test("公平对比：临界年龄、期末财富与 IRR 方向一致", () => {
  const base = makeScenario({ tier: 1000, compareRate: 0.07 });
  const at63 = calculate(HEBEI, { ...base, targetAge: 63 });
  const at64 = calculate(HEBEI, { ...base, targetAge: 64 });
  assert.ok(at63.wealthDifference < 0);
  assert.ok(at64.wealthDifference >= 0);
  assert.ok(at64.irr > 0.07 && at63.irr < 0.07);

  const at100 = calculate(HEBEI, { ...base, targetAge: 100 });
  assert.ok(Math.abs(at100.totalReceived - 171682) < 10);
  assert.ok(Math.abs(at100.residentTerminalWealth - 914927) < 50);
  assert.ok(Math.abs(at100.selfInvestAtTarget - 402634) < 50);
  assert.ok(at100.wealthDifference > 500000);
});

test("净多拿与边际净得：高档绝对额更高，低档边际更高", () => {
  const at85 = calculate(HEBEI, makeScenario({ tier: 8000, targetAge: 85 }));
  assert.ok(Math.abs(at85.totalReceived - 397673) < 10);
  assert.ok(Math.abs(at85.totalReceived - at85.totalPaid - 277673) < 10);

  const at85Low = calculate(HEBEI, makeScenario({ tier: 5000, targetAge: 85 }));
  const lowNet = at85Low.totalReceived - at85Low.totalPaid;
  const highNet = at85.totalReceived - at85.totalPaid;
  assert.ok(Math.abs(highNet - lowNet - 79355) < 10);
  assert.ok(Math.abs((highNet - lowNet) / ((8000 - 5000) * 15) - 1.76) < 0.02);

  const at100 = calculate(HEBEI, makeScenario({ tier: 200, targetAge: 100 }));
  const at100Next = calculate(HEBEI, makeScenario({ tier: 300, targetAge: 100 }));
  const marginal =
    (at100Next.totalReceived - at100Next.totalPaid - (at100.totalReceived - at100.totalPaid)) /
    ((300 - 200) * 15);
  assert.ok(Math.abs(marginal - 4.06) < 0.02);
  assert.ok(marginal > 1.76);
});

test("低档回报率高于高档：基础养老金是定额补贴", () => {
  const irr = HEBEI.tiers.map(
    (tier) => calculate(HEBEI, makeScenario({ tier: tier.amount })).irr,
  );
  for (let i = 1; i < irr.length; i++) assert.ok(irr[i]! < irr[i - 1]!);
  assert.ok(irr[0]! > 0.19);
  assert.ok(irr[irr.length - 1]! > 0.07 && irr[irr.length - 1]! < 0.08);
});

test("缴得久，累计到手更高，但年化回报率更低", () => {
  const short = calculate(HEBEI, makeScenario({ years: 15 }));
  const long = calculate(HEBEI, makeScenario({ years: 30 }));
  assert.ok(long.totalPaid > short.totalPaid);
  assert.ok(long.totalReceived > short.totalReceived);
  assert.ok(long.irr < short.irr);
  assert.equal(long.longPayBonus, 15);
  assert.ok(Math.abs(long.irr - 0.071) < 0.002, `long=${long.irr}`);
});

test("记账利率和基础养老金越高，回报越高", () => {
  const base = calculate(HEBEI, makeScenario());
  const rate = calculate(HEBEI, makeScenario({ accountRate: 0.0363 }));
  const pension = calculate(HEBEI, makeScenario({ basePension: 228 }));
  assert.ok(rate.irr > base.irr);
  assert.ok(pension.irr > base.irr);
  assert.ok(Math.abs(rate.irr - 0.118) < 0.002, `rate=${rate.irr}`);
});

test("矩阵行覆盖 7 个档次", () => {
  const row = calculateRow(HEBEI, makeScenario(), 80);
  assert.equal(row.length, 7);
  assert.equal(row[3]!.tier, 1000);
  assert.ok(Math.abs(row[3]!.irr - 0.1093) < 0.001);
  assert.ok(row[0]!.irr > row[6]!.irr);
});

test("边界情况不产生 NaN", () => {
  const low = calculate(
    HEBEI,
    makeScenario({ birthYear: 1960, tier: 200, years: 15, targetAge: 60 }),
  );
  const high = calculate(
    HEBEI,
    makeScenario({ birthYear: 2010, tier: 8000, years: 40, targetAge: 100 }),
  );
  for (const result of [low, high]) {
    assert.ok(Number.isFinite(result.irr));
    assert.ok(result.irr > 0);
    assert.ok(Number.isFinite(result.totalReceived));
  }
});

test("职工法定退休：2025 渐进式延迟对照", () => {
  const male1965Jan = calculateEmployeeRetirement("male", 1965, 1);
  assert.deepEqual(
    [male1965Jan.retirementYear, male1965Jan.retirementMonth, male1965Jan.ageYears, male1965Jan.ageMonths, male1965Jan.delayMonths],
    [2025, 2, 60, 1, 1],
  );

  const male1965Dec = calculateEmployeeRetirement("male", 1965, 12);
  assert.deepEqual(
    [male1965Dec.retirementYear, male1965Dec.retirementMonth, male1965Dec.ageYears, male1965Dec.ageMonths, male1965Dec.delayMonths],
    [2026, 3, 60, 3, 3],
  );

  const male1976Dec = calculateEmployeeRetirement("male", 1976, 12);
  assert.deepEqual(
    [male1976Dec.retirementYear, male1976Dec.retirementMonth, male1976Dec.ageYears, male1976Dec.delayMonths, male1976Dec.minimumContributionYears],
    [2039, 12, 63, 36, 20],
  );

  const male1977Jan = calculateEmployeeRetirement("male", 1977, 1);
  assert.deepEqual([male1977Jan.retirementYear, male1977Jan.retirementMonth, male1977Jan.ageYears], [2040, 1, 63]);
});

test("职工法定退休：女职工原 55 / 50 岁与最低缴费年限", () => {
  const female55 = calculateEmployeeRetirement("female55", 1970, 1);
  assert.deepEqual(
    [female55.retirementYear, female55.retirementMonth, female55.ageYears, female55.ageMonths, female55.delayMonths],
    [2025, 2, 55, 1, 1],
  );
  const female55Cap = calculateEmployeeRetirement("female55", 1981, 12);
  assert.deepEqual([female55Cap.retirementYear, female55Cap.ageYears, female55Cap.delayMonths], [2039, 58, 36]);

  const female50 = calculateEmployeeRetirement("female50", 1975, 1);
  assert.deepEqual(
    [female50.retirementYear, female50.retirementMonth, female50.ageYears, female50.ageMonths, female50.delayMonths],
    [2025, 2, 50, 1, 1],
  );
  const female50Cap = calculateEmployeeRetirement("female50", 1984, 12);
  assert.deepEqual([female50Cap.retirementYear, female50Cap.ageYears, female50Cap.delayMonths], [2039, 55, 60]);

  // 最低缴费年限：2029 年退休仍为 15 年，2030 年起每年 +6 个月，2039 年 20 年。
  const retire2029 = calculateEmployeeRetirement("male", 1968, 12);
  assert.equal(retire2029.retirementYear, 2029);
  assert.equal(retire2029.minimumContributionYears, 15);
  const retire2030 = calculateEmployeeRetirement("male", 1969, 1);
  assert.equal(retire2030.retirementYear, 2030);
  assert.equal(retire2030.minimumContributionYears, 15.5);
  const retire2031 = calculateEmployeeRetirement("male", 1970, 1);
  assert.equal(retire2031.retirementYear, 2031);
  assert.equal(retire2031.minimumContributionYears, 16);
});
