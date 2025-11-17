// 生命意義分析配置
export const LIFE_MEANING_CONFIG = {
  // 情感豐富度閾值
  EMOTION_RICHNESS_THRESHOLD: 5,

  // 成長故事比例閾值
  GROWTH_STORY_RATIO: 0.3,

  // 關係故事比例閾值
  RELATIONSHIP_RATIO: 0.5,

  // 主題最少出現次數
  MIN_THEME_OCCURRENCES: 2,

  // 最大人物數量
  MAX_PEOPLE: 10,

  // 故事時間跨度閾值（月）
  MIN_MONTHS_FOR_CONSISTENCY: 2,
} as const;

// 情感評分配置
export const MOOD_SCORES: Record<string, number> = {
  "開心": 5,
  "快樂": 5,
  "興奮": 4,
  "滿足": 4,
  "平靜": 3,
  "中立": 3,
  "無聊": 2,
  "疲憊": 2,
  "難過": 1,
  "沮喪": 1,
  "生氣": 0,
};

// 核心主題關鍵詞
export const THEME_KEYWORDS: Record<string, string[]> = {
  成長: ["學習", "進步", "突破", "挑戰", "克服", "成長", "技能", "知識"],
  關係: ["家人", "朋友", "同事", "聚會", "聊天", "見面", "陪伴"],
  工作: ["工作", "專案", "會議", "任務", "業績", "達成", "目標"],
  健康: ["運動", "健身", "睡眠", "飲食", "休息", "身體", "感覺"],
};

// 成就相關詞彙
export const ACHIEVEMENT_WORDS = ["完成", "成功", "達成", "實現", "獲得", "贏得", "克服"];

// 成長相關詞彙
export const GROWTH_WORDS = ["成長", "學會", "明白", "學習"];

// 挑戰相關詞彙
export const CHALLENGE_WORDS = ["困難", "挑戰", "克服"];

// 人物關鍵詞
export const PERSON_KEYWORDS = [
  // 家人
  { name: "媽媽", relationship: "family" as const },
  { name: "爸爸", relationship: "family" as const },
  { name: "父親", relationship: "family" as const },
  { name: "母親", relationship: "family" as const },
  { name: "哥哥", relationship: "family" as const },
  { name: "弟弟", relationship: "family" as const },
  { name: "姐姐", relationship: "family" as const },
  { name: "妹妹", relationship: "family" as const },
  { name: "老婆", relationship: "family" as const },
  { name: "老公", relationship: "family" as const },
  { name: "妻子", relationship: "family" as const },
  { name: "丈夫", relationship: "family" as const },
  { name: "兒子", relationship: "family" as const },
  { name: "女兒", relationship: "family" as const },
  { name: "奶奶", relationship: "family" as const },
  { name: "爺爺", relationship: "family" as const },
  { name: "外公", relationship: "family" as const },
  { name: "外婆", relationship: "family" as const },
  // 朋友
  { name: "朋友", relationship: "friend" as const },
  { name: "好友", relationship: "friend" as const },
  { name: "閨蜜", relationship: "friend" as const },
  { name: "兄弟", relationship: "friend" as const },
  { name: "姐妹", relationship: "friend" as const },
  // 同事
  { name: "同事", relationship: "colleague" as const },
  { name: "老闆", relationship: "colleague" as const },
  { name: "上司", relationship: "colleague" as const },
  { name: "主管", relationship: "colleague" as const },
  { name: "老師", relationship: "colleague" as const },
  { name: "同學", relationship: "colleague" as const },
];

// 積極情感詞彙
export const POSITIVE_WORDS = ["開心", "快樂", "高興", "滿足", "成功", "完成", "喜歡", "愛", "感謝", "幸福", "美好", "溫暖"];

// 消極情感詞彙
export const NEGATIVE_WORDS = ["難過", "傷心", "失望", "沮喪", "生氣", "憤怒", "失敗", "痛苦", "困難", "糟糕", "難受"];

// 高激發度詞彙
export const HIGH_AROUSAL_WORDS = ["興奮", "激動", "緊張", "焦慮", "憤怒", "驚喜", "恐懼", "壓力", "刺激"];

// 低激發度詞彙
export const LOW_AROUSAL_WORDS = ["平靜", "放鬆", "無聊", "疲憊", "困倦", "安靜", "平和", "寧靜"];

// 高主導度詞彙
export const HIGH_DOMINANCE_WORDS = ["控制", "掌握", "成功", "克服", "決定", "主導", "自信", "強大", "有能力"];

// 低主導度詞彙
export const LOW_DOMINANCE_WORDS = ["無助", "失控", "被支配", "被動", "無力", "脆弱", "依賴", "不確定"];
