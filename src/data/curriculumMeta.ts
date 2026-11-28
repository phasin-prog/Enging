import type { CEFRLevel, LevelInfo } from '../types';

export const CEFR_LEVELS: CEFRLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

export const LEVEL_METADATA: Record<CEFRLevel, LevelInfo> = {
  A1: {
    level: 'A1',
    name: 'Beginner',
    thaiDesc: 'เริ่มต้นสร้างความเข้าใจภาษาอังกฤษ',
    pillars: [
      'Basic sentence structure',
      'Everyday expressions',
      'Simple reading',
      'Present and past basics',
    ],
  },
  A2: {
    level: 'A2',
    name: 'Elementary',
    pillars: [
      'Daily communication',
      'Describing events',
      'Basic narratives',
      'Common sentence patterns',
    ],
    thaiDesc: 'เริ่มสื่อสารและอ่านเรื่องใกล้ตัว',
  },
  B1: {
    level: 'B1',
    name: 'Intermediate',
    thaiDesc: 'อ่านและสื่อสารเรื่องที่ซับซ้อนขึ้น',
    pillars: [
      'Longer texts',
      'Opinions and arguments',
      'Narrative comprehension',
      'Complex sentence patterns',
    ],
  },
  B2: {
    level: 'B2',
    name: 'Upper Intermediate',
    thaiDesc: 'เข้าใจภาษาในบริบทที่หลากหลาย',
    pillars: [
      'Abstract topics',
      'Critical reading',
      'Nuanced expressions',
      'Extended arguments',
    ],
  },
  C1: {
    level: 'C1',
    name: 'Advanced',
    thaiDesc: 'เข้าใจภาษาเชิงลึกและภาษาเชิงวิชาการ',
    pillars: [
      'Academic reading',
      'Literary analysis',
      'Advanced discourse',
      'Rhetorical structures',
    ],
  },
  C2: {
    level: 'C2',
    name: 'Proficiency',
    thaiDesc: 'ใช้ภาษาได้อย่างละเอียดและยืดหยุ่น',
    pillars: [
      'Complex literature',
      'Subtle implications',
      'Stylistic analysis',
      'Advanced interpretation',
    ],
  },
};
