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

export interface PolicySource {
  title: string;
  meta: string;
  href: string;
}

export interface ProvincePolicy {
  id: string;
  name: string;
  short: string;
  /** 首次进入该省时默认选中的档次 */
  defaultTier: number;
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
  /** 档次区域备注，例如北京“1000–9000 元自选” */
  contributionNote?: string;
  /** 基础养老金备注，例如深圳“深户满 8 年” */
  basePensionNote?: string;
  /** 该省政策来源 */
  sources: PolicySource[];
  /** 数据基准日 */
  asOf: string;
}

export const HEBEI: ProvincePolicy = {
  id: "hebei",
  name: "河北省",
  short: "冀",
  defaultTier: 1000,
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
  contributionNote: "200–8000 元共 7 档",
  basePensionNote: "全省最低标准，各市县可加发",
  sources: [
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
  ],
  asOf: "2026-12-25",
};

export const BEIJING: ProvincePolicy = {
  id: "beijing",
  name: "北京市",
  short: "京",
  defaultTier: 2000,
  basePension: 1035,
  accountRateCurrent: 0.0366,
  accountRateBaseline: 0.03,
  tiers: [
    { amount: 1000, subsidy: 60 },
    { amount: 2000, subsidy: 90 },
    { amount: 3000, subsidy: 90 },
    { amount: 4000, subsidy: 120 },
    { amount: 5000, subsidy: 120 },
    { amount: 6000, subsidy: 150 },
    { amount: 7000, subsidy: 150 },
    { amount: 8000, subsidy: 150 },
    { amount: 9000, subsidy: 150 },
  ],
  payoutFactor: 139,
  longPayBonus: 3,
  elderlyBonus: [],
  contributionNote: "1000–9000 元自选，补贴按区间",
  basePensionNote: "全市统一标准",
  sources: [
    {
      title: "城乡居民养老保险 4 月 1 日开始缴费 今年缴费标准为 1000–9000 元",
      meta: "北京市人民政府 · 2026-03-30 · 缴费区间与补贴标准",
      href: "https://www.beijing.gov.cn/fuwu/bmfw/sy/jrts/202603/t20260330_4569144.html",
    },
    {
      title: "北京城乡居民养老保险待遇标准是多少？",
      meta: "北京本地宝 · 2026-03-11 · 基础养老金与 65 岁以上调整",
      href: "https://bj.bendibao.com/bjsi/2026311/381252.shtm",
    },
    {
      title: "2026 年各省城乡居民养老保险个人账户记账利率",
      meta: "媒体整理 · 2026 年北京记账利率 3.66%",
      href: "http://mp.weixin.qq.com/s?__biz=MzYzMjk5MjM0Nw==&mid=2247485039&idx=1&sn=7474ce43dc5273b81cc467bc665e3626",
    },
  ],
  asOf: "2026-12-25",
};

export const SHANGHAI: ProvincePolicy = {
  id: "shanghai",
  name: "上海市",
  short: "沪",
  defaultTier: 1700,
  basePension: 1555,
  accountRateCurrent: 0.0469,
  accountRateBaseline: 0.03,
  tiers: [
    { amount: 800, subsidy: 270 },
    { amount: 1300, subsidy: 400 },
    { amount: 1700, subsidy: 450 },
    { amount: 2300, subsidy: 525 },
    { amount: 3300, subsidy: 575 },
    { amount: 5300, subsidy: 675 },
    { amount: 7300, subsidy: 730 },
  ],
  payoutFactor: 139,
  longPayBonus: 20,
  elderlyBonus: [
    { age: 70, amount: 10 },
    { age: 80, amount: 20 },
  ],
  contributionNote: "800–7300 元共 7 档",
  basePensionNote: "全市统一标准 1555 元",
  sources: [
    {
      title: "关于上海市城乡居民基本养老保险个人缴费和政府补贴标准有关事项的通知",
      meta: "上海市人社局 · 沪人社规〔2024〕5 号 · 7 档缴费与补贴",
      href: "https://www.shanghai.gov.cn/gwk/search/content/t0035_1423726",
    },
    {
      title: "1555 元/月 上海城乡居民基础养老金标准领跑全国",
      meta: "看看新闻 · 2026-03-09 · 基础养老金、长缴与高龄倾斜",
      href: "https://m.kankanews.com/detail/RZ2n60DOm2j?isVertical=1",
    },
    {
      title: "2026 年各省城乡居民养老保险个人账户记账利率",
      meta: "媒体整理 · 2026 年上海记账利率 4.69%",
      href: "http://mp.weixin.qq.com/s?__biz=MzYzMjk5MjM0Nw==&mid=2247485039&idx=1&sn=7474ce43dc5273b81cc467bc665e3626",
    },
  ],
  asOf: "2026-12-25",
};

const GD_TIERS: Tier[] = [
  { amount: 180, subsidy: 30 },
  { amount: 240, subsidy: 30 },
  { amount: 360, subsidy: 30 },
  { amount: 600, subsidy: 60 },
  { amount: 900, subsidy: 60 },
  { amount: 1200, subsidy: 60 },
  { amount: 1800, subsidy: 60 },
  { amount: 3600, subsidy: 60 },
  { amount: 4800, subsidy: 60 },
];

const GD_SOURCES: PolicySource[] = [
  {
    title: "关于 2026 年度广东省城乡居民基本养老保险个人账户记账利率的通知",
    meta: "广东省人社厅 · 2026-06-12 · 2026 年记账利率 2.70%",
    href: "https://hrss.gd.gov.cn/zwgk/xxgkml/bmwj/qtwj/shbz/content/mpost_4933171.html",
  },
  {
    title: "城乡居民养老保险待遇标准",
    meta: "广东省人社厅 · 2026-01-10 · 全省基础养老金最低 240 元、长缴加发",
    href: "https://www.gdgn.gov.cn/zmhd/cjwt/sbl/content/mpost_3196638.html",
  },
  {
    title: "云浮市贯彻实施《广东省城乡居民基本养老保险实施办法》的通知",
    meta: "云浮市人民政府 · 2026-04-07 · 9 档缴费与补贴标准",
    href: "https://www.yunfu.gov.cn/gkmlpt/content/2/2001/post_2001659.html",
  },
];

export const GUANGDONG: ProvincePolicy = {
  id: "guangdong",
  name: "广东省",
  short: "粤",
  defaultTier: 1200,
  basePension: 240,
  accountRateCurrent: 0.027,
  accountRateBaseline: 0.03,
  tiers: GD_TIERS,
  payoutFactor: 139,
  longPayBonus: 3,
  elderlyBonus: [],
  contributionNote: "180–4800 元共 9 档",
  basePensionNote: "全省最低标准，广州/深圳另有标准",
  sources: GD_SOURCES,
  asOf: "2026-12-25",
};

export const GUANGZHOU: ProvincePolicy = {
  id: "guangzhou",
  name: "广州市",
  short: "穗",
  defaultTier: 1200,
  basePension: 297,
  accountRateCurrent: 0.027,
  accountRateBaseline: 0.03,
  tiers: GD_TIERS,
  payoutFactor: 139,
  longPayBonus: 3,
  elderlyBonus: [],
  contributionNote: "按广东省 9 档标准",
  basePensionNote: "广州市执行标准 297 元/月",
  sources: [
    {
      title: "广州城乡居民养老保险：现行基础养老金 297 元/月",
      meta: "腾讯新闻 · 2026-06-15 · 广州基础养老金与计算公式",
      href: "https://view.inews.qq.com/wxn/20260615A069I000",
    },
    ...GD_SOURCES,
  ],
  asOf: "2026-12-25",
};

export const SHENZHEN: ProvincePolicy = {
  id: "shenzhen",
  name: "深圳市",
  short: "深",
  defaultTier: 1200,
  basePension: 553,
  accountRateCurrent: 0.027,
  accountRateBaseline: 0.03,
  tiers: [
    { amount: 180, subsidy: 30 },
    { amount: 240, subsidy: 40 },
    { amount: 360, subsidy: 50 },
    { amount: 600, subsidy: 70 },
    { amount: 900, subsidy: 80 },
    { amount: 1200, subsidy: 90 },
    { amount: 1800, subsidy: 100 },
    { amount: 3600, subsidy: 120 },
    { amount: 4800, subsidy: 150 },
  ],
  payoutFactor: 139,
  longPayBonus: 3,
  elderlyBonus: [],
  contributionNote: "180–4800 元共 9 档，深圳补贴",
  basePensionNote: "深户满 8 年 553 元；不满 8 年 382 元",
  sources: [
    {
      title: "居民养老保险参保登记",
      meta: "深圳市社会保险基金管理局 · 9 档缴费与财政补贴",
      href: "https://hrss.sz.gov.cn/szsi/zxbs/zdyw/gpywcj/jmylbxcbdj/",
    },
    {
      title: "深圳居民养老保险缴满 15 年，2026 年能领多少钱？",
      meta: "媒体整理 · 2026 年基础养老金 382 / 553 元、长缴加发 3 元",
      href: "https://www.163.com/dy/article/KMND6ER90525CKB5_pdya11y.html",
    },
    ...GD_SOURCES.slice(0, 1),
  ],
  asOf: "2026-12-25",
};

export const SHANDONG: ProvincePolicy = {
  id: "shandong",
  name: "山东省",
  short: "鲁",
  defaultTier: 1000,
  basePension: 208,
  accountRateCurrent: 0.036,
  accountRateBaseline: 0.03,
  tiers: [
    { amount: 100, subsidy: 30 },
    { amount: 350, subsidy: 30 },
    { amount: 500, subsidy: 60 },
    { amount: 800, subsidy: 80 },
    { amount: 1000, subsidy: 100 },
    { amount: 3000, subsidy: 120 },
    { amount: 5000, subsidy: 150 },
    { amount: 8000, subsidy: 200 },
  ],
  payoutFactor: 139,
  longPayBonus: 3,
  elderlyBonus: [
    { age: 65, amount: 5 },
    { age: 75, amount: 10 },
  ],
  contributionNote: "100–8000 元共 8 档",
  basePensionNote: "全省最低标准 208 元",
  sources: [
    {
      title: "关于公布 2026 年度居民基本养老保险个人账户记账利率的通知",
      meta: "山东省人社厅 · 2026-09-01 · 2026 年记账利率 3.60%",
      href: "http://www.shandong.gov.cn/art/2026/9/1/art_305280_10365714.html",
    },
    {
      title: "致全区城乡居民的一封信",
      meta: "聊城市东昌府区人社局 · 2026-04-01 · 8 档缴费、补贴、基础养老金 208 元",
      href: "http://www.dongchangfu.gov.cn/site_dcfqrlzyhshbzjl/channel_x_4945_9836/doc_69cc79c0f0c8fadb14622bd2.html",
    },
    {
      title: "泰安高新区 2026 年度城乡居民养老保险缴费明白纸",
      meta: "泰安高新区 · 2026-06-26 · 65/75 岁高龄倾斜与长缴奖励",
      href: "https://gxq.taian.gov.cn/art/2026/6/26/art_379518_10340974.html",
    },
  ],
  asOf: "2026-12-25",
};

export const SHANXI: ProvincePolicy = {
  id: "shanxi",
  name: "山西省",
  short: "晋",
  defaultTier: 1000,
  basePension: 176,
  accountRateCurrent: 0.0391,
  accountRateBaseline: 0.03,
  tiers: [
    { amount: 200, subsidy: 35 },
    { amount: 300, subsidy: 40 },
    { amount: 500, subsidy: 60 },
    { amount: 700, subsidy: 80 },
    { amount: 1000, subsidy: 100 },
    { amount: 1500, subsidy: 140 },
    { amount: 2000, subsidy: 180 },
    { amount: 3000, subsidy: 220 },
    { amount: 4000, subsidy: 260 },
    { amount: 5000, subsidy: 300 },
  ],
  payoutFactor: 139,
  longPayBonus: 1,
  elderlyBonus: [{ age: 65, amount: 5 }],
  contributionNote: "200–5000 元共 10 档",
  basePensionNote: "基本养老保险全省最低 176 元；另有补充养老保险",
  sources: [
    {
      title: "关于完善城乡居民基本养老保险年度缴费有关办法的通知",
      meta: "山西省人社厅 · 晋人社规字〔2025〕1 号 · 10 档缴费标准",
      href: "http://rst.shanxi.gov.cn/zwyw/tzgg/202511/t20251103_9987809.shtml",
    },
    {
      title: "十个档次多缴多补 逾期补缴不再补贴",
      meta: "山西晚报 · 2026-12-16 · 补贴标准、基础养老金 176 元、长缴 1 元",
      href: "https://www.sxrb.com/m/content/202612/16/c302355.html",
    },
    {
      title: "关于省十四届人大五次会议第 1723 号建议的答复",
      meta: "山西省民政厅 · 2026-12-15 · 基本养老保险与补充养老保险口径",
      href: "http://mzt.shanxi.gov.cn/zfxxgk/zfxxgkml/jyta/202612/t20261215_10288273.html",
    },
  ],
  asOf: "2026-12-25",
};

export const HENAN: ProvincePolicy = {
  id: "henan",
  name: "河南省",
  short: "豫",
  defaultTier: 1000,
  basePension: 193,
  accountRateCurrent: 0.0343,
  accountRateBaseline: 0.03,
  tiers: [
    { amount: 200, subsidy: 30 },
    { amount: 300, subsidy: 40 },
    { amount: 400, subsidy: 50 },
    { amount: 500, subsidy: 60 },
    { amount: 600, subsidy: 80 },
    { amount: 700, subsidy: 100 },
    { amount: 800, subsidy: 120 },
    { amount: 900, subsidy: 140 },
    { amount: 1000, subsidy: 160 },
    { amount: 1500, subsidy: 190 },
    { amount: 2000, subsidy: 220 },
    { amount: 2500, subsidy: 250 },
    { amount: 3000, subsidy: 280 },
    { amount: 4000, subsidy: 310 },
    { amount: 5000, subsidy: 340 },
  ],
  payoutFactor: 139,
  longPayBonus: 3,
  elderlyBonus: [],
  contributionNote: "200–5000 元共 15 档",
  basePensionNote: "全省最低 193 元（2026 年 7 月起）",
  sources: [
    {
      title: "关于做好 2026 年城乡居民基本养老保险征缴工作的通知",
      meta: "西峡县人民政府 · 2026-07-13 · 15 档缴费、补贴、长缴 3 元",
      href: "https://www.xixia.gov.cn/2026/08-25/1428974.html",
    },
    {
      title: "睢阳区 2026 年城乡居民养老保险参保集中征缴的通知",
      meta: "睢阳区人社局 · 2026-11-10 · 15 档缴费与补贴明细",
      href: "http://www.suiyangqu.gov.cn/zwgk/fdzdgknr/jdhy/hygq/content_314987",
    },
    {
      title: "河南养老金到账：全省城乡居民基础养老金最低标准提高至 193 元",
      meta: "媒体报道 · 豫社保〔2026〕26 号 · 2026 年 7 月 1 日起",
      href: "https://m.toutiao.com/article/7706960590782087720/",
    },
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

export const PROVINCE_REGIONS = ["华北", "东北", "华东", "华中", "华南", "西南", "西北", "重点城市"] as const;

/** 全国 31 个省级地区 + 广州、深圳两个重点城市；其余按同一结构接入。 */
export const CN_PROVINCES: ProvinceMeta[] = [
  { id: "beijing", name: "北京市", label: "北京", short: "京", region: "华北", ready: true },
  { id: "tianjin", name: "天津市", label: "天津", short: "津", region: "华北", ready: false },
  { id: "hebei", name: "河北省", label: "河北", short: "冀", region: "华北", ready: true },
  { id: "shanxi", name: "山西省", label: "山西", short: "晋", region: "华北", ready: true },
  { id: "neimenggu", name: "内蒙古自治区", label: "内蒙古", short: "蒙", region: "华北", ready: false },
  { id: "liaoning", name: "辽宁省", label: "辽宁", short: "辽", region: "东北", ready: false },
  { id: "jilin", name: "吉林省", label: "吉林", short: "吉", region: "东北", ready: false },
  { id: "heilongjiang", name: "黑龙江省", label: "黑龙江", short: "黑", region: "东北", ready: false },
  { id: "shanghai", name: "上海市", label: "上海", short: "沪", region: "华东", ready: true },
  { id: "jiangsu", name: "江苏省", label: "江苏", short: "苏", region: "华东", ready: false },
  { id: "zhejiang", name: "浙江省", label: "浙江", short: "浙", region: "华东", ready: false },
  { id: "anhui", name: "安徽省", label: "安徽", short: "皖", region: "华东", ready: false },
  { id: "fujian", name: "福建省", label: "福建", short: "闽", region: "华东", ready: false },
  { id: "jiangxi", name: "江西省", label: "江西", short: "赣", region: "华东", ready: false },
  { id: "shandong", name: "山东省", label: "山东", short: "鲁", region: "华东", ready: true },
  { id: "henan", name: "河南省", label: "河南", short: "豫", region: "华中", ready: true },
  { id: "hubei", name: "湖北省", label: "湖北", short: "鄂", region: "华中", ready: false },
  { id: "hunan", name: "湖南省", label: "湖南", short: "湘", region: "华中", ready: false },
  { id: "guangdong", name: "广东省", label: "广东", short: "粤", region: "华南", ready: true },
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
  { id: "guangzhou", name: "广州市", label: "广州", short: "穗", region: "重点城市", ready: true },
  { id: "shenzhen", name: "深圳市", label: "深圳", short: "深", region: "重点城市", ready: true },
];

/** 已接入的政策参数；扩展时在这里追加省份对象。 */
export const PROVINCES: Record<string, ProvincePolicy> = {
  hebei: HEBEI,
  beijing: BEIJING,
  shanghai: SHANGHAI,
  guangdong: GUANGDONG,
  guangzhou: GUANGZHOU,
  shenzhen: SHENZHEN,
  shandong: SHANDONG,
  shanxi: SHANXI,
  henan: HENAN,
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

export type EmployeeCategory = "male" | "female55" | "female50";

export interface EmployeeRetirement {
  category: EmployeeCategory;
  birthYear: number;
  birthMonth: number;
  /** 改革前的法定退休年龄：男 60、女职工 55 或 50 */
  originalAge: number;
  /** 按 2025 年渐进式延迟办法增加的月数 */
  delayMonths: number;
  /** 改革后的法定退休年龄（年 + 月） */
  ageYears: number;
  ageMonths: number;
  retirementYear: number;
  retirementMonth: number;
  /** 按月领取基本养老金的最低缴费年限（年） */
  minimumContributionYears: number;
}

/**
 * 职工法定退休年龄（2025-01-01 起施行）：
 *  - 男职工、原 55 岁女职工：每 4 个月延迟 1 个月，上限 36 个月；
 *  - 原 50 岁女职工：每 2 个月延迟 1 个月，上限 60 个月；
 *  - 最低缴费年限 2030 年起每年提高 6 个月，2039 年达到 20 年。
 * 仅计算法定基准年龄，不含特殊工种等提前退休情形。
 */
export function calculateEmployeeRetirement(
  category: EmployeeCategory,
  birthYear: number,
  birthMonth: number,
): EmployeeRetirement {
  const month = Math.round(clamp(birthMonth, 1, 12));
  const year = Math.round(birthYear);
  const rule =
    category === "male"
      ? { originalAge: 60, startYear: 1965, monthsPerStep: 4, cap: 36 }
      : category === "female55"
        ? { originalAge: 55, startYear: 1970, monthsPerStep: 4, cap: 36 }
        : { originalAge: 50, startYear: 1975, monthsPerStep: 2, cap: 60 };

  const monthsSinceStart = (year - rule.startYear) * 12 + (month - 1);
  const delayMonths =
    monthsSinceStart < 0
      ? 0
      : Math.min(rule.cap, Math.floor(monthsSinceStart / rule.monthsPerStep) + 1);
  const ageTotalMonths = rule.originalAge * 12 + delayMonths;
  const totalMonths = (year + rule.originalAge) * 12 + (month - 1) + delayMonths;
  const retirementYear = Math.floor(totalMonths / 12);
  const retirementMonth = (totalMonths % 12) + 1;
  const minimumContributionYears = 15 + Math.min(10, Math.max(0, retirementYear - 2029)) * 0.5;

  return {
    category,
    birthYear: year,
    birthMonth: month,
    originalAge: rule.originalAge,
    delayMonths,
    ageYears: Math.floor(ageTotalMonths / 12),
    ageMonths: ageTotalMonths % 12,
    retirementYear,
    retirementMonth,
    minimumContributionYears,
  };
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
  /** 领取期养老金按对比收益率再投资，到目标年龄时的期末财富（含继承余额） */
  residentTerminalWealth: number;
  /** 同样个人缴费按对比收益率复利到目标年龄的余额 */
  selfInvestAtTarget: number;
  /** 居民养老期末财富 − 自行投资余额；大于 0 表示居民养老更划算 */
  wealthDifference: number;
  /** 60 岁时个人账户余额是「自行投资、不计补贴」的多少倍 */
  accountVsSelfInvest: number;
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
  let residentTerminalWealth = 0;
  for (let k = 0; k < payoutYears; k++) {
    const age = 60 + k;
    const monthly =
      basePension + longPayBonus + elderlyBonusAt(province, age) + monthlyAccountPension;
    const yearly = monthly * 12;
    cashflows.push(yearly);
    pensionReceived += yearly;
    // 公平比较：把当年领到的养老金也按对比收益率再投资到目标年龄。
    residentTerminalWealth = (residentTerminalWealth + yearly) * (1 + input.compareRate);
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
  residentTerminalWealth += deathBenefit;
  const wealthDifference = residentTerminalWealth - selfInvestAtTarget;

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
    residentTerminalWealth,
    selfInvestAtTarget,
    wealthDifference,
    accountVsSelfInvest: selfInvestAt60 > 0 ? balanceAt60 / selfInvestAt60 : Infinity,
  };
}

export function calculateRow(
  province: ProvincePolicy,
  base: Scenario,
  targetAge: number,
): Array<{
  tier: number;
  irr: number;
  totalReceived: number;
  residentTerminalWealth: number;
  selfInvestAtTarget: number;
  wealthDifference: number;
}> {
  return province.tiers.map((tier) => {
    const result = calculate(province, { ...base, targetAge, tier: tier.amount });
    return {
      tier: tier.amount,
      irr: result.irr,
      totalReceived: result.totalReceived,
      residentTerminalWealth: result.residentTerminalWealth,
      selfInvestAtTarget: result.selfInvestAtTarget,
      wealthDifference: result.wealthDifference,
    };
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
