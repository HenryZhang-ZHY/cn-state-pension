import {
  batch,
  computed,
  mount,
  Scroll,
  signal,
  Text,
  View,
  windowSize,
  type JSX,
  type ViewStyle,
} from "nsh";
import { Input, Link, Slider } from "nsh/base";
import {
  ACCOUNT_RATE_MAX,
  ACCOUNT_RATE_MIN,
  BIRTH_YEAR_MAX,
  BIRTH_YEAR_MIN,
  CN_PROVINCES,
  COMPARE_RATE_MAX,
  COMPARE_RATE_MIN,
  CURRENT_YEAR,
  formatInt,
  formatPct,
  formatYears,
  heatColor,
  makeScenario,
  PROVINCE_REGIONS,
  PROVINCES,
  provinceById,
  TARGET_AGE_MAX,
  TARGET_AGE_MIN,
  TARGET_AGES,
  YEARS_MAX,
  YEARS_MIN,
  calculate,
  calculateRow,
  type Scenario,
} from "./src/model";

const C = {
  bg: "#f6f4ef",
  surface: "#ffffff",
  surfaceQuiet: "#fbfaf7",
  ink: "#1b2420",
  inkSoft: "#49534d",
  muted: "#7a817b",
  faint: "#a2a8a1",
  border: "#e5e1d8",
  borderStrong: "#d2cdc1",
  accent: "#1e5b48",
  accentSoft: "#edf4f0",
  accentLine: "#c9ddd4",
  warn: "#b4532a",
  track: "#e9e5dc",
  bar: "#7ba695",
  white: "#ffffff",
} as const;

const TABULAR: "tabular-nums"[] = ["tabular-nums"];
const PAGE_MAX = 1160;
const TABLE_WIDTH = 1080;
const TABLE_FIRST_COL = 152;
const TABLE_TIER_COL = 132;
const TABLE_BODY_HEIGHT = 520;
const AGE_PRESETS = [60, 70, 80, 90, 100];

const S = {
  page: { flexGrow: 1, backgroundColor: C.bg, width: "100%" },
  content: { width: "100%", maxWidth: PAGE_MAX, alignSelf: "center", gap: 30 },
  panel: {
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 16,
  },
  label: { fontSize: 11, fontWeight: "600", color: C.muted, letterSpacing: 0.4 },
  sectionTitle: { fontSize: 23, fontWeight: "700", color: C.ink, letterSpacing: -0.3 },
  body: { fontSize: 13, lineHeight: 21, color: C.inkSoft },
  small: { fontSize: 12, lineHeight: 18, color: C.muted },
  tiny: { fontSize: 11, lineHeight: 16, color: C.faint },
  rule: { height: 1, backgroundColor: C.border, width: "100%" },
  chip: {
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 7,
    alignItems: "center",
    justifyContent: "center",
  },
} as const;

const COMPARE_PRESETS = [
  { rate: 0.015, label: "定存 1.5%" },
  { rate: 0.02, label: "国债 2.0%" },
  { rate: 0.03, label: "理财 3.0%" },
  { rate: 0.07, label: "股票 7.0%" },
];

const METHOD_BULLETS = [
  "个人账户 = 个人缴费 + 政府缴费补贴，按年复利；当年缴费按 11 个月计息。",
  "60 岁月领 = 基础养老金 + 年限养老金 + 高龄加发 + 个人账户余额 ÷ 139。",
  "领取期间账户余额继续计息并逐月扣减；身故时剩余余额可继承。",
  "不使用预期寿命、生命表或生存概率；60–100 岁每年单独计算。",
  "未计未来待遇上调、通胀和集体补助，所有金额按今天购买力计算。",
];

const SOURCES = [
  {
    title: "河北省城乡居民基本养老保险政策解读丨个人缴的多，政府补的多",
    meta: "河北新闻网 · 2026-11-26 · 缴费档次与补贴",
    href: "https://sjz.hebnews.cn/2026-11/26/content_9585632.htm",
  },
  {
    title: "河北省城乡居民基本养老保险政策解读丨城乡居民养老金怎么算？",
    meta: "河北新闻网 · 2026-11-26 · 基础养老金、计发系数、年限与高龄加发",
    href: "https://sjz.hebnews.cn/2026-11/26/content_9585660.htm",
  },
  {
    title: "秦皇岛市推进城乡居民养老保险集体补助试点",
    meta: "河北新闻网 · 2026-12-23 · 2026 年 7 月起基础养老金提高至 208 元",
    href: "https://qhd.hebnews.cn/2026-12/23/content_9595549.htm",
  },
  {
    title: "滦南县：算好养老增值账 提档缴费稳稳托起“夕阳红”",
    meta: "环渤海新闻网 · 2026-12-25 · 2026 年记账利率 3.63%",
    href: "https://tangshan.huanbohainews.com.cn/2026-12/25/content_50571679.html",
  },
  {
    title: "石家庄市政府留言回复：河北省近十年城乡居民养老保险个人账户记账利率",
    meta: "石家庄市人民政府 · 2025-09-19 · 2016–2025 年历史利率",
    href: "https://www.sjz.gov.cn/zmhd/zfxxdetail.jsp?id=569274",
  },
];

const PROVINCE_GROUPS = PROVINCE_REGIONS.map((region) => ({
  region,
  items: CN_PROVINCES.filter((province) => province.region === region),
}));

function Panel(props: { children?: JSX.Element; style?: ViewStyle; testID?: string }) {
  return (
    <View testID={props.testID} style={[S.panel, props.style]}>
      {props.children}
    </View>
  );
}

function Chip(props: {
  label: string;
  sub?: string;
  active: () => boolean;
  onPress: () => void;
  testID?: string;
  style?: ViewStyle;
}) {
  const active = () => props.active();
  return (
    <View
      testID={props.testID}
      role="button"
      onPress={props.onPress}
      activeStyle={{ opacity: 0.72 }}
      style={[S.chip, active() && { backgroundColor: C.ink, borderColor: C.ink }, props.style]}
    >
      <Text
        style={{
          fontSize: 13,
          fontWeight: "700",
          color: active() ? C.white : C.ink,
          fontVariant: TABULAR,
        }}
      >
        {props.label}
      </Text>
      <If when={props.sub !== undefined}>
        <Text style={{ fontSize: 10, color: active() ? "#c7d0ca" : C.faint, marginTop: 2 }}>
          {props.sub}
        </Text>
      </If>
    </View>
  );
}

function TextButton(props: {
  label: string;
  active: () => boolean;
  onPress: () => void;
  testID?: string;
  style?: ViewStyle;
}) {
  const active = () => props.active();
  return (
    <View
      testID={props.testID}
      role="button"
      onPress={props.onPress}
      activeStyle={{ opacity: 0.55 }}
      style={[
        {
          paddingVertical: 7,
          paddingHorizontal: 2,
          borderBottomWidth: 2,
          borderBottomColor: active() ? C.ink : "transparent",
          alignItems: "center",
        },
        props.style,
      ]}
    >
      <Text
        style={{
          fontSize: 12,
          fontWeight: active() ? "700" : "500",
          color: active() ? C.ink : C.muted,
          fontVariant: TABULAR,
        }}
      >
        {props.label}
      </Text>
    </View>
  );
}

function Metric(props: {
  label: string;
  value: () => string;
  note?: () => string;
  testID?: string;
  compact: () => boolean;
}) {
  return (
    <View
      style={{
        flexGrow: 1,
        flexBasis: 128,
        minWidth: props.compact() ? 118 : 110,
        gap: 4,
      }}
    >
      <Text style={{ fontSize: 11, color: C.muted }}>{props.label}</Text>
      <Text
        testID={props.testID}
        style={{
          fontSize: 23,
          lineHeight: 30,
          fontWeight: "700",
          color: C.ink,
          fontVariant: TABULAR,
          letterSpacing: -0.4,
        }}
      >
        {props.value()}
      </Text>
      <If when={props.note !== undefined}>
        <Text style={{ fontSize: 11, lineHeight: 16, color: C.faint }}>{props.note?.()}</Text>
      </If>
    </View>
  );
}

function SectionHeader(props: { title: string; right?: () => string }) {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "baseline",
        justifyContent: "space-between",
        gap: 12,
        flexWrap: "wrap",
      }}
    >
      <Text style={S.sectionTitle}>{props.title}</Text>
      <If when={props.right !== undefined}>
        <Text style={S.small}>{props.right?.()}</Text>
      </If>
    </View>
  );
}

function SourceLink(props: { title: string; meta: string; href: string }) {
  return (
    <Link href={props.href} title={props.title} style={{ paddingVertical: 7 }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 12.5, lineHeight: 18, fontWeight: "600", color: C.ink }}>
          {props.title}
        </Text>
        <Text style={{ fontSize: 11, lineHeight: 16, color: C.faint }}>{props.meta}</Text>
      </View>
    </Link>
  );
}

function App() {
  const compact = computed(() => windowSize().width < 900);

  // ── 地区与政策 ──────────────────────────────────────────────────
  const provinceId = signal("hebei");
  const province = computed(() => provinceById(provinceId()));
  const provinceOpen = signal(false);

  // ── 测算条件 ────────────────────────────────────────────────────
  const birthYear = signal(1985);
  const birthYearText = signal("1985");
  const tierAmount = signal(1000);
  const years = signal(15);
  const targetAge = signal(TARGET_AGE_MAX);
  const accountRate = signal(provinceById("hebei").accountRateBaseline);
  const basePension = signal(provinceById("hebei").basePension);
  const compareRate = signal(0.03);
  const advancedOpen = signal(false);
  const methodOpen = signal(false);

  const birthYearInvalid = computed(() => {
    const text = birthYearText();
    if (text.length !== 4) return false;
    const year = Number(text);
    return year < BIRTH_YEAR_MIN || year > BIRTH_YEAR_MAX;
  });

  // ── 派生结果 ────────────────────────────────────────────────────
  const scenario = computed<Scenario>(() =>
    makeScenario({
      birthYear: birthYear(),
      tier: tierAmount(),
      years: years(),
      accountRate: accountRate(),
      basePension: basePension(),
      compareRate: compareRate(),
      targetAge: targetAge(),
    }),
  );
  const result = computed(() => calculate(province(), scenario()));

  const tierOptions = computed(() =>
    province().tiers.map((tier) => ({ ...tier, active: tierAmount() === tier.amount })),
  );
  const ageOptions = computed(() =>
    AGE_PRESETS.map((age) => ({ age, active: targetAge() === age })),
  );
  const tierBars = computed(() =>
    province().tiers.map((tier) => {
      const r = calculate(province(), { ...scenario(), tier: tier.amount });
      return { ...tier, irr: r.irr, active: tier.amount === tierAmount() };
    }),
  );
  const maxIrr = computed(() => Math.max(0.22, ...tierBars().map((bar) => bar.irr)));

  const matrix = computed(() => {
    const base = makeScenario({
      years: years(),
      accountRate: accountRate(),
      basePension: basePension(),
    });
    return TARGET_AGES.map((age) => ({
      age,
      payoutYears: age - 60,
      cells: calculateRow(province(), base, age),
    }));
  });

  const accountPresets = computed(() => [
    { rate: 0.02, label: "保守 2%" },
    { rate: 0.03, label: "基准 3%" },
    { rate: province().accountRateCurrent, label: `现行 ${formatPct(province().accountRateCurrent, 2)}` },
  ]);

  const baseMin = computed(() => Math.max(0, province().basePension - 20));
  const baseMax = computed(() => province().basePension + 120);
  const readyCount = CN_PROVINCES.filter((item) => item.ready).length;

  const irrGap = computed(() => result().irr - compareRate());
  const gapText = computed(() => {
    const gap = irrGap();
    return gap >= 0
      ? `高 ${(gap * 100).toFixed(1)} 个百分点`
      : `低 ${(Math.abs(gap) * 100).toFixed(1)} 个百分点`;
  });

  function setBirthYear(year: number) {
    birthYear.set(year);
    birthYearText.set(String(year));
  }

  function normalizeBirthYearInput() {
    const text = birthYearText();
    if (text.length === 4) {
      const year = Number(text);
      if (year >= BIRTH_YEAR_MIN && year <= BIRTH_YEAR_MAX) {
        setBirthYear(year);
        return;
      }
    }
    birthYearText.set(String(birthYear()));
  }

  function reset() {
    const policy = province();
    const defaultTier = policy.tiers.find((tier) => tier.amount === 1000)?.amount ?? policy.tiers[0]!.amount;
    batch(() => {
      setBirthYear(1985);
      tierAmount.set(defaultTier);
      years.set(15);
      targetAge.set(TARGET_AGE_MAX);
      accountRate.set(policy.accountRateBaseline);
      basePension.set(policy.basePension);
      compareRate.set(0.03);
      advancedOpen.set(false);
    });
  }

  function pickCell(age: number, tier: number) {
    batch(() => {
      targetAge.set(age);
      tierAmount.set(tier);
    });
  }

  function selectProvince(id: string) {
    if (PROVINCES[id] === undefined) return;
    const policy = PROVINCES[id]!;
    const defaultTier = policy.tiers.find((tier) => tier.amount === 1000)?.amount ?? policy.tiers[0]!.amount;
    batch(() => {
      provinceId.set(id);
      tierAmount.set(defaultTier);
      accountRate.set(policy.accountRateBaseline);
      basePension.set(policy.basePension);
      provinceOpen.set(false);
    });
  }

  return (
    <View style={S.page}>
      <Scroll testID="page-scroll" style={{ flexGrow: 1 }} scrollbar>
        <View
          style={[
            S.content,
            {
              paddingHorizontal: compact() ? 16 : 30,
              paddingTop: compact() ? 18 : 24,
              paddingBottom: 44,
            },
          ]}
        >
          {/* ── 页头 ─────────────────────────────────────────────── */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              paddingBottom: 16,
              borderBottomWidth: 1,
              borderBottomColor: C.border,
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
              <View
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 8,
                  borderWidth: 1,
                  borderColor: C.ink,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text style={{ fontSize: 11, fontWeight: "800", color: C.ink, letterSpacing: -0.4 }}>
                  CN
                </Text>
              </View>
              <Text style={{ fontSize: 17, fontWeight: "700", color: C.ink, letterSpacing: 0.1 }}>
                CN State Pension
              </Text>
            </View>

            <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
              <If when={!compact()}>
                <Text style={S.tiny}>{`数据基准 ${province().asOf}`}</Text>
              </If>
              <View
                testID="province-trigger"
                role="button"
                onPress={() => provinceOpen.set(true)}
                activeStyle={{ opacity: 0.65 }}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 6,
                  paddingHorizontal: 12,
                  paddingVertical: 7,
                  borderRadius: 999,
                  borderWidth: 1,
                  borderColor: C.borderStrong,
                }}
              >
                <Text style={{ fontSize: 11, color: C.muted }}>地区</Text>
                <Text style={{ fontSize: 13, fontWeight: "700", color: C.ink }}>
                  {province().name}
                </Text>
                <Text style={{ fontSize: 10, color: C.muted }}>▾</Text>
              </View>
            </View>
          </View>

          {/* ── 首屏：结果 + 条件 ─────────────────────────────────── */}
          <View
            style={{
              flexDirection: compact() ? "column" : "row",
              alignItems: "stretch",
              gap: compact() ? 28 : 52,
            }}
          >
            {/* 结果 */}
            <View style={{ flexGrow: 1.15, flexBasis: compact() ? undefined : 0, minWidth: 0, gap: 16 }}>
              <Text style={{ fontSize: 11, fontWeight: "600", color: C.muted, letterSpacing: 1 }}>
                {`${province().name} · 城乡居民基本养老保险`}
              </Text>

              <View style={{ gap: 6 }}>
                <Text
                  style={{
                    fontSize: compact() ? 18 : 21,
                    lineHeight: 29,
                    fontWeight: "700",
                    color: C.ink,
                  }}
                >
                  {`${birthYear()} 年出生 · ${formatInt(tierAmount())} 元档 · 缴 ${years()} 年`}
                </Text>
                <Text style={{ fontSize: 13, color: C.muted }}>
                  {`领到 ${targetAge()} 岁 · ${result().retirementYear} 年开始领取`}
                </Text>
              </View>

              <View style={{ flexDirection: "row", alignItems: "baseline", gap: 14, flexWrap: "wrap" }}>
                <Text
                  testID="hero-irr"
                  style={{
                    fontSize: compact() ? 66 : 92,
                    lineHeight: compact() ? 70 : 96,
                    fontWeight: "800",
                    color: C.accent,
                    letterSpacing: -3,
                    fontVariant: TABULAR,
                  }}
                >
                  {formatPct(result().irr)}
                </Text>
                <View style={{ gap: 2, paddingBottom: 10 }}>
                  <Text style={{ fontSize: 12, color: C.muted }}>年化复利</Text>
                  <Text style={{ fontSize: 12, fontWeight: "600", color: C.inkSoft }}>
                    {`比 ${formatPct(compareRate())} 对比收益${gapText()}`}
                  </Text>
                </View>
              </View>

              <View style={S.rule} />

              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 16, rowGap: 18 }}>
                <Metric
                  label="领取年限"
                  value={() => formatYears(result().payoutYears)}
                  note={() => `60 → ${targetAge()} 岁`}
                  testID="hero-payout"
                  compact={compact}
                />
                <Metric
                  label="60 岁月领"
                  value={() => `${formatInt(result().monthlyPensionAt60)} 元`}
                  note={() => `个人账户 ${result().monthlyAccountPension.toFixed(1)} 元/月`}
                  testID="hero-monthly"
                  compact={compact}
                />
                <Metric
                  label="60 岁账户余额"
                  value={() => `${formatInt(result().balanceAt60)} 元`}
                  note={() => `含政府补贴 ${formatInt(result().totalSubsidy)} 元`}
                  compact={compact}
                />
                <Metric
                  label={`领到 ${targetAge()} 岁累计到手`}
                  value={() => `${formatInt(result().totalReceived)} 元`}
                  note={() => `个人缴费的 ${result().multipleOfContributions.toFixed(1)} 倍`}
                  testID="hero-total"
                  compact={compact}
                />
              </View>

              <Text style={{ fontSize: 12, color: C.muted }}>
                {`领回个人缴费约 ${Math.round(result().breakEvenAge)} 岁 · 个人账户余额可继承`}
              </Text>
            </View>

            {/* 条件 */}
            <Panel
              style={{
                flexGrow: 0.85,
                flexBasis: compact() ? undefined : 0,
                width: compact() ? "100%" : undefined,
                padding: compact() ? 18 : 22,
                gap: 16,
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 10,
                }}
              >
                <Text style={{ fontSize: 14, fontWeight: "700", color: C.ink }}>测算条件</Text>
                <View
                  testID="reset"
                  role="button"
                  onPress={reset}
                  activeStyle={{ opacity: 0.55 }}
                  style={{ paddingVertical: 4, paddingLeft: 8 }}
                >
                  <Text style={{ fontSize: 12, color: C.muted }}>重置</Text>
                </View>
              </View>

              {/* 出生年份 */}
              <View style={{ gap: 7 }}>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 10,
                  }}
                >
                  <Text style={S.label}>出生年份</Text>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                    <Input
                      testID="birth-year-input"
                      accessibilityLabel="出生年份"
                      value={birthYearText()}
                      placeholder="年份"
                      keyboardType="number-pad"
                      maxLength={4}
                      selectTextOnFocus
                      returnKeyType="done"
                      onChange={({ value }) => {
                        const digits = value.replace(/[^0-9]/g, "").slice(0, 4);
                        birthYearText.set(digits);
                        if (digits.length === 4) {
                          const year = Number(digits);
                          if (year >= BIRTH_YEAR_MIN && year <= BIRTH_YEAR_MAX) {
                            birthYear.set(year);
                          }
                        }
                      }}
                      onSubmit={normalizeBirthYearInput}
                      onBlur={normalizeBirthYearInput}
                      style={{
                        width: 76,
                        height: 36,
                        borderRadius: 8,
                        borderWidth: 1,
                        borderColor: birthYearInvalid() ? C.warn : C.borderStrong,
                        backgroundColor: C.surfaceQuiet,
                        paddingHorizontal: 8,
                        paddingVertical: 4,
                        fontSize: 18,
                        fontWeight: "700",
                        color: C.ink,
                        textAlign: "center",
                        fontVariant: TABULAR,
                      }}
                      focusStyle={{ borderColor: C.accent }}
                      focusVisibleStyle={{ borderColor: C.accent }}
                    />
                    <Text style={{ fontSize: 12, color: C.muted }}>年</Text>
                    <Text style={{ fontSize: 12, color: C.muted, fontVariant: TABULAR }}>
                      {`今年 ${CURRENT_YEAR - birthYear()} 岁`}
                    </Text>
                  </View>
                </View>
                <Slider
                  testID="birth-year-slider"
                  value={birthYear()}
                  min={BIRTH_YEAR_MIN}
                  max={BIRTH_YEAR_MAX}
                  step={1}
                  onChange={({ value }) => setBirthYear(Math.round(Number(value)))}
                  style={{ width: "100%" }}
                  trackStyle={{ height: 24, justifyContent: "center" }}
                  indicatorStyle={{ height: 3, borderRadius: 2, backgroundColor: C.border }}
                  rangeStyle={{ height: 3, borderRadius: 2, backgroundColor: C.accent }}
                  thumbStyle={{
                    width: 15,
                    height: 15,
                    borderRadius: 8,
                    backgroundColor: C.accent,
                    borderWidth: 2,
                    borderColor: C.surface,
                  }}
                />
                <If when={birthYearInvalid()}>
                  <Text style={{ fontSize: 11, color: C.warn }}>
                    {`请输入 ${BIRTH_YEAR_MIN}–${BIRTH_YEAR_MAX}；当前仍按 ${birthYear()} 年计算`}
                  </Text>
                </If>
              </View>

              {/* 缴费档次 */}
              <View style={{ gap: 7 }}>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "baseline",
                    justifyContent: "space-between",
                    gap: 8,
                  }}
                >
                  <Text style={S.label}>缴费档次</Text>
                  <Text style={S.tiny}>含政府补贴</Text>
                </View>
                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
                  <Each of={tierOptions()} key={(option) => option.amount}>
                    {(option) => (
                      <Chip
                        testID={`tier-${option().amount}`}
                        label={`${option().amount}`}
                        sub={`补 ${option().subsidy}`}
                        active={() => option().active}
                        onPress={() => tierAmount.set(option().amount)}
                        style={{ width: compact() ? "31.5%" : 82 }}
                      />
                    )}
                  </Each>
                </View>
              </View>

              {/* 缴费年限 */}
              <View style={{ gap: 7 }}>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "baseline",
                    justifyContent: "space-between",
                    gap: 8,
                  }}
                >
                  <Text style={S.label}>缴费年限</Text>
                  <Text style={{ fontSize: 13, fontWeight: "700", color: C.ink, fontVariant: TABULAR }}>
                    {`${years()} 年`}
                  </Text>
                </View>
                <Slider
                  testID="years-slider"
                  value={years()}
                  min={YEARS_MIN}
                  max={YEARS_MAX}
                  step={1}
                  onChange={({ value }) => years.set(Math.round(Number(value)))}
                  style={{ width: "100%" }}
                  trackStyle={{ height: 24, justifyContent: "center" }}
                  indicatorStyle={{ height: 3, borderRadius: 2, backgroundColor: C.border }}
                  rangeStyle={{ height: 3, borderRadius: 2, backgroundColor: C.accent }}
                  thumbStyle={{
                    width: 15,
                    height: 15,
                    borderRadius: 8,
                    backgroundColor: C.accent,
                    borderWidth: 2,
                    borderColor: C.surface,
                  }}
                />
              </View>

              {/* 领取年龄 */}
              <View style={{ gap: 6 }}>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "baseline",
                    justifyContent: "space-between",
                    gap: 8,
                  }}
                >
                  <Text style={S.label}>领取到</Text>
                  <Text style={{ fontSize: 13, fontWeight: "700", color: C.ink, fontVariant: TABULAR }}>
                    {`${targetAge()} 岁`}
                  </Text>
                </View>
                <Slider
                  testID="target-age-slider"
                  value={targetAge()}
                  min={TARGET_AGE_MIN}
                  max={TARGET_AGE_MAX}
                  step={1}
                  onChange={({ value }) => targetAge.set(Math.round(Number(value)))}
                  style={{ width: "100%" }}
                  trackStyle={{ height: 24, justifyContent: "center" }}
                  indicatorStyle={{ height: 3, borderRadius: 2, backgroundColor: C.border }}
                  rangeStyle={{ height: 3, borderRadius: 2, backgroundColor: C.accent }}
                  thumbStyle={{
                    width: 15,
                    height: 15,
                    borderRadius: 8,
                    backgroundColor: C.accent,
                    borderWidth: 2,
                    borderColor: C.surface,
                  }}
                />
                <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 2 }}>
                  <Each of={ageOptions()} key={(option) => option.age}>
                    {(option) => (
                      <TextButton
                        testID={`age-${option().age}`}
                        label={`${option().age} 岁`}
                        active={() => option().active}
                        onPress={() => targetAge.set(option().age)}
                        style={{ flexGrow: 1 }}
                      />
                    )}
                  </Each>
                </View>
              </View>

              {/* 高级假设 */}
              <View style={{ borderTopWidth: 1, borderTopColor: C.border, paddingTop: 12, gap: 12 }}>
                <View
                  testID="advanced-toggle"
                  role="button"
                  onPress={() => advancedOpen.set(!advancedOpen())}
                  activeStyle={{ opacity: 0.55 }}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 10,
                  }}
                >
                  <View style={{ flexDirection: "row", alignItems: "baseline", gap: 8, flexGrow: 1, minWidth: 0 }}>
                    <Text style={{ fontSize: 12, fontWeight: "600", color: C.inkSoft }}>高级假设</Text>
                    <Text style={S.tiny}>
                      {`记账 ${formatPct(accountRate(), 2)} · 基础 ${formatInt(basePension())} 元`}
                    </Text>
                  </View>
                  <Text style={{ fontSize: 11, color: C.muted }}>{advancedOpen() ? "收起" : "展开"}</Text>
                </View>

                <If when={advancedOpen()}>
                  <View style={{ gap: 16 }}>
                    <View style={{ gap: 6 }}>
                      <View
                        style={{
                          flexDirection: "row",
                          alignItems: "baseline",
                          justifyContent: "space-between",
                          gap: 8,
                        }}
                      >
                        <Text style={S.label}>记账利率</Text>
                        <Text style={{ fontSize: 13, fontWeight: "700", color: C.ink, fontVariant: TABULAR }}>
                          {formatPct(accountRate(), 2)}
                        </Text>
                      </View>
                      <Slider
                        testID="account-rate-slider"
                        value={accountRate()}
                        min={ACCOUNT_RATE_MIN}
                        max={ACCOUNT_RATE_MAX}
                        step={0.0005}
                        onChange={({ value }) => accountRate.set(Number(value))}
                        style={{ width: "100%" }}
                        trackStyle={{ height: 24, justifyContent: "center" }}
                        indicatorStyle={{ height: 3, borderRadius: 2, backgroundColor: C.border }}
                        rangeStyle={{ height: 3, borderRadius: 2, backgroundColor: C.accent }}
                        thumbStyle={{
                          width: 15,
                          height: 15,
                          borderRadius: 8,
                          backgroundColor: C.accent,
                          borderWidth: 2,
                          borderColor: C.surface,
                        }}
                      />
                      <View style={{ flexDirection: "row", gap: 4 }}>
                        <Each of={accountPresets()} key={(preset) => preset.rate}>
                          {(preset) => (
                            <TextButton
                              label={preset().label}
                              active={() => Math.abs(accountRate() - preset().rate) < 0.0001}
                              onPress={() => accountRate.set(preset().rate)}
                              style={{ flexGrow: 1 }}
                            />
                          )}
                        </Each>
                      </View>
                    </View>

                    <View style={{ gap: 6 }}>
                      <View
                        style={{
                          flexDirection: "row",
                          alignItems: "baseline",
                          justifyContent: "space-between",
                          gap: 8,
                        }}
                      >
                        <Text style={S.label}>基础养老金</Text>
                        <Text style={{ fontSize: 13, fontWeight: "700", color: C.ink, fontVariant: TABULAR }}>
                          {`${formatInt(basePension())} 元/月`}
                        </Text>
                      </View>
                      <Slider
                        testID="base-pension-slider"
                        value={basePension()}
                        min={baseMin()}
                        max={baseMax()}
                        step={1}
                        onChange={({ value }) => basePension.set(Math.round(Number(value)))}
                        style={{ width: "100%" }}
                        trackStyle={{ height: 24, justifyContent: "center" }}
                        indicatorStyle={{ height: 3, borderRadius: 2, backgroundColor: C.border }}
                        rangeStyle={{ height: 3, borderRadius: 2, backgroundColor: C.accent }}
                        thumbStyle={{
                          width: 15,
                          height: 15,
                          borderRadius: 8,
                          backgroundColor: C.accent,
                          borderWidth: 2,
                          borderColor: C.surface,
                        }}
                      />
                    </View>
                  </View>
                </If>
              </View>
            </Panel>
          </View>

          {/* ── 各档次 ───────────────────────────────────────────── */}
          <View style={{ gap: 10 }}>
            <SectionHeader
              title="各档次年化回报"
              right={() => `领到 ${targetAge()} 岁 · 缴 ${years()} 年 · 金线 ${formatPct(compareRate())}`}
            />
            <View>
              <Each of={tierBars()} key={(bar) => bar.amount}>
                {(bar) => (
                  <View
                    testID={`bar-${bar().amount}`}
                    role="button"
                    onPress={() => tierAmount.set(bar().amount)}
                    activeStyle={{ opacity: 0.7 }}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 12,
                      paddingVertical: 7,
                      borderBottomWidth: 1,
                      borderBottomColor: C.border,
                    }}
                  >
                    <Text
                      style={{
                        width: 68,
                        fontSize: 12.5,
                        fontWeight: bar().active ? "700" : "500",
                        color: bar().active ? C.ink : C.inkSoft,
                        fontVariant: TABULAR,
                      }}
                    >
                      {`${bar().amount} 元`}
                    </Text>
                    <View
                      style={{
                        flexGrow: 1,
                        height: 8,
                        backgroundColor: C.track,
                        borderRadius: 2,
                        overflow: "hidden",
                      }}
                    >
                      <View
                        style={{
                          width: `${Math.min(100, (bar().irr / maxIrr()) * 100)}%`,
                          height: "100%",
                          backgroundColor: bar().active ? C.ink : C.bar,
                        }}
                      />
                      <View
                        style={{
                          position: "absolute",
                          left: `${Math.min(100, (compareRate() / maxIrr()) * 100)}%`,
                          top: 0,
                          bottom: 0,
                          width: 1.5,
                          backgroundColor: C.muted,
                        }}
                      />
                    </View>
                    <Text
                      style={{
                        width: 56,
                        textAlign: "right",
                        fontSize: 14,
                        fontWeight: bar().active ? "800" : "600",
                        color: bar().active ? C.ink : C.inkSoft,
                        fontVariant: TABULAR,
                      }}
                    >
                      {formatPct(bar().irr)}
                    </Text>
                  </View>
                )}
              </Each>
            </View>
          </View>

          {/* ── 矩阵 ─────────────────────────────────────────────── */}
          <View style={{ gap: 12 }}>
            <View
              style={{
                flexDirection: compact() ? "column" : "row",
                alignItems: compact() ? "flex-start" : "flex-end",
                justifyContent: "space-between",
                gap: 8,
              }}
            >
              <Text style={S.sectionTitle}>领取年龄 × 缴费档次</Text>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 3 }}>
                  <View style={{ width: 10, height: 10, backgroundColor: "#f3c7a4" }} />
                  <View style={{ width: 10, height: 10, backgroundColor: "#f4e2b8" }} />
                  <View style={{ width: 10, height: 10, backgroundColor: "#b7e4d3" }} />
                  <View style={{ width: 10, height: 10, backgroundColor: "#187a63" }} />
                  <View style={{ width: 10, height: 10, backgroundColor: "#0f5c4c" }} />
                </View>
                <Text style={S.tiny}>颜色越深回报越高</Text>
                <Text style={S.tiny}>·</Text>
                <Text style={S.tiny}>点击切换</Text>
              </View>
            </View>

            <View
              style={{
                borderTopWidth: 1,
                borderTopColor: C.borderStrong,
                borderBottomWidth: 1,
                borderBottomColor: C.borderStrong,
                overflow: "hidden",
              }}
            >
              <Scroll horizontal style={{ width: "100%" }}>
                <View style={{ width: TABLE_WIDTH, minWidth: TABLE_WIDTH }}>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "stretch",
                      borderBottomWidth: 1,
                      borderBottomColor: C.border,
                    }}
                  >
                    <View
                      style={{
                        width: TABLE_FIRST_COL,
                        paddingHorizontal: 10,
                        paddingVertical: 10,
                        justifyContent: "center",
                      }}
                    >
                      <Text style={{ fontSize: 11, fontWeight: "600", color: C.ink }}>领取到</Text>
                      <Text style={{ fontSize: 10, color: C.faint, marginTop: 2 }}>60 岁起领</Text>
                    </View>
                    <Each of={province().tiers} key={(tier) => tier.amount}>
                      {(tier) => (
                        <View
                          style={{
                            width: TABLE_TIER_COL,
                            paddingVertical: 9,
                            alignItems: "center",
                            justifyContent: "center",
                            borderLeftWidth: 1,
                            borderLeftColor: C.border,
                          }}
                        >
                          <Text style={{ fontSize: 12.5, fontWeight: "600", color: C.ink }}>
                            {`${tier().amount} 元`}
                          </Text>
                          <Text style={{ fontSize: 10, color: C.faint, marginTop: 1 }}>
                            {`补 ${tier().subsidy}`}
                          </Text>
                        </View>
                      )}
                    </Each>
                  </View>

                  {/* 当前行固定 */}
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "stretch",
                      backgroundColor: C.surfaceQuiet,
                      borderBottomWidth: 1,
                      borderBottomColor: C.borderStrong,
                    }}
                  >
                    <View
                      style={{
                        width: TABLE_FIRST_COL,
                        paddingHorizontal: 10,
                        paddingVertical: 6,
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 6,
                      }}
                    >
                      <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
                        <View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: C.ink }} />
                        <Text style={{ fontSize: 12.5, fontWeight: "800", color: C.ink, fontVariant: TABULAR }}>
                          {targetAge()}
                        </Text>
                      </View>
                      <Text style={{ fontSize: 10.5, color: C.muted }}>当前</Text>
                    </View>
                    <Each of={tierBars()} key={(bar) => bar.amount}>
                      {(bar) => (
                        <View
                          style={[
                            {
                              width: TABLE_TIER_COL,
                              minHeight: 38,
                              alignItems: "center",
                              justifyContent: "center",
                              borderLeftWidth: 1,
                              borderLeftColor: C.border,
                            },
                            heatColor(bar().irr),
                          ]}
                        >
                          <Text
                            style={{
                              fontSize: 12,
                              fontWeight: bar().active ? "800" : "700",
                              color: heatColor(bar().irr).color,
                              fontVariant: TABULAR,
                            }}
                          >
                            {formatPct(bar().irr)}
                          </Text>
                        </View>
                      )}
                    </Each>
                  </View>

                  <Scroll testID="table-scroll" style={{ height: TABLE_BODY_HEIGHT }} scrollbar>
                    <Each of={matrix()} key={(row) => row.age}>
                      {(row) => (
                        <View
                          style={{
                            flexDirection: "row",
                            alignItems: "stretch",
                            minHeight: 39,
                            borderBottomWidth: 1,
                            borderBottomColor: C.border,
                          }}
                        >
                          <View
                            style={{
                              width: TABLE_FIRST_COL,
                              paddingHorizontal: 10,
                              paddingVertical: 5,
                              flexDirection: "row",
                              alignItems: "center",
                              justifyContent: "space-between",
                              gap: 6,
                              backgroundColor: targetAge() === row().age ? C.accentSoft : C.surface,
                            }}
                          >
                            <Text
                              style={{
                                fontSize: 13,
                                fontWeight: "700",
                                color: targetAge() === row().age ? C.accent : C.ink,
                                fontVariant: TABULAR,
                              }}
                            >
                              {row().age}
                            </Text>
                            <Text
                              style={{
                                fontSize: 10.5,
                                color: targetAge() === row().age ? C.accent : C.faint,
                              }}
                            >
                              {`${row().payoutYears} 年`}
                            </Text>
                          </View>

                          <Each of={row().cells} key={(cell) => cell.tier}>
                            {(cell) => {
                              const selected =
                                targetAge() === row().age && tierAmount() === cell().tier;
                              return (
                                <View
                                  testID={`matrix-cell-${row().age}-${cell().tier}`}
                                  role="button"
                                  accessibilityLabel={`领到 ${row().age} 岁，${cell().tier} 元档，年化回报 ${formatPct(cell().irr)}`}
                                  onPress={() => pickCell(row().age, cell().tier)}
                                  activeStyle={{ opacity: 0.72 }}
                                  style={[
                                    {
                                      width: TABLE_TIER_COL,
                                      minHeight: 39,
                                      alignItems: "center",
                                      justifyContent: "center",
                                      borderLeftWidth: 1,
                                      borderLeftColor: C.border,
                                    },
                                    heatColor(cell().irr),
                                    selected && {
                                      borderWidth: 2,
                                      borderColor: C.ink,
                                      borderRadius: 4,
                                    },
                                  ]}
                                >
                                  <Text
                                    style={{
                                      fontSize: 12,
                                      fontWeight: selected ? "800" : "700",
                                      color: selected ? C.white : heatColor(cell().irr).color,
                                      fontVariant: TABULAR,
                                    }}
                                  >
                                    {formatPct(cell().irr)}
                                  </Text>
                                </View>
                              );
                            }}
                          </Each>
                        </View>
                      )}
                    </Each>
                  </Scroll>
                </View>
              </Scroll>
            </View>
          </View>

          {/* ── 对比 ─────────────────────────────────────────────── */}
          <View style={{ gap: 14 }}>
            <SectionHeader title="和金融产品比" right={() => `按领到 ${targetAge()} 岁计算`} />
            <View
              style={{
                flexDirection: compact() ? "column" : "row",
                alignItems: "stretch",
                gap: compact() ? 24 : 40,
              }}
            >
              <View style={{ flexGrow: 0.8, flexBasis: compact() ? undefined : 0, gap: 8 }}>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "baseline",
                    justifyContent: "space-between",
                    gap: 10,
                  }}
                >
                  <Text style={S.label}>对比年化收益率</Text>
                  <Text style={{ fontSize: 30, fontWeight: "800", color: C.ink, fontVariant: TABULAR }}>
                    {formatPct(compareRate())}
                  </Text>
                </View>
                <Slider
                  testID="compare-rate-slider"
                  value={compareRate()}
                  min={COMPARE_RATE_MIN}
                  max={COMPARE_RATE_MAX}
                  step={0.005}
                  onChange={({ value }) => compareRate.set(Number(value))}
                  style={{ width: "100%" }}
                  trackStyle={{ height: 24, justifyContent: "center" }}
                  indicatorStyle={{ height: 3, borderRadius: 2, backgroundColor: C.border }}
                  rangeStyle={{ height: 3, borderRadius: 2, backgroundColor: C.ink }}
                  thumbStyle={{
                    width: 15,
                    height: 15,
                    borderRadius: 8,
                    backgroundColor: C.ink,
                    borderWidth: 2,
                    borderColor: C.surface,
                  }}
                />
                <View style={{ flexDirection: "row", gap: 2 }}>
                  <Each of={COMPARE_PRESETS} key={(preset) => preset.rate}>
                    {(preset) => (
                      <TextButton
                        label={preset().label}
                        active={() => Math.abs(compareRate() - preset().rate) < 0.0001}
                        onPress={() => compareRate.set(preset().rate)}
                        style={{ flexGrow: 1 }}
                      />
                    )}
                  </Each>
                </View>
                <Text style={S.tiny}>常见参照，可拖到自己的实际收益</Text>
              </View>

              <View
                style={{
                  flexGrow: 1.2,
                  flexBasis: compact() ? undefined : 0,
                  borderLeftWidth: compact() ? 0 : 1,
                  borderLeftColor: C.border,
                  paddingLeft: compact() ? 0 : 32,
                  borderTopWidth: compact() ? 1 : 0,
                  borderTopColor: C.border,
                  paddingTop: compact() ? 18 : 0,
                  gap: 10,
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "baseline",
                    gap: 8,
                    paddingBottom: 6,
                    borderBottomWidth: 1,
                    borderBottomColor: C.borderStrong,
                  }}
                >
                  <Text style={[S.tiny, { flexGrow: 1 }]}>指标</Text>
                  <Text style={[S.tiny, { width: compact() ? 92 : 118, textAlign: "right" }]}>居民养老</Text>
                  <Text style={[S.tiny, { width: compact() ? 92 : 118, textAlign: "right" }]}>自行投资</Text>
                </View>

                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "baseline",
                    gap: 8,
                    paddingBottom: 9,
                    borderBottomWidth: 1,
                    borderBottomColor: C.border,
                  }}
                >
                  <Text style={{ flexGrow: 1, fontSize: 12.5, color: C.inkSoft }}>60 岁个人账户</Text>
                  <Text
                    style={{
                      width: compact() ? 92 : 118,
                      textAlign: "right",
                      fontSize: 15,
                      fontWeight: "700",
                      color: C.ink,
                      fontVariant: TABULAR,
                    }}
                  >
                    {`${formatInt(result().balanceAt60)} 元`}
                  </Text>
                  <Text
                    style={{
                      width: compact() ? 92 : 118,
                      textAlign: "right",
                      fontSize: 13,
                      color: C.muted,
                      fontVariant: TABULAR,
                    }}
                  >
                    {`${formatInt(result().balanceAt60 / result().accountVsSelfInvest)} 元`}
                  </Text>
                </View>

                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "baseline",
                    gap: 8,
                    paddingBottom: 9,
                    borderBottomWidth: 1,
                    borderBottomColor: C.border,
                  }}
                >
                  <Text style={{ flexGrow: 1, fontSize: 12.5, color: C.inkSoft }}>
                    {`领到 ${targetAge()} 岁累计到手`}
                  </Text>
                  <Text
                    style={{
                      width: compact() ? 92 : 118,
                      textAlign: "right",
                      fontSize: 15,
                      fontWeight: "700",
                      color: C.ink,
                      fontVariant: TABULAR,
                    }}
                  >
                    {`${formatInt(result().totalReceived)} 元`}
                  </Text>
                  <Text
                    style={{
                      width: compact() ? 92 : 118,
                      textAlign: "right",
                      fontSize: 13,
                      color: C.muted,
                      fontVariant: TABULAR,
                    }}
                  >
                    {`${formatInt(result().totalReceived / result().totalVsSelfInvest)} 元`}
                  </Text>
                </View>

                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "baseline",
                    gap: 8,
                    paddingBottom: 4,
                  }}
                >
                  <Text style={{ flexGrow: 1, fontSize: 12.5, color: C.inkSoft }}>年化复利</Text>
                  <Text
                    style={{
                      width: compact() ? 92 : 118,
                      textAlign: "right",
                      fontSize: 15,
                      fontWeight: "800",
                      color: C.accent,
                      fontVariant: TABULAR,
                    }}
                  >
                    {formatPct(result().irr)}
                  </Text>
                  <Text
                    style={{
                      width: compact() ? 92 : 118,
                      textAlign: "right",
                      fontSize: 13,
                      color: C.muted,
                      fontVariant: TABULAR,
                    }}
                  >
                    {formatPct(compareRate())}
                  </Text>
                </View>

                <View style={{ flexDirection: "row", gap: 10, alignItems: "stretch", paddingTop: 4 }}>
                  <View style={{ width: 2, backgroundColor: C.accent, borderRadius: 1 }} />
                  <Text style={{ flexGrow: 1, flexShrink: 1, minWidth: 0, fontSize: 13, lineHeight: 20, color: C.ink }}>
                    {`领到 ${targetAge()} 岁，居民养老年化 ${formatPct(result().irr)}，比 ${formatPct(compareRate())} 对比收益${gapText()}。`}
                  </Text>
                </View>
              </View>
            </View>
          </View>

          {/* ── 口径与来源 ───────────────────────────────────────── */}
          <View style={{ borderTopWidth: 1, borderTopColor: C.border, paddingTop: 14, gap: 14 }}>
            <View
              testID="method-toggle"
              role="button"
              onPress={() => methodOpen.set(!methodOpen())}
              activeStyle={{ opacity: 0.55 }}
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
              }}
            >
              <View style={{ flexDirection: "row", alignItems: "baseline", gap: 10, flexWrap: "wrap" }}>
                <Text style={{ fontSize: 13, fontWeight: "700", color: C.ink }}>口径与来源</Text>
                <Text style={S.tiny}>{`${province().name}现行政策 · 数据基准 ${province().asOf}`}</Text>
              </View>
              <Text style={{ fontSize: 12, color: C.muted }}>{methodOpen() ? "收起" : "展开"}</Text>
            </View>

            <If when={methodOpen()}>
              <View
                style={{
                  flexDirection: compact() ? "column" : "row",
                  alignItems: "flex-start",
                  gap: compact() ? 22 : 40,
                  paddingTop: 4,
                }}
              >
                <View style={{ flexGrow: 1, flexBasis: compact() ? undefined : 0, gap: 8 }}>
                  <Text style={{ fontSize: 12, fontWeight: "700", color: C.inkSoft }}>计算口径</Text>
                  <Each of={METHOD_BULLETS} key={(text) => text}>
                    {(text) => (
                      <View style={{ flexDirection: "row", gap: 8, alignItems: "flex-start" }}>
                        <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: C.faint, marginTop: 8 }} />
                        <Text style={{ ...S.small, flexGrow: 1, flexShrink: 1, minWidth: 0 }}>{text()}</Text>
                      </View>
                    )}
                  </Each>
                </View>

                <View style={{ flexGrow: 1, flexBasis: compact() ? undefined : 0, gap: 2 }}>
                  <Text style={{ fontSize: 12, fontWeight: "700", color: C.inkSoft, marginBottom: 4 }}>数据来源</Text>
                  <Each of={SOURCES} key={(source) => source.href}>
                    {(source) => (
                      <View style={{ borderBottomWidth: 1, borderBottomColor: C.border }}>
                        <SourceLink
                          title={source().title}
                          meta={source().meta}
                          href={source().href}
                        />
                      </View>
                    )}
                  </Each>
                </View>
              </View>
            </If>
          </View>

          {/* ── 页脚 ─────────────────────────────────────────────── */}
          <View
            style={{
              flexDirection: compact() ? "column" : "row",
              alignItems: compact() ? "flex-start" : "center",
              justifyContent: "space-between",
              gap: 6,
            }}
          >
            <Text style={S.tiny}>CN State Pension</Text>
            <Text style={S.tiny}>仅供研究，不构成投资建议 · 实际待遇以当地社保经办机构核定为准</Text>
          </View>
        </View>
      </Scroll>

      {/* ── 地区选择 ─────────────────────────────────────────────── */}
      <If when={provinceOpen()}>
        <View
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            alignItems: "center",
            justifyContent: "center",
            padding: compact() ? 12 : 24,
            zIndex: 10,
          }}
        >
          <View
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: "rgba(20, 28, 24, 0.34)",
            }}
            onPress={() => provinceOpen.set(false)}
          />
          <View
            style={{
              width: "100%",
              maxWidth: compact() ? "100%" : 700,
              backgroundColor: C.surface,
              borderRadius: 18,
              borderWidth: 1,
              borderColor: C.border,
              padding: compact() ? 18 : 26,
              gap: 14,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
              }}
            >
              <View style={{ gap: 2 }}>
                <Text style={{ fontSize: 20, fontWeight: "700", color: C.ink }}>选择地区</Text>
                <Text style={S.tiny}>{`已覆盖 ${readyCount} / ${CN_PROVINCES.length} 个省级地区`}</Text>
              </View>
              <View
                testID="province-close"
                role="button"
                onPress={() => provinceOpen.set(false)}
                activeStyle={{ opacity: 0.55 }}
                style={{ paddingVertical: 6, paddingLeft: 12 }}
              >
                <Text style={{ fontSize: 12, color: C.muted }}>关闭</Text>
              </View>
            </View>

            <Scroll style={{ maxHeight: compact() ? 500 : 560 }} scrollbar>
              <View style={{ gap: 16, paddingRight: 4 }}>
                <Each of={PROVINCE_GROUPS} key={(group) => group.region}>
                  {(group) => (
                    <View style={{ gap: 8 }}>
                      <Text style={{ fontSize: 11, color: C.faint, letterSpacing: 0.6 }}>
                        {group().region}
                      </Text>
                      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 7 }}>
                        <Each of={group().items} key={(item) => item.id}>
                          {(item) => (
                            <View
                              testID={`province-${item().id}`}
                              role={item().ready ? "button" : undefined}
                              onPress={item().ready ? () => selectProvince(item().id) : undefined}
                              activeStyle={item().ready ? { opacity: 0.65 } : undefined}
                              accessibilityLabel={item().ready ? `选择${item().name}` : `${item().name}，待接入`}
                              accessibilityState={{ disabled: !item().ready }}
                              style={{
                                width: compact() ? "31%" : 108,
                                paddingVertical: 7,
                                paddingHorizontal: 8,
                                borderRadius: 8,
                                borderWidth: 1,
                                borderColor: item().ready ? C.accentLine : "transparent",
                                backgroundColor: item().ready ? C.accentSoft : "transparent",
                                alignItems: "center",
                                gap: 1,
                                opacity: item().ready ? 1 : 0.4,
                              }}
                            >
                              <Text
                                style={{
                                  fontSize: 13,
                                  fontWeight: item().ready ? "700" : "500",
                                  color: item().ready ? C.accent : C.inkSoft,
                                }}
                              >
                                {item().label}
                              </Text>
                              <If when={item().ready}>
                                <Text style={{ fontSize: 9, color: C.accent }}>已覆盖</Text>
                              </If>
                            </View>
                          )}
                        </Each>
                      </View>
                    </View>
                  )}
                </Each>
              </View>
            </Scroll>
          </View>
        </View>
      </If>
    </View>
  );
}

mount(App);
