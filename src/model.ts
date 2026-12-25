/**
 * 城乡居民基本养老保险 · 回报测算模型
 *
 * 口径：
 *  - 年缴费 c，政府补贴 s 一并记入个人账户；
 *  - 个人账户按年复利，当年缴费按 11 个月计息（到账次月起息）；
 *  - 60 岁起按月领取：基础养老金 + 年限养老金 + 高龄养老金 + 个人账户余额 / 139；
 *  - 领取期间个人账户余额继续按年复利，每月扣减个人账户养老金；
 *  - 身故时个人账户剩余余额可继承；基础养老金领终身；
 *  - 不再使用预期寿命、生存概率或长寿假设：直接计算「领到 60–100 岁」每一年的
 *    确定性现金流 IRR。
 *  - 所有金额按今天购买力计，不假设未来通胀、基础养老金上调或缴费档次上调。
 */

export interface Tier {
  amount: number;
  subsidy: number;
}

export interface ProvincePolicy {
  id: string;
  name: string;
  short: string;
  /** 当前全省基础养老金最低标准（元/月） */
  basePension: number;
  /** 当前个人账户记账利率（小数） */
  accountRateCurrent: number;
  /** 测算用的长期记账利率（小数） */
  accountRateBaseline: number;
  tiers: Tier[];
  /** 领取系数，全国统一为 139 */
  payoutFactor: number;
  /** 缴费满 15 年后，每多缴 1 年，月基础养老金加发（元） */
  longPayBonus: number;
  /** 高龄加发：达到对应年龄后每月加发（元） */
  elderlyBonus: Array<{ age: number; amount: number }>;
  /** 数据基准日 */
  asOf: string;
}

export const HEBEI: ProvincePolicy = {
  id: "hebei",
  name: "河北省",
  short: "冀",
  basePension: 208,
  accountRateCurrent: 0.0363,
  accountRateBaseline: 0.03,
  tiers: [
    { amount: 200, subsidy: 30 },
    { amount: 300, subsidy: 45 },
    { amount: 500, subsidy: 60 },
    { amount: 1000, subsidy: 75 },
    { amount: 3000, subsidy: 90 },
    { amount: 5000, subsidy: 105 },
    { amount: 8000, subsidy: 120 },
  ],
  payoutFactor: 139,
  longPayBonus: 1,
  elderlyBonus: [
    { age: 65, amount: 1 },
    { age: 75, amount: 2 },
    { age: 85, amount: 3 },
  ],
  asOf: "2026-12-25",
};

export interface ProvinceMeta {
  id: string;
  name: string;
  /** 省区选择器里的短名，如“内蒙古”“广西” */
  label: string;
  short: string;
  region: string;
  /** 是否已有该省政策参数，可进入测算 */
  ready: boolean;
}

export const PROVINCE_REGIONS = ["华北", "东北", "华东", "华中", "华南", "西南", "西北"] as const;

/** 全国 31 个省级地区；当前仅河北有完整政策参数，其余按同一结构接入。 */
export const CN_PROVINCES: ProvinceMeta[] = [
  { id: "beijing", name: "北京市", label: "北京", short: "京", region: "华北", ready: false },
  { id: "tianjin", name: "天津市", label: "天津", short: "津", region: "华北", ready: false },
  { id: "hebei", name: "河北省", label: "河北", short: "冀", region: "华北", ready: true },
  { id: "shanxi", name: "山西省", label: "山西", short: "晋", region: "华北", ready: false },
  { id: "neimenggu", name: "内蒙古自治区", label: "内蒙古", short: "蒙", region: "华北", ready: false },
  { id: "liaoning", name: "辽宁省", label: "辽宁", short: "辽", region: "东北", ready: false },
  { id: "jilin", name: "吉林省", label: "吉林", short: "吉", region: "东北", ready: false },
  { id: "heilongjiang", name: "黑龙江省", label: "黑龙江", short: "黑", region: "东北", ready: false },
  { id: "shanghai", name: "上海市", label: "上海", short: "沪", region: "华东", ready: false },
  { id: "jiangsu", name: "江苏省", label: "江苏", short: "苏", region: "华东", ready: false },
  { id: "zhejiang", name: "浙江省", label: "浙江", short: "浙", region: "华东", ready: false },
  { id: "anhui", name: "安徽省", label: "安徽", short: "皖", region: "华东", ready: false },
  { id: "fujian", name: "福建省", label: "福建", short: "闽", region: "华东", ready: false },
  { id: "jiangxi", name: "江西省", label: "江西", short: "赣", region: "华东", ready: false },
  { id: "shandong", name: "山东省", label: "山东", short: "鲁", region: "华东", ready: false },
  { id: "henan", name: "河南省", label: "河南", short: "豫", region: "华中", ready: false },
  { id: "hubei", name: "湖北省", label: "湖北", short: "鄂", region: "华中", ready: false },
  { id: "hunan", name: "湖南省", label: "湖南", short: "湘", region: "华中", ready: false },
  { id: "guangdong", name: "广东省", label: "广东", short: "粤", region: "华南", ready: false },
  { id: "guangxi", name: "广西壮族自治区", label: "广西", short: "桂", region: "华南", ready: false },
  { id: "hainan", name: "海南省", label: "海南", short: "琼", region: "华南", ready: false },
  { id: "chongqing", name: "重庆市", label: "重庆", short: "渝", region: "西南", ready: false },
  { id: "sichuan", name: "四川省", label: "四川", short: "川", region: "西南", ready: false },
  { id: "guizhou", name: "贵州省", label: "贵州", short: "黔", region: "西南", ready: false },
  { id: "yunnan", name: "云南省", label: "云南", short: "滇", region: "西南", ready: false },
  { id: "xizang", name: "西藏自治区", label: "西藏", short: "藏", region: "西南", ready: false },
  { id: "shaanxi", name: "陕西省", label: "陕西", short: "陕", region: "西北", ready: false },
  { id: "gansu", name: "甘肃省", label: "甘肃", short: "甘", region: "西北", ready: false },
  { id: "qinghai", name: "青海省", label: "青海", short: "青", region: "西北", ready: false },
  { id: "ningxia", name: "宁夏回族自治区", label: "宁夏", short: "宁", region: "西北", ready: false },
  { id: "xinjiang", name: "新疆维吾尔自治区", label: "新疆", short: "新", region: "西北", ready: false },
];

/** 已接入的省级政策参数；扩展时在这里追加省份对象。 */
export const PROVINCES: Record<string, ProvincePolicy> = {
  hebei: HEBEI,
};

export function provinceById(id: string): ProvincePolicy {
  return PROVINCES[id] ?? HEBEI;
}

export const CURRENT_YEAR = 2026;
export const BIRTH_YEAR_MIN = 1960;
export const BIRTH_YEAR_MAX = 2010;
export const TARGET_AGE_MIN = 60;
export const TARGET_AGE_MAX = 100;
export const TARGET_AGES: number[] = Array.from(
  { length: TARGET_AGE_MAX - TARGET_AGE_MIN + 1 },
  (_, i) => TARGET_AGE_MIN + i,
);

export const YEARS_MIN = 15;
export const YEARS_MAX = 40;
export const ACCOUNT_RATE_MIN = 0.015;
export const ACCOUNT_RATE_MAX = 0.045;
export const BASE_PENSION_MIN = 188;
export const BASE_PENSION_MAX = 320;
export const COMPARE_RATE_MIN = 0;
export const COMPARE_RATE_MAX = 0.1;

export interface Scenario {
  birthYear: number;
  tier: number;
  years: number;
  accountRate: number;
  basePension: number;
  compareRate: number;
  /** 计算领到多少岁；60–100 */
  targetAge: number;
}

export interface ScenarioResult {
  birthYear: number;
  tier: number;
  years: number;
  retirementYear: number;
  targetAge: number;
  payoutYears: number;
  irr: number;
  totalPaid: number;
  totalSubsidy: number;
  balanceAt60: number;
  monthlyAccountPension: number;
  longPayBonus: number;
  monthlyPensionAt60: number;
  annualPensionAt60: number;
  breakEvenAge: number;
  pensionReceived: number;
  deathBenefit: number;
  totalReceived: number;
  multipleOfContributions: number;
  /** 60 岁时个人账户余额是「自行投资、不计补贴」的多少倍 */
  accountVsSelfInvest: number;
  /** 到所选领取年龄时，居民养老累计到手是「自行投资到同日」的多少倍 */
  totalVsSelfInvest: number;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function roundTo(value: number, digits: number): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

export function tierFor(province: ProvincePolicy, amount: number): Tier {
  return province.tiers.find((tier) => tier.amount === amount) ?? province.tiers[0]!;
}

/**
 * 个人账户在 60 岁时的余额。
 * 第 1 笔缴费在年初记入，当年按 11 个月计息；以后每年年初再缴，旧余额按整年计息。
 */
export function accountBalanceAt60(
  annualContribution: number,
  annualSubsidy: number,
  years: number,
  rate: number,
): number {
  let balance = 0;
  for (let year = 0; year < years; year++) {
    balance = balance * (1 + rate) + (annualContribution + annualSubsidy) * (1 + rate * (11 / 12));
  }
  return balance;
}

/** 年初投入、每年投入 amount、共 years 年，按 rate 复利到第 years 年末。 */
export function futureValueOfContributions(amount: number, years: number, rate: number): number {
  if (years <= 0) return 0;
  if (Math.abs(rate) < 1e-12) return amount * years;
  return amount * (1 + rate) * ((1 + rate) ** years - 1) / rate;
}

function npv(cashflows: number[], rate: number): number {
  let value = 0;
  for (let t = 0; t < cashflows.length; t++) {
    value += cashflows[t]! / (1 + rate) ** t;
  }
  return value;
}

/** 二分法求 IRR。现金流为负的期初投入 + 非负的后期领取。 */
export function internalRateOfReturn(cashflows: number[]): number {
  let low = -0.95;
  let high = 1;
  while (npv(cashflows, high) > 0 && high < 64) high *= 2;
  if (npv(cashflows, low) < 0) return low;
  for (let i = 0; i < 100; i++) {
    const mid = (low + high) / 2;
    if (npv(cashflows, mid) > 0) low = mid;
    else high = mid;
  }
  return (low + high) / 2;
}

function elderlyBonusAt(province: ProvincePolicy, age: number): number {
  let bonus = 0;
  for (const step of province.elderlyBonus) {
    if (age >= step.age) bonus = step.amount;
  }
  return bonus;
}

export function makeScenario(overrides: Partial<Scenario> = {}): Scenario {
  return {
    birthYear: 1985,
    tier: 1000,
    years: 15,
    accountRate: HEBEI.accountRateBaseline,
    basePension: HEBEI.basePension,
    compareRate: 0.03,
    targetAge: TARGET_AGE_MAX,
    ...overrides,
  };
}

/** 核心测算：确定性现金流 IRR、账户余额与累计领取额。 */
export function calculate(province: ProvincePolicy, input: Scenario): ScenarioResult {
  const birthYear = Math.round(clamp(input.birthYear, BIRTH_YEAR_MIN, BIRTH_YEAR_MAX));
  const tier = tierFor(province, input.tier);
  const years = Math.round(clamp(input.years, YEARS_MIN, YEARS_MAX));
  const rate = Math.max(0, input.accountRate);
  const basePension = Math.max(0, input.basePension);
  const targetAge = Math.round(clamp(input.targetAge, TARGET_AGE_MIN, TARGET_AGE_MAX));
  const payoutYears = targetAge - 60;

  const balanceAt60 = accountBalanceAt60(tier.amount, tier.subsidy, years, rate);
  const monthlyAccountPension = balanceAt60 / province.payoutFactor;
  const longPayBonus = Math.max(0, years - 15) * province.longPayBonus;
  const monthlyPensionAt60 = basePension + longPayBonus + monthlyAccountPension;

  const cashflows: number[] = [];
  for (let year = 0; year < years; year++) cashflows.push(-tier.amount);

  // 领取期：个人账户余额继续计息，同时每月扣减个人账户养老金；余额扣完后不再扣。
  let remainingAccount = balanceAt60;
  let pensionReceived = 0;
  for (let k = 0; k < payoutYears; k++) {
    const age = 60 + k;
    const monthly =
      basePension + longPayBonus + elderlyBonusAt(province, age) + monthlyAccountPension;
    const yearly = monthly * 12;
    cashflows.push(yearly);
    pensionReceived += yearly;
    remainingAccount = Math.max(0, remainingAccount * (1 + rate) - monthlyAccountPension * 12);
  }

  // 身故时个人账户剩余余额由继承人取得。
  const deathBenefit = remainingAccount;
  cashflows.push(deathBenefit);

  const irr = internalRateOfReturn(cashflows);
  const totalPaid = tier.amount * years;
  const totalReceived = pensionReceived + deathBenefit;
  const selfInvestAt60 = futureValueOfContributions(tier.amount, years, input.compareRate);
  const selfInvestAtTarget = selfInvestAt60 * (1 + input.compareRate) ** payoutYears;

  return {
    birthYear,
    tier: tier.amount,
    years,
    retirementYear: birthYear + 60,
    targetAge,
    payoutYears,
    irr,
    totalPaid,
    totalSubsidy: tier.subsidy * years,
    balanceAt60,
    monthlyAccountPension,
    longPayBonus,
    monthlyPensionAt60,
    annualPensionAt60: monthlyPensionAt60 * 12,
    breakEvenAge: monthlyPensionAt60 > 0 ? 60 + totalPaid / (monthlyPensionAt60 * 12) : Infinity,
    pensionReceived,
    deathBenefit,
    totalReceived,
    multipleOfContributions: totalPaid > 0 ? totalReceived / totalPaid : Infinity,
    accountVsSelfInvest: selfInvestAt60 > 0 ? balanceAt60 / selfInvestAt60 : Infinity,
    totalVsSelfInvest: selfInvestAtTarget > 0 ? totalReceived / selfInvestAtTarget : Infinity,
  };
}

export function calculateRow(
  province: ProvincePolicy,
  base: Scenario,
  targetAge: number,
): Array<{ tier: number; irr: number }> {
  return province.tiers.map((tier) => {
    const result = calculate(province, { ...base, targetAge, tier: tier.amount });
    return { tier: tier.amount, irr: result.irr };
  });
}

export function formatInt(value: number): string {
  return Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

export function formatPct(value: number, digits = 1): string {
  return `${(value * 100).toFixed(digits)}%`;
}

export function formatYears(value: number, digits = 0): string {
  return `${value.toFixed(digits)} 年`;
}

export function formatAge(value: number, digits = 0): string {
  return `${value.toFixed(digits)} 岁`;
}

/** 热力格颜色：回报率越高，绿色越深。 */
export function heatColor(irr: number): { backgroundColor: string; color: string } {
  if (irr >= 0.15) return { backgroundColor: "#0f5c4c", color: "#ffffff" };
  if (irr >= 0.12) return { backgroundColor: "#187a63", color: "#ffffff" };
  if (irr >= 0.09) return { backgroundColor: "#73c9ae", color: "#083b31" };
  if (irr >= 0.075) return { backgroundColor: "#b7e4d3", color: "#083b31" };
  if (irr >= 0.065) return { backgroundColor: "#f4e2b8", color: "#513714" };
  return { backgroundColor: "#f3c7a4", color: "#5b2d12" };
}
