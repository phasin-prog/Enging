import type {
  CEFRLevel,
  PlacementAttemptRecord,
  PlacementCategory,
  PlacementMode,
} from '../types';

export interface PlacementQuestion {
  id: string;
  targetLevel: CEFRLevel;
  category: PlacementCategory;
  prompt: string;
  promptTh: string;
  options: string[];
  answer: string;
  explanationTh: string;
}

export const PLACEMENT_CATEGORY_META: Record<
  PlacementCategory,
  { label: string; labelTh: string }
> = {
  grammar_trap: { label: 'Grammar Trap', labelTh: 'กับดักไวยากรณ์' },
  vocab_nuance: { label: 'Lexical Nuance', labelTh: 'ความละเอียดของศัพท์' },
  error_spot: { label: 'Error Spotting', labelTh: 'จับผิดโครงสร้าง' },
  collocation: { label: 'Collocation', labelTh: 'คำที่ใช้คู่กัน' },
  context_cloze: { label: 'Context Cloze', labelTh: 'ตีความจากบริบท' },
};

export const PLACEMENT_MODE_META: Record<
  PlacementMode,
  {
    title: string;
    subtitle: string;
    badge: string;
    timeLimitSec: number | null;
    description: string;
  }
> = {
  standard: {
    title: 'Brutal Diagnostic 48',
    subtitle: '48 ข้อ · สุ่มครบ A1–C2 (ไม่จำกัดเวลา)',
    badge: 'แนะนำ',
    timeLimitSec: null,
    description:
      'สุ่ม 48 ข้อจากคลัง 72 ข้อ (ระดับละ 8 ข้อ) คละลำดับแบบไม่บอก Target พร้อมตัวช่วย 50/50 และเดิมพันความมั่นใจ',
  },
  timed: {
    title: 'Blitz Timed 48',
    subtitle: '48 ข้อ · จับเวลา 25 วินาที/ข้อ',
    badge: 'โหดจับเวลา',
    timeLimitSec: 25,
    description:
      'วัดสัญชาตญาณภาษาอังกฤษแบบไร้เวลาลังเล หากหมดเวลา 25 วินาทีต่อข้อ ระบบจะตัดเป็นตอบผิดทันที',
  },
  hardcore: {
    title: 'Apex C1–C2 Torture 48',
    subtitle: '48 ข้อ · อัดแน่น B2–C2 และกับดักขั้นสูง',
    badge: 'สุดโหด',
    timeLimitSec: null,
    description:
      'สุ่มข้อสอบหนักไปทาง B2–C2 (32 ข้อ) ผสม A1–B1 (16 ข้อ) เพื่อทดสอบเพดานระดับ Band 7.5–9.0 โดยเฉพาะ',
  },
  adaptive: {
    title: 'Adaptive Boss Mode 48',
    subtitle: '48 ข้อ · ปรับระดับความยากตามฝีมือแบบเรียลไทม์',
    badge: 'CAT อัจฉริยะ',
    timeLimitSec: null,
    description:
      'เริ่มที่ B1 ตอบถูกติดกัน 2 ข้อระดับจะไต่ขึ้น (B1→B2→C1→C2) ตอบผิดจะลดระดับลงมาเช็กพื้นฐานอัตโนมัติ',
  },
  survival: {
    title: 'Sudden Death Survival',
    subtitle: 'สูงสุด 48 ข้อ · พลาดได้แค่ 3 หัวใจ (❤️❤️❤️)',
    badge: 'เอาชีวิตรอด',
    timeLimitSec: 25,
    description:
      'มีหัวใจ 3 ดวงและเวลา 25 วิ/ข้อ ตอบผิดหรือหมดเวลาเสีย 1 หัวใจ ครบ 3 ครั้งเกมจบทันที วัด High Score!',
  },
};

export const IELTS_BY_CEFR: Record<CEFRLevel, string> = {
  A1: 'IELTS ~2.0–3.0',
  A2: 'IELTS ~3.5–4.0',
  B1: 'IELTS ~4.5–5.5',
  B2: 'IELTS ~6.0–6.5',
  C1: 'IELTS ~7.0–8.0',
  C2: 'IELTS ~8.5–9.0',
};

export const PLACEMENT_QUESTIONS: PlacementQuestion[] = [
  // ================= A1 (12 questions) =================
  {
    id: 'pt-a1-1',
    targetLevel: 'A1',
    category: 'grammar_trap',
    prompt: 'She ___ to work by bus every morning.',
    promptTh: 'เลือกคำกริยาที่ถูกต้องในรูป Present Simple',
    options: ['go', 'goes', 'going', 'is go'],
    answer: 'goes',
    explanationTh: 'ประธานเอกพจน์บุรุษที่ 3 (She) ใน Present Simple ต้องเติม -es ที่คำกริยา go -> goes',
  },
  {
    id: 'pt-a1-2',
    targetLevel: 'A1',
    category: 'grammar_trap',
    prompt: 'Yesterday, I ___ a very interesting book.',
    promptTh: 'เลือกคำกริยารูปอดีต (Past Simple)',
    options: ['read', 'reading', 'reads', 'am read'],
    answer: 'read',
    explanationTh: 'Yesterday บอกอดีต รูปอดีตของ read คือ read (ออกเสียงว่า เรด)',
  },
  {
    id: 'pt-a1-3',
    targetLevel: 'A1',
    category: 'grammar_trap',
    prompt: 'There ___ two laptops and a notebook on my desk.',
    promptTh: 'เลือกกริยา to be ให้สอดคล้องกับคำนามที่ตามมา',
    options: ['is', 'are', 'be', 'has'],
    answer: 'are',
    explanationTh: 'คำนามตัวแรกหลัง There คือ two laptops (พหูพจน์) จึงใช้ There are',
  },
  {
    id: 'pt-a1-4',
    targetLevel: 'A1',
    category: 'error_spot',
    prompt: 'Which sentence is grammatically CORRECT?',
    promptTh: 'ข้อใดเขียนประโยคภาษาอังกฤษได้ถูกต้อง',
    options: [
      'He doesn’t like spicy food.',
      'He don’t likes spicy food.',
      'He doesn’t likes spicy food.',
      'He not like spicy food.',
    ],
    answer: 'He doesn’t like spicy food.',
    explanationTh: 'หลัง doesn’t ต้องใช้กริยาช่อง 1 ไม่เติม s (like)',
  },
  {
    id: 'pt-a1-5',
    targetLevel: 'A1',
    category: 'collocation',
    prompt: 'My sister usually ___ her homework before dinner.',
    promptTh: 'เลือกคำกริยาที่ใช้คู่กับ homework ได้ถูกต้อง',
    options: ['makes', 'does', 'takes', 'plays'],
    answer: 'does',
    explanationTh: 'สำนวนที่ถูกต้องคือ do homework ไม่ใช้ make homework',
  },
  {
    id: 'pt-a1-6',
    targetLevel: 'A1',
    category: 'grammar_trap',
    prompt: 'How ___ sugar do you want in your coffee?',
    promptTh: 'เลือกคำถามปริมาณให้เหมาะกับคำนามนับไม่ได้',
    options: ['many', 'much', 'few', 'number'],
    answer: 'much',
    explanationTh: 'sugar เป็นคำนามนับไม่ได้ ต้องใช้ How much (ไม่ใช่ How many)',
  },
  {
    id: 'pt-a1-7',
    targetLevel: 'A1',
    category: 'context_cloze',
    prompt: 'Look at those dark clouds! It ___ rain soon.',
    promptTh: 'เลือกโครงสร้างบอกอนาคตที่มีหลักฐานชัดเจนตรงหน้า',
    options: ['is going to', 'going to', 'will be', 'is go to'],
    answer: 'is going to',
    explanationTh: 'คาดการณ์อนาคตจากหลักฐานที่เห็นชัดเจน (เมฆดำ) ใช้ be going to + V.inf',
  },
  {
    id: 'pt-a1-8',
    targetLevel: 'A1',
    category: 'grammar_trap',
    prompt: 'Our English class starts ___ 9:00 a.m. ___ Mondays.',
    promptTh: 'เลือกคำบุพบทบอกเวลาและวันให้ถูกต้อง',
    options: ['at / on', 'on / at', 'in / on', 'at / in'],
    answer: 'at / on',
    explanationTh: 'ใช้ at กับเวลา (at 9:00 a.m.) และใช้ on กับวันในสัปดาห์ (on Mondays)',
  },
  {
    id: 'pt-a1-9',
    targetLevel: 'A1',
    category: 'vocab_nuance',
    prompt: 'I can’t buy that jacket because it is too ___.',
    promptTh: 'เลือกคำคุณศัพท์ที่สอดคล้องกับบริบท',
    options: ['expensive', 'cheap', 'heavy', 'crowded'],
    answer: 'expensive',
    explanationTh: 'ซื้อไม่ได้เพราะราคาแพงเกินไป ใช้ expensive',
  },
  {
    id: 'pt-a1-10',
    targetLevel: 'A1',
    category: 'error_spot',
    prompt: 'Choose the sentence with NO grammatical mistake:',
    promptTh: 'เลือกประโยคที่ไม่มีข้อผิดพลาดทางไวยากรณ์',
    options: [
      'Are you listening to music right now?',
      'Do you listening to music right now?',
      'Are you listen to music right now?',
      'You are listening music right now?',
    ],
    answer: 'Are you listening to music right now?',
    explanationTh: 'Present Continuous ใช้ Are + S + V-ing และ listen ต้องตามด้วย to เสมอ',
  },
  {
    id: 'pt-a1-11',
    targetLevel: 'A1',
    category: 'collocation',
    prompt: 'Excuse me, could you ___ me the way to the station?',
    promptTh: 'เลือกคำกริยาที่ใช้ขอให้คนบอกทางได้อย่างเป็นธรรมชาติ',
    options: ['say', 'tell', 'speak', 'talk'],
    answer: 'tell',
    explanationTh: 'tell someone the way (บอกทางใครสักคน) ใช้ tell + กรรมบุคคล + สิ่งที่บอก',
  },
  {
    id: 'pt-a1-12',
    targetLevel: 'A1',
    category: 'context_cloze',
    prompt: 'Tom is very hungry, ___ he didn’t eat breakfast.',
    promptTh: 'เลือกคำเชื่อมแสดงเหตุผล',
    options: ['because', 'but', 'so', 'or'],
    answer: 'because',
    explanationTh: 'ประโยคหลังเป็นสาเหตุของประโยคหน้า (หิว เพราะไม่ได้กินข้าวเช้า) ใช้ because',
  },

  // ================= A2 (12 questions) =================
  {
    id: 'pt-a2-1',
    targetLevel: 'A2',
    category: 'grammar_trap',
    prompt: 'I have lived in Bangkok ___ five years.',
    promptTh: 'เลือกคำบุพบทบอกระยะเวลาใน Present Perfect',
    options: ['since', 'for', 'during', 'from'],
    answer: 'for',
    explanationTh: 'ใช้ for กับช่วงเวลา (five years) และใช้ since กับจุดเริ่มต้นของเวลา',
  },
  {
    id: 'pt-a2-2',
    targetLevel: 'A2',
    category: 'grammar_trap',
    prompt: 'This coffee is ___ hot to drink right now.',
    promptTh: 'เลือกคำที่สื่อความหมายว่า "ร้อนเกินไปจนดื่มไม่ได้"',
    options: ['very', 'enough', 'too', 'so'],
    answer: 'too',
    explanationTh: 'โครงสร้าง too + adjective + to V. แปลว่า "...เกินกว่าที่จะ..."',
  },
  {
    id: 'pt-a2-3',
    targetLevel: 'A2',
    category: 'error_spot',
    prompt: 'Which sentence is grammatically CORRECT?',
    promptTh: 'เลือกประโยคเปรียบเทียบขั้นกว่าที่ถูกต้อง',
    options: [
      'This route is much faster than the old one.',
      'This route is more faster than the old one.',
      'This route is much fast than the old one.',
      'This route is fastest than the old one.',
    ],
    answer: 'This route is much faster than the old one.',
    explanationTh: 'fast เป็นคำพยางค์เดียว ขั้นกว่าใช้ faster (ไม่ใช้ more faster) และขยายด้วย much ได้',
  },
  {
    id: 'pt-a2-4',
    targetLevel: 'A2',
    category: 'grammar_trap',
    prompt: 'While I ___ home last night, I saw a stray cat.',
    promptTh: 'เลือก Tense สำหรับเหตุการณ์ที่กำลังดำเนินอยู่แล้วมีอีกเหตุการณ์แทรก',
    options: ['walked', 'was walking', 'am walking', 'have walked'],
    answer: 'was walking',
    explanationTh: 'เหตุการณ์ที่กำลังทำต่อเนื่องในอดีตใช้ Past Continuous (was walking)',
  },
  {
    id: 'pt-a2-5',
    targetLevel: 'A2',
    category: 'collocation',
    prompt: 'Don’t forget to ___ a photo when we reach the summit.',
    promptTh: 'เลือกคำกริยาที่ใช้คู่กับ photo ได้ถูกต้อง',
    options: ['make', 'do', 'take', 'catch'],
    answer: 'take',
    explanationTh: 'ถ่ายรูปในภาษาอังกฤษใช้ take a photo (ไม่ใช้ make/do)',
  },
  {
    id: 'pt-a2-6',
    targetLevel: 'A2',
    category: 'grammar_trap',
    prompt: 'You ___ wear a helmet when riding a motorbike; it’s the law.',
    promptTh: 'เลือก Modal Verb ที่แสดงข้อบังคับทางกฎหมาย',
    options: ['must', 'might', 'could', 'don’t have to'],
    answer: 'must',
    explanationTh: 'ข้อบังคับเด็ดขาดหรือกฎหมายใช้ must (ต้องทำ)',
  },
  {
    id: 'pt-a2-7',
    targetLevel: 'A2',
    category: 'context_cloze',
    prompt: 'I’m not sure where Ben is. He ___ be at the library.',
    promptTh: 'เลือก Modal Verb ที่แสดงความเป็นไปได้แบบไม่แน่ใจ',
    options: ['might', 'mustn’t', 'shouldn’t', 'has to'],
    answer: 'might',
    explanationTh: 'เมื่อไม่แน่ใจ (not sure) ใช้ might เพื่อบอกความเป็นไปได้',
  },
  {
    id: 'pt-a2-8',
    targetLevel: 'A2',
    category: 'error_spot',
    prompt: 'Which sentence uses the Present Perfect correctly?',
    promptTh: 'เลือกประโยค Present Perfect ที่ถูกต้อง',
    options: [
      'Have you ever been to Chiang Mai?',
      'Have you ever went to Chiang Mai?',
      'Did you ever been to Chiang Mai?',
      'Are you ever been to Chiang Mai?',
    ],
    answer: 'Have you ever been to Chiang Mai?',
    explanationTh: 'ถามประสบการณ์ชีวิตใช้ Have/Has + S + ever + V3 (been to)',
  },
  {
    id: 'pt-a2-9',
    targetLevel: 'A2',
    category: 'vocab_nuance',
    prompt: 'Could you ___ me your charger? Mine is broken.',
    promptTh: 'เลือกคำกริยาที่หมายถึง "ให้ยืม" ให้ถูกทิศทาง',
    options: ['borrow', 'lend', 'rent', 'owe'],
    answer: 'lend',
    explanationTh: 'lend = ให้คนอื่นยืม (lend me), ส่วน borrow = ขอยืมจากคนอื่น',
  },
  {
    id: 'pt-a2-10',
    targetLevel: 'A2',
    category: 'grammar_trap',
    prompt: 'I enjoy ___ podcasts while commuting to work.',
    promptTh: 'เลือกกริยาที่ตามหลัง enjoy ได้ถูกต้อง',
    options: ['listen to', 'listening to', 'to listen', 'listened to'],
    answer: 'listening to',
    explanationTh: 'คำกริยา enjoy ต้องตามด้วย Gerund (V-ing) เสมอ',
  },
  {
    id: 'pt-a2-11',
    targetLevel: 'A2',
    category: 'collocation',
    prompt: 'He promised to ___ his best in the final match.',
    promptTh: 'เลือกคำกริยาในสำนวน "ทำดีที่สุด"',
    options: ['make', 'try', 'do', 'give'],
    answer: 'do',
    explanationTh: 'สำนวนมาตรฐานคือ do one’s best (ทำอย่างสุดความสามารถ)',
  },
  {
    id: 'pt-a2-12',
    targetLevel: 'A2',
    category: 'context_cloze',
    prompt: 'The movie was so ___ that half the audience fell asleep.',
    promptTh: 'เลือกคำคุณศัพท์ -ing / -ed ให้ถูกความหมาย',
    options: ['bored', 'boring', 'bore', 'boringly'],
    answer: 'boring',
    explanationTh: 'คำคุณศัพท์ลงท้าย -ing (boring) ใช้อธิบายสิ่งที่ทำให้เกิดความรู้สึก (หนังน่าเบื่อ)',
  },

  // ================= B1 (12 questions) =================
  {
    id: 'pt-b1-1',
    targetLevel: 'B1',
    category: 'grammar_trap',
    prompt: 'If I had more free time, I ___ learn another language.',
    promptTh: 'ประโยคเงื่อนไขแบบสมมติในปัจจุบัน (Second Conditional)',
    options: ['will', 'would', 'can', 'am'],
    answer: 'would',
    explanationTh: 'Second Conditional: If + Past Simple, Subject + would + V.inf',
  },
  {
    id: 'pt-b1-2',
    targetLevel: 'B1',
    category: 'grammar_trap',
    prompt: 'The report ___ by the team before the meeting started.',
    promptTh: 'เลือกโครงสร้าง Passive Voice ในอดีตที่เกิดก่อนอีกเหตุการณ์',
    options: ['was finishing', 'had been finished', 'has finished', 'finished'],
    answer: 'had been finished',
    explanationTh: 'Past Perfect Passive (had been + V3) ใช้กับเหตุการณ์ที่ถูกทำเสร็จสมบูรณ์ก่อนอีกเหตุการณ์ในอดีต',
  },
  {
    id: 'pt-b1-3',
    targetLevel: 'B1',
    category: 'error_spot',
    prompt: 'Which sentence is grammatically CORRECT?',
    promptTh: 'เลือกประโยคที่ไม่มีข้อผิดพลาดเรื่อง Relative Clause',
    options: [
      'The woman whose bag was stolen called the police.',
      'The woman who her bag was stolen called the police.',
      'The woman which bag was stolen called the police.',
      'The woman whom bag was stolen called the police.',
    ],
    answer: 'The woman whose bag was stolen called the police.',
    explanationTh: 'แสดงความเป็นเจ้าของใน Relative Clause ต้องใช้ whose + noun',
  },
  {
    id: 'pt-b1-4',
    targetLevel: 'B1',
    category: 'grammar_trap',
    prompt: 'She has lived in London for years, so she is used to ___ in heavy rain.',
    promptTh: 'ระวังกับดักระหว่าง used to + V.inf กับ be used to + V-ing',
    options: ['walk', 'walking', 'walked', 'be walking'],
    answer: 'walking',
    explanationTh: 'be used to (เคยชินกับ) to เป็นบุพบท จึงต้องตามด้วย V-ing หรือคำนาม',
  },
  {
    id: 'pt-b1-5',
    targetLevel: 'B1',
    category: 'collocation',
    prompt: 'The company plans to ___ a survey on customer satisfaction.',
    promptTh: 'เลือกคำกริยาที่ใช้คู่กับ survey ได้เป็นธรรมชาติ',
    options: ['conduct', 'invent', 'assist', 'insist'],
    answer: 'conduct',
    explanationTh: 'conduct a survey / conduct research เป็น Collocation มาตรฐานสำหรับทำการสำรวจหรือวิจัย',
  },
  {
    id: 'pt-b1-6',
    targetLevel: 'B1',
    category: 'vocab_nuance',
    prompt: 'We had to ___ the outdoor concert due to the severe storm.',
    promptTh: 'เลือก Phrasal Verb ที่หมายถึง "ยกเลิก"',
    options: ['put off', 'call off', 'turn down', 'give away'],
    answer: 'call off',
    explanationTh: 'call off = ยกเลิก (cancel), ส่วน put off = เลื่อนออกไป (postpone)',
  },
  {
    id: 'pt-b1-7',
    targetLevel: 'B1',
    category: 'context_cloze',
    prompt: '___ I studied hard for the exam, I still found the essay section challenging.',
    promptTh: 'เลือกคำเชื่อมแสดงความขัดแย้งที่วางหน้าประโยคสมบูรณ์ได้',
    options: ['Although', 'Despite', 'However', 'In spite of'],
    answer: 'Although',
    explanationTh: 'Although ตามด้วยอนุประโยค (S + V), ส่วน Despite / In spite of ตามด้วยคำนาม/V-ing',
  },
  {
    id: 'pt-b1-8',
    targetLevel: 'B1',
    category: 'grammar_trap',
    prompt: 'Neither the manager nor the employees ___ aware of the policy change.',
    promptTh: 'เลือกกริยาให้สอดคล้องกับประธานแบบ Neither...nor',
    options: ['was', 'were', 'is', 'has been'],
    answer: 'were',
    explanationTh: 'ในโครงสร้าง Neither A nor B กริยาจะผันตามประธานตัวที่ใกล้ที่สุด (employees = พหูพจน์ -> were)',
  },
  {
    id: 'pt-b1-9',
    targetLevel: 'B1',
    category: 'error_spot',
    prompt: 'Choose the sentence that uses Reported Speech accurately:',
    promptTh: 'เลือกประโยคเล่าคำพูด (Reported Speech) ที่ถูกต้อง',
    options: [
      'He asked me where I had bought that watch.',
      'He asked me where had I bought that watch.',
      'He asked me where did I buy that watch.',
      'He asked me where I buy that watch yesterday.',
    ],
    answer: 'He asked me where I had bought that watch.',
    explanationTh: 'ใน Indirect Question ต้องเรียงแบบประโยคบอกเล่า (S + V) และถอย Tense เป็น Past Perfect',
  },
  {
    id: 'pt-b1-10',
    targetLevel: 'B1',
    category: 'vocab_nuance',
    prompt: 'The instructions were so ___ that nobody knew how to assemble the desk.',
    promptTh: 'เลือกคำคุณศัพท์ที่หมายถึง "คลุมเครือ ไม่ชัดเจน"',
    options: ['ambiguous', 'vivid', 'punctual', 'generous'],
    answer: 'ambiguous',
    explanationTh: 'ambiguous = คลุมเครือ ตีความได้หลายทาง ไม่ชัดเจน',
  },
  {
    id: 'pt-b1-11',
    targetLevel: 'B1',
    category: 'grammar_trap',
    prompt: 'By this time next month, we ___ all the renovation work.',
    promptTh: 'เลือก Tense สำหรับเหตุการณ์ที่จะเสร็จสิ้นก่อนจุดเวลาหนึ่งในอนาคต',
    options: ['will finish', 'will have finished', 'are finishing', 'finished'],
    answer: 'will have finished',
    explanationTh: 'By + เวลาในอนาคต ใช้คู่กับ Future Perfect (will have + V3)',
  },
  {
    id: 'pt-b1-12',
    targetLevel: 'B1',
    category: 'collocation',
    prompt: 'You should ___ advantage of the free workshops offered by the university.',
    promptTh: 'เลือกกริยาในสำนวน "ใช้ประโยชน์จาก..."',
    options: ['make', 'take', 'get', 'do'],
    answer: 'take',
    explanationTh: 'สำนวนที่ถูกต้องคือ take advantage of (ใช้ประโยชน์จาก / ฉวยโอกาสจาก)',
  },

  // ================= B2 (12 questions) =================
  {
    id: 'pt-b2-1',
    targetLevel: 'B2',
    category: 'grammar_trap',
    prompt: 'Despite ___ exhausted, she continued working until midnight.',
    promptTh: 'เลือกโครงสร้างที่ตามหลัง Despite ได้ถูกต้อง',
    options: ['she was', 'of being', 'being', 'to be'],
    answer: 'being',
    explanationTh: 'Despite ตามด้วยคำนามหรือ Gerund (V-ing) เท่านั้น ไม่ใช้ despite of หรือตามด้วยประโยคตรงๆ',
  },
  {
    id: 'pt-b2-2',
    targetLevel: 'B2',
    category: 'grammar_trap',
    prompt: 'Not only ___ the deadline, but he also improved the overall quality.',
    promptTh: 'เลือกโครงสร้าง Inversion หลัง Not only',
    options: ['he met', 'did he meet', 'he did meet', 'met he'],
    answer: 'did he meet',
    explanationTh: 'เมื่อวาง Not only ไว้ต้นประโยค ต้องกลับกริยาช่วยมาหน้าประธาน (Inversion): Not only + did + S + V.inf',
  },
  {
    id: 'pt-b2-3',
    targetLevel: 'B2',
    category: 'error_spot',
    prompt: 'Which sentence is grammatically CORRECT?',
    promptTh: 'จับผิดโครงสร้าง Participle Clause และ Dangling Modifier',
    options: [
      'Having finished the audit, the accountant submitted the report.',
      'Having finished the audit, the report was submitted immediately.',
      'Finished the audit, the accountant submitted the report.',
      'Having finish the audit, the accountant submitted the report.',
    ],
    answer: 'Having finished the audit, the accountant submitted the report.',
    explanationTh: 'ประธานของอนุประโยคหลักต้องเป็นผู้กระทำใน Participle Clause ด้วย (the accountant เป็นคนทำ audit ไม่ใช่ the report)',
  },
  {
    id: 'pt-b2-4',
    targetLevel: 'B2',
    category: 'grammar_trap',
    prompt: 'It’s high time the city council ___ the drainage system before the monsoon.',
    promptTh: 'เลือกกริยาในโครงสร้าง It’s high time...',
    options: ['upgrades', 'upgraded', 'will upgrade', 'has upgraded'],
    answer: 'upgraded',
    explanationTh: 'It’s (high) time + S + V2 (Past Subjunctive) ใช้บอกสิ่งที่ควรทำตั้งนานแล้วแต่ยังไม่ทำ',
  },
  {
    id: 'pt-b2-5',
    targetLevel: 'B2',
    category: 'vocab_nuance',
    prompt: 'The CEO’s remarks were widely seen as a ___ attempt to shift the blame.',
    promptTh: 'เลือกคำคุณศัพท์ที่หมายถึง "โจ่งแจ้ง/เห็นได้ชัดในทางลบ"',
    options: ['blatant', 'subtle', 'benign', 'lucid'],
    answer: 'blatant',
    explanationTh: 'blatant = โจ่งแจ้ง หน้าด้าน ไม่ปิดบัง (มักใช้กับความผิดหรือการโกหก)',
  },
  {
    id: 'pt-b2-6',
    targetLevel: 'B2',
    category: 'collocation',
    prompt: 'The new regulations could ___ a serious threat to small local businesses.',
    promptTh: 'เลือกกริยาที่ใช้คู่กับ a threat ได้ตรงระดับภาษาทางการ',
    options: ['pose', 'do', 'occur', 'arrive'],
    answer: 'pose',
    explanationTh: 'pose a threat / pose a risk / pose a challenge เป็น Collocation มาตรฐานระดับ B2+',
  },
  {
    id: 'pt-b2-7',
    targetLevel: 'B2',
    category: 'grammar_trap',
    prompt: 'Scarcely ___ the office when the fire alarm went off.',
    promptTh: 'เลือกโครงสร้าง Inversion ของ Scarcely ... when ...',
    options: ['I had entered', 'had I entered', 'did I entered', 'I entered'],
    answer: 'had I entered',
    explanationTh: 'Scarcely + had + S + V3 ... when + S + V2 (Past Perfect Inversion)',
  },
  {
    id: 'pt-b2-8',
    targetLevel: 'B2',
    category: 'context_cloze',
    prompt: 'The committee reached a ___ decision; not a single member disagreed.',
    promptTh: 'เลือกคำศัพท์ที่แปลว่า "เป็นเอกฉันท์"',
    options: ['unanimous', 'tentative', 'partial', 'reluctant'],
    answer: 'unanimous',
    explanationTh: 'unanimous = เป็นเอกฉันท์ (ทุกคนเห็นพ้องต้องกัน 100%)',
  },
  {
    id: 'pt-b2-9',
    targetLevel: 'B2',
    category: 'error_spot',
    prompt: 'Select the sentence with NO grammatical error:',
    promptTh: 'เลือกประโยคที่ถูกต้องสมบูรณ์ 100%',
    options: [
      'I regret to inform you that your application was unsuccessful.',
      'I regret informing you that your application was unsuccessful.',
      'I regret to inform you what your application was unsuccessful.',
      'I am regretting to inform you that your application was unsuccessful.',
    ],
    answer: 'I regret to inform you that your application was unsuccessful.',
    explanationTh: 'regret + to V.inf ใช้เวลาแจ้งข่าวร้ายอย่างสุภาพ (เสียใจที่จะต้องแจ้งว่า...) ส่วน regret + V-ing คือเสียใจต่อสิ่งที่ทำไปแล้ว',
  },
  {
    id: 'pt-b2-10',
    targetLevel: 'B2',
    category: 'vocab_nuance',
    prompt: 'Her explanation helped ___ the confusion surrounding the new tax rules.',
    promptTh: 'เลือกคำกริยาที่หมายถึง "ขจัด/ทำให้ความสับสนหมดไป"',
    options: ['dispel', 'compel', 'repel', 'propel'],
    answer: 'dispel',
    explanationTh: 'dispel confusion/doubts/myths = ขจัดความสับสน/ข้อสงสัย/ความเชื่อผิดๆ',
  },
  {
    id: 'pt-b2-11',
    targetLevel: 'B2',
    category: 'grammar_trap',
    prompt: 'If she had taken the earlier train, she ___ here with us right now.',
    promptTh: 'เลือกโครงสร้าง Mixed Conditional (อดีตส่งผลถึงปัจจุบัน)',
    options: ['would be', 'would have been', 'will be', 'had been'],
    answer: 'would be',
    explanationTh: 'Mixed Conditional: เงื่อนไขอดีต (had + V3) ส่งผลถึงปัจจุบัน (right now) จึงใช้ would + V.inf (would be)',
  },
  {
    id: 'pt-b2-12',
    targetLevel: 'B2',
    category: 'collocation',
    prompt: 'The two studies arrived at ___ different conclusions despite using the same dataset.',
    promptTh: 'เลือก Adverb ที่ขยาย different ได้สละสลวยและเป็นธรรมชาติ',
    options: ['radically', 'heavily', 'strictly', 'closely'],
    answer: 'radically',
    explanationTh: 'radically different / fundamentally different เป็น Collocation ระดับวิชาการที่แปลว่าแตกต่างกันอย่างสิ้นเชิง',
  },

  // ================= C1 (12 questions) =================
  {
    id: 'pt-c1-1',
    targetLevel: 'C1',
    category: 'context_cloze',
    prompt: 'The author’s argument is compelling, ___ it relies heavily on anecdotal evidence.',
    promptTh: 'เลือกคำเชื่อมที่แสดงความขัดแย้งเชิงวิชาการได้อย่างสละสลวย',
    options: ['albeit', 'whereas', 'notwithstanding', 'inasmuch as'],
    answer: 'albeit',
    explanationTh: 'albeit (แม้ว่า) สามารถเชื่อมข้อจำกัดของคำกล่าวก่อนหน้าได้อย่างสละสลวย',
  },
  {
    id: 'pt-c1-2',
    targetLevel: 'C1',
    category: 'grammar_trap',
    prompt: 'Had the committee ___ the warning signs earlier, the crisis might have been averted.',
    promptTh: 'เลือกโครงสร้าง Third Conditional แบบละ If',
    options: ['heeded', 'been heeding', 'to heed', 'heeding'],
    answer: 'heeded',
    explanationTh: 'Inversion of Third Conditional: Had + Subject + V3 (Past Participle)',
  },
  {
    id: 'pt-c1-3',
    targetLevel: 'C1',
    category: 'grammar_trap',
    prompt: 'The board insisted that the chief auditor ___ present at every closed-door session.',
    promptTh: 'เลือกโครงสร้าง Mandative Subjunctive หลัง insisted that',
    options: ['be', 'is', 'was', 'would be'],
    answer: 'be',
    explanationTh: 'หลังกริยาแสดงข้อเรียกร้อง/คำสั่ง (insist, demand, recommend + that) ใช้ Mandative Subjunctive คือ V.inf (be) ไม่ผัน',
  },
  {
    id: 'pt-c1-4',
    targetLevel: 'C1',
    category: 'error_spot',
    prompt: 'Which sentence is grammatically and stylistically CORRECT?',
    promptTh: 'จับผิดโครงสร้าง Inversion และ Preposition ที่มักใช้ผิดแม้ในระดับสูง',
    options: [
      'Little did the researchers realize how flawed the baseline data was.',
      'Little the researchers realized how flawed the baseline data was.',
      'Little did the researchers realized how flawed the baseline data was.',
      'Rarely the researchers had seen such anomalous readings.',
    ],
    answer: 'Little did the researchers realize how flawed the baseline data was.',
    explanationTh: 'เมื่อนำคำปฏิเสธ/กึ่งปฏิเสธ (Little, Rarely, Seldom) ไว้ต้นประโยค ต้องใช้ Inversion: Little + did + S + V.inf',
  },
  {
    id: 'pt-c1-5',
    targetLevel: 'C1',
    category: 'vocab_nuance',
    prompt: 'Rather than addressing the core issue, the spokesperson offered a ___ apology.',
    promptTh: 'เลือกคำคุณศัพท์ที่สื่อถึงการทำพอเป็นพิธี ไม่ได้จริงใจนัก',
    options: ['perfunctory', 'scrupulous', 'vehement', 'fastidious'],
    answer: 'perfunctory',
    explanationTh: 'perfunctory = ทำพอเป็นพิธี ขอไปที ไร้ความใส่ใจ (ตรงข้ามกับ scrupulous = ละเอียดรอบคอบ)',
  },
  {
    id: 'pt-c1-6',
    targetLevel: 'C1',
    category: 'collocation',
    prompt: 'Public trust in the institution was severely ___ by the leaked correspondence.',
    promptTh: 'เลือกกริยาที่เข้าคู่กับ public trust ในความหมาย "กัดกร่อน/บั่นทอนลงทีละน้อย"',
    options: ['eroded', 'abolished', 'evaded', 'inflicted'],
    answer: 'eroded',
    explanationTh: 'erode trust / erode confidence เป็น Collocation มาตรฐานระดับสูง (บั่นทอนความเชื่อมั่น)',
  },
  {
    id: 'pt-c1-7',
    targetLevel: 'C1',
    category: 'grammar_trap',
    prompt: '___, the startup managed to secure Series B funding within six months.',
    promptTh: 'เลือกโครงสร้าง Inversion/Fronted Adverbial ที่ถูกต้อง',
    options: [
      'Unlikely though it seemed',
      'Despite it seemed unlikely',
      'However unlikely did it seem',
      'Although seeming unlikely it was',
    ],
    answer: 'Unlikely though it seemed',
    explanationTh: 'โครงสร้าง Adjective + as/though + S + V ใช้แสดงความขัดแย้งอย่างเป็นทางการ (= Even though it seemed unlikely)',
  },
  {
    id: 'pt-c1-8',
    targetLevel: 'C1',
    category: 'context_cloze',
    prompt: 'The historian’s account is ___; it neither glorifies the regime nor demonizes its critics.',
    promptTh: 'เลือกคำศัพท์ที่หมายถึง "เป็นกลาง ปราศจากอคติ"',
    options: ['dispassionate', 'partisan', 'incendiary', 'dogmatic'],
    answer: 'dispassionate',
    explanationTh: 'dispassionate = วางตัวเป็นกลาง วิเคราะห์ด้วยเหตุผลไม่อิงอารมณ์หรืออคติ (ระวังอย่าสับสนกับ passionate)',
  },
  {
    id: 'pt-c1-9',
    targetLevel: 'C1',
    category: 'collocation',
    prompt: 'The new legislation is designed to ___ the gap between urban and rural healthcare.',
    promptTh: 'เลือกกริยาที่ใช้คู่กับ the gap ในความหมาย "ลดช่องว่าง/เชื่อมรอยต่อ"',
    options: ['bridge', 'mend', 'cure', 'sever'],
    answer: 'bridge',
    explanationTh: 'bridge the gap / bridge the divide เป็น Collocation มาตรฐานสำหรับลดช่องว่าง',
  },
  {
    id: 'pt-c1-10',
    targetLevel: 'C1',
    category: 'error_spot',
    prompt: 'Which sentence uses the preposition and relative pronoun CORRECTLY?',
    promptTh: 'เลือกประโยค Formal Relative Clause ที่ถูกต้อง',
    options: [
      'The premises on which the theory rests have been challenged.',
      'The premises which the theory rests have been challenged.',
      'The premises on that the theory rests have been challenged.',
      'The premises where the theory rests on have been challenged.',
    ],
    answer: 'The premises on which the theory rests have been challenged.',
    explanationTh: 'กริยา rest on ใช้คู่กับ on which ได้ (ห้ามใช้ on that และห้ามใช้ where ... on ซ้ำซ้อน)',
  },
  {
    id: 'pt-c1-11',
    targetLevel: 'C1',
    category: 'vocab_nuance',
    prompt: 'While initially skeptical, the reviewers eventually ___ to the author’s unconventional methodology.',
    promptTh: 'เลือกคำกริยาที่หมายถึง "ยอมรับ/เห็นคล้อยตามในที่สุด"',
    options: ['warmed', 'succumbed', 'defected', 'reverted'],
    answer: 'warmed',
    explanationTh: 'warm to (an idea/person) = ค่อยๆ เปิดใจยอมรับหรือชอบมากขึ้นหลังจากเคยลังเล',
  },
  {
    id: 'pt-c1-12',
    targetLevel: 'C1',
    category: 'grammar_trap',
    prompt: 'Were the central bank ___ interest rates abruptly, bond yields would surge.',
    promptTh: 'เลือกโครงสร้าง Inversion of Second Conditional (Were + S + to V)',
    options: ['to raise', 'raising', 'raised', 'raise'],
    answer: 'to raise',
    explanationTh: 'Inversion ของ Second Conditional ใช้ Were + Subject + to + V.inf',
  },

  // ================= C2 (12 questions) =================
  {
    id: 'pt-c2-1',
    targetLevel: 'C2',
    category: 'vocab_nuance',
    prompt: 'His seemingly effortless prose belies the ___ revision each sentence underwent.',
    promptTh: 'เลือกคำศัพท์ระดับสูงที่เหมาะกับบริบทการเขียนที่ผ่านการขัดเกลาอย่างละเอียด',
    options: ['assiduous', 'perfunctory', 'ephemeral', 'cacophonous'],
    answer: 'assiduous',
    explanationTh: 'assiduous หมายถึง อุตสาหะ พิถีพิถัน และใส่ใจในรายละเอียดอย่างยิ่ง (perfunctory = ทำพอเป็นพิธี)',
  },
  {
    id: 'pt-c2-2',
    targetLevel: 'C2',
    category: 'context_cloze',
    prompt: 'The treatise offers a nuanced critique, ___ the binary assumptions of earlier scholars.',
    promptTh: 'เลือกกริยาขยาย (Participle) ที่สื่อถึงการหลีกเลี่ยงหรือก้าวข้ามกรอบคิดเดิม',
    options: ['eschewing', 'espousing', 'reifying', 'conflating'],
    answer: 'eschewing',
    explanationTh: 'eschew หมายถึง หลีกเลี่ยงหรือปฏิเสธไม่ใช้ (กรอบคิดแบบแบ่งขั้ว) โดยตั้งใจ',
  },
  {
    id: 'pt-c2-3',
    targetLevel: 'C2',
    category: 'grammar_trap',
    prompt: '___, the treaty would have collapsed before the ink had even dried.',
    promptTh: 'เลือกโครงสร้าง Conditional Inversion ระดับสูงที่ละ If it had not been for',
    options: [
      'But for the envoy’s timely intervention',
      'Had it been for the envoy’s timely intervention',
      'Unless the envoy’s timely intervention',
      'Without the envoy intervened timely',
    ],
    answer: 'But for the envoy’s timely intervention',
    explanationTh: 'But for + Noun Phrase = If it had not been for + Noun Phrase (หากปราศจาก...)',
  },
  {
    id: 'pt-c2-4',
    targetLevel: 'C2',
    category: 'vocab_nuance',
    prompt: 'Critics noted that the memoir was less a candid confession than an exercise in ___ self-mythologizing.',
    promptTh: 'เลือกคำคุณศัพท์ที่หมายถึง "จงใจคำนวณ/เสแสร้งเพื่อผลประโยชน์"',
    options: ['tendentious', 'artless', 'guileless', 'fortuitous'],
    answer: 'tendentious',
    explanationTh: 'tendentious = มีวาระแอบแฝง จงใจชี้นำเพื่อสนับสนุนมุมมองฝ่ายตน (ส่วน artless/guileless = ไร้เดียงสา จริงใจ)',
  },
  {
    id: 'pt-c2-5',
    targetLevel: 'C2',
    category: 'error_spot',
    prompt: 'Which sentence demonstrates FLAWLESS C2 syntax and punctuation?',
    promptTh: 'เลือกประโยคที่มีโครงสร้างไวยากรณ์และเครื่องหมายวรรคตอนสมบูรณ์แบบที่สุด',
    options: [
      'So entrenched was the orthodoxy that any dissent, however cogently argued, was dismissed out of hand.',
      'So entrenched the orthodoxy was that any dissent, however cogently argued, was dismissed out of hand.',
      'Such entrenched was the orthodoxy that any dissent, however cogently argued, was dismissed out of hand.',
      'So entrenched was the orthodoxy, therefore any dissent was dismissed out of hand.',
    ],
    answer: 'So entrenched was the orthodoxy that any dissent, however cogently argued, was dismissed out of hand.',
    explanationTh: 'So + Adj + V + S + that ... เป็นโครงสร้าง Inversion ระดับ C2 ที่ถูกต้อง (ห้ามใช้ Such + Adj และห้ามเชื่อมด้วย comma + therefore)',
  },
  {
    id: 'pt-c2-6',
    targetLevel: 'C2',
    category: 'collocation',
    prompt: 'The empirical findings ___ a stark contrast to the optimistic projections issued in January.',
    promptTh: 'เลือกกริยาที่ใช้คู่กับ a stark contrast ได้ตรงตามสำนวนเจ้าของภาษา',
    options: ['stand in', 'make into', 'fall under', 'lie against'],
    answer: 'stand in',
    explanationTh: 'stand in stark contrast to = ตัดกันอย่างสิ้นเชิงกับ...',
  },
  {
    id: 'pt-c2-7',
    targetLevel: 'C2',
    category: 'vocab_nuance',
    prompt: 'What began as a minor procedural dispute soon ___ into a full-blown constitutional crisis.',
    promptTh: 'เลือกคำกริยาที่หมายถึง "ลุกลาม/ขยายตัวจากสิ่งหนึ่งกลายเป็นอีกสิ่งหนึ่งที่ใหญ่กว่า"',
    options: ['metastasized', 'attenuated', 'ameliorated', 'vouchsafed'],
    answer: 'metastasized',
    explanationTh: 'metastasize (เปรียบเปรย) = ลุกลามบานปลายอย่างรวดเร็วและอันตราย (ส่วน attenuate/ameliorate = ทำให้เบาลง/ดีขึ้น)',
  },
  {
    id: 'pt-c2-8',
    targetLevel: 'C2',
    category: 'context_cloze',
    prompt: 'Far from being ___, the philosopher’s late essays exhibit a striking willingness to revise his own axioms.',
    promptTh: 'เลือกคำคุณศัพท์ที่ตรงข้ามกับ "เต็มใจทบทวนความเชื่อเดิมของตนเอง"',
    options: ['doctrinaire', 'eclectic', 'malleable', 'perspicacious'],
    answer: 'doctrinaire',
    explanationTh: 'doctrinaire = ยึดมั่นถือมั่นในหลักการอย่างแข็งทื่อไม่ยอมปรับเปลี่ยน',
  },
  {
    id: 'pt-c2-9',
    targetLevel: 'C2',
    category: 'grammar_trap',
    prompt: 'Be that ___, we cannot afford to extrapolate universal laws from a sample of twelve.',
    promptTh: 'เลือกสำนวน Subjunctive คงรูปที่หมายถึง "ถึงกระนั้นก็ตาม"',
    options: ['as it may', 'as it might be', 'how it may', 'what it is'],
    answer: 'as it may',
    explanationTh: 'Be that as it may เป็นสำนวนคงรูป (Fixed Subjunctive) หมายถึง ถึงอย่างนั้นก็ตาม / แม้จะเป็นเช่นนั้น',
  },
  {
    id: 'pt-c2-10',
    targetLevel: 'C2',
    category: 'collocation',
    prompt: 'The biographer resists the temptation to ___ contemporary moral standards onto nineteenth-century figures.',
    promptTh: 'เลือกกริยาที่เข้าคู่กับ standards ... onto ... (ยัดเยียด/ฉายภาพมาตรฐานยุคหนึ่งไปสู่อีกยุค)',
    options: ['retroject', 'abrogate', 'exculpate', 'circumscribe'],
    answer: 'retroject',
    explanationTh: 'retroject (standards/values) onto the past = นำกรอบคิดปัจจุบันไปตัดสินย้อนหลัง (Presentism)',
  },
  {
    id: 'pt-c2-11',
    targetLevel: 'C2',
    category: 'error_spot',
    prompt: 'Identify the ONLY sentence free of usage or register errors:',
    promptTh: 'เลือกประโยคที่ใช้คำศัพท์และไวยากรณ์ได้แม่นยำไร้ที่ติ',
    options: [
      'The policy’s unintended consequences have effectively vitiated its original humanitarian intent.',
      'The policy’s unintended consequences have effectively mitigated its original humanitarian intent.',
      'The policy’s unintended consequences have effectively corroborated its original humanitarian intent.',
      'The policy’s unintended consequences have effectively vindicated its original humanitarian intent.',
    ],
    answer: 'The policy’s unintended consequences have effectively vitiated its original humanitarian intent.',
    explanationTh: 'vitiate = ทำให้เสื่อมประสิทธิภาพหรือทำลายเจตนารมณ์เดิมจนเสียไป (mitigate = บรรเทาผลร้าย, corroborate/vindicate = ยืนยัน/พิสูจน์ว่าถูก)',
  },
  {
    id: 'pt-c2-12',
    targetLevel: 'C2',
    category: 'context_cloze',
    prompt: 'Her prose achieves a rare ___: every clause carries weight, yet nothing feels labored.',
    promptTh: 'เลือกคำนามที่สื่อถึง "ความกระชับคมคายแต่เปี่ยมความหมาย"',
    options: ['economy', 'prolixity', 'redundancy', 'grandiloquence'],
    answer: 'economy',
    explanationTh: 'economy (of language/style) = การใช้ถ้อยคำอย่างประหยัด กระชับ คมคาย ไม่เยิ่นเย้อ (prolixity/grandiloquence = เยิ่นเย้อ/โอ้อวด)',
  },
];

export function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const MODE_QUOTAS: Record<PlacementMode, Record<CEFRLevel, number>> = {
  standard: { A1: 8, A2: 8, B1: 8, B2: 8, C1: 8, C2: 8 },
  timed: { A1: 8, A2: 8, B1: 8, B2: 8, C1: 8, C2: 8 },
  hardcore: { A1: 4, A2: 4, B1: 8, B2: 10, C1: 11, C2: 11 },
  adaptive: { A1: 8, A2: 8, B1: 8, B2: 8, C1: 8, C2: 8 },
  survival: { A1: 8, A2: 8, B1: 8, B2: 8, C1: 8, C2: 8 },
};

export function pickAdaptiveQuestion(
  targetLevel: CEFRLevel,
  usedIds: Set<string>
): PlacementQuestion | null {
  const exactPool = shuffleArray(
    PLACEMENT_QUESTIONS.filter(
      (q) => q.targetLevel === targetLevel && !usedIds.has(q.id)
    )
  );
  if (exactPool.length > 0) {
    const q = exactPool[0];
    return { ...q, options: shuffleArray(q.options) };
  }
  const fallbackPool = shuffleArray(
    PLACEMENT_QUESTIONS.filter((q) => !usedIds.has(q.id))
  );
  if (fallbackPool.length > 0) {
    const q = fallbackPool[0];
    return { ...q, options: shuffleArray(q.options) };
  }
  return null;
}

export function buildCategoryDrill(
  category: PlacementCategory,
  count = 10
): PlacementQuestion[] {
  const pool = shuffleArray(
    PLACEMENT_QUESTIONS.filter((q) => q.category === category)
  );
  return pool.slice(0, count).map((q) => ({
    ...q,
    options: shuffleArray(q.options),
  }));
}

export function buildPlacementExam(mode: PlacementMode): PlacementQuestion[] {
  const quotas = MODE_QUOTAS[mode];
  const levels: CEFRLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  const selected: PlacementQuestion[] = [];

  for (const lvl of levels) {
    const pool = shuffleArray(
      PLACEMENT_QUESTIONS.filter((q) => q.targetLevel === lvl)
    );
    selected.push(...pool.slice(0, quotas[lvl]));
  }

  return shuffleArray(selected).map((q) => ({
    ...q,
    options: shuffleArray(q.options),
  }));
}

export interface PlacementAnswerEntry {
  questionId: string;
  selected: string;
  isCorrect: boolean;
  confidence: 'confident' | 'guess';
  timedOut: boolean;
}

export function evaluatePlacementResult(
  questions: PlacementQuestion[],
  answers: Record<string, PlacementAnswerEntry>,
  mode: PlacementMode,
  durationSeconds: number,
  maxStreak: number,
  lifelinesUsed: number
): PlacementAttemptRecord {
  const levels: CEFRLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  const levelBreakdown: Record<CEFRLevel, { correct: number; total: number }> = {
    A1: { correct: 0, total: 0 },
    A2: { correct: 0, total: 0 },
    B1: { correct: 0, total: 0 },
    B2: { correct: 0, total: 0 },
    C1: { correct: 0, total: 0 },
    C2: { correct: 0, total: 0 },
  };

  const categoryBreakdown: Record<
    PlacementCategory,
    { correct: number; total: number }
  > = {
    grammar_trap: { correct: 0, total: 0 },
    vocab_nuance: { correct: 0, total: 0 },
    error_spot: { correct: 0, total: 0 },
    collocation: { correct: 0, total: 0 },
    context_cloze: { correct: 0, total: 0 },
  };

  let correctCount = 0;
  let highConfidenceErrors = 0;

  for (const q of questions) {
    const entry = answers[q.id];
    const ok = Boolean(entry?.isCorrect);
    levelBreakdown[q.targetLevel].total += 1;
    categoryBreakdown[q.category].total += 1;
    if (ok) {
      correctCount += 1;
      levelBreakdown[q.targetLevel].correct += 1;
      categoryBreakdown[q.category].correct += 1;
    } else if (entry?.confidence === 'confident') {
      highConfidenceErrors += 1;
    }
  }

  // Strict progressive CEFR estimation:
  // Require >= 62.5% (e.g. 5/8) on a level to advance through it,
  // with a 1-level grace if strong upper-level accuracy compensates.
  let estimatedLevel: CEFRLevel = 'A1';
  for (const lvl of levels) {
    const { correct, total } = levelBreakdown[lvl];
    const ratio = total > 0 ? correct / total : 0;
    if (ratio >= 0.625) {
      estimatedLevel = lvl;
    } else {
      break;
    }
  }

  const accuracyPercent =
    questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;

  return {
    id: `pt-${Date.now()}`,
    completedAt: new Date().toISOString(),
    mode,
    estimatedLevel,
    ieltsEstimate: IELTS_BY_CEFR[estimatedLevel],
    totalQuestions: questions.length,
    correctCount,
    accuracyPercent,
    durationSeconds,
    maxStreak,
    highConfidenceErrors,
    lifelinesUsed,
    levelBreakdown,
    categoryBreakdown,
  };
}
