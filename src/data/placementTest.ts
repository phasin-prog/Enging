import type { CEFRLevel } from '../types';

export interface PlacementQuestion {
  id: string;
  targetLevel: CEFRLevel;
  prompt: string;
  promptTh: string;
  options: string[];
  answer: string;
  explanationTh: string;
}

export const PLACEMENT_QUESTIONS: PlacementQuestion[] = [
  {
    id: 'pt-1',
    targetLevel: 'A1',
    prompt: 'She ___ to work by bus every morning.',
    promptTh: 'เลือกคำกริยาที่ถูกต้องในรูป Present Simple',
    options: ['go', 'goes', 'going', 'is go'],
    answer: 'goes',
    explanationTh: 'ประธานเอกพจน์บุรุษที่ 3 (She) ใน Present Simple ต้องเติม -es ที่คำกริยา go -> goes',
  },
  {
    id: 'pt-2',
    targetLevel: 'A1',
    prompt: 'Yesterday, I ___ a very interesting book.',
    promptTh: 'เลือกคำกริยารูปอดีต (Past Simple)',
    options: ['read', 'reading', 'reads', 'am read'],
    answer: 'read',
    explanationTh: 'Yesterday บอกอดีต รูปอดีตของ read คือ read (ออกเสียงว่า เรด)',
  },
  {
    id: 'pt-3',
    targetLevel: 'A2',
    prompt: 'I have lived in Bangkok ___ five years.',
    promptTh: 'เลือกคำบุพบทบอกระยะเวลา',
    options: ['since', 'for', 'during', 'from'],
    answer: 'for',
    explanationTh: 'ใช้ for กับช่วงเวลา (five years) และใช้ since กับจุดเริ่มต้นของเวลา',
  },
  {
    id: 'pt-4',
    targetLevel: 'A2',
    prompt: 'This coffee is ___ hot to drink right now.',
    promptTh: 'เลือกคำที่สื่อความหมายว่า "ร้อนเกินไปจนดื่มไม่ได้"',
    options: ['very', 'enough', 'too', 'so'],
    answer: 'too',
    explanationTh: 'โครงสร้าง too + adjective + to V. แปลว่า "...เกินกว่าที่จะ..."',
  },
  {
    id: 'pt-5',
    targetLevel: 'B1',
    prompt: 'If I had more free time, I ___ learn another language.',
    promptTh: 'ประโยคเงื่อนไขแบบสมมติในปัจจุบัน (Second Conditional)',
    options: ['will', 'would', 'can', 'am'],
    answer: 'would',
    explanationTh: 'Second Conditional: If + Past Simple, Subject + would + V.inf',
  },
  {
    id: 'pt-6',
    targetLevel: 'B1',
    prompt: 'The report ___ by the team before the meeting started.',
    promptTh: 'เลือกโครงสร้าง Passive Voice ในอดีตที่เกิดก่อนอีกเหตุการณ์',
    options: ['was finishing', 'had been finished', 'has finished', 'finished'],
    answer: 'had been finished',
    explanationTh: 'Past Perfect Passive (had been + V3) ใช้กับเหตุการณ์ที่ถูกทำเสร็จสมบูรณ์ก่อนอีกเหตุการณ์ในอดีต',
  },
  {
    id: 'pt-7',
    targetLevel: 'B2',
    prompt: 'Despite ___ exhausted, she continued working until midnight.',
    promptTh: 'เลือกโครงสร้างที่ตามหลัง Despite ได้ถูกต้อง',
    options: ['she was', 'of being', 'being', 'to be'],
    answer: 'being',
    explanationTh: 'Despite ตามด้วยคำนามหรือ Gerund (V-ing) เท่านั้น ไม่ใช้ despite of หรือตามด้วยประโยคตรงๆ',
  },
  {
    id: 'pt-8',
    targetLevel: 'B2',
    prompt: 'Not only ___ the deadline, but he also improved the overall quality.',
    promptTh: 'เลือกโครงสร้าง Inversion หลัง Not only',
    options: ['he met', 'did he meet', 'he did meet', 'met he'],
    answer: 'did he meet',
    explanationTh: 'เมื่อวาง Not only ไว้ต้นประโยค ต้องกลับกริยาช่วยมาหน้าประธาน (Inversion): Not only + did + S + V.inf',
  },
  {
    id: 'pt-9',
    targetLevel: 'C1',
    prompt: 'The author’s argument is compelling, ___ it relies heavily on anecdotal evidence.',
    promptTh: 'เลือกคำเชื่อมที่แสดงความขัดแย้งเชิงวิชาการได้อย่างสละสลวย',
    options: ['albeit', 'whereas', 'notwithstanding', 'inasmuch as'],
    answer: 'albeit',
    explanationTh: 'albeit (แม้ว่า) สามารถเชื่อมวลีหรืออนุประโยคสั้นๆ เพื่อแสดงข้อจำกัดของคำกล่าวก่อนหน้าได้',
  },
  {
    id: 'pt-10',
    targetLevel: 'C1',
    prompt: 'Had the committee ___ the warning signs earlier, the crisis might have been averted.',
    promptTh: 'เลือกโครงสร้าง Third Conditional แบบละ If',
    options: ['heeded', 'been heeding', 'to heed', 'heeding'],
    answer: 'heeded',
    explanationTh: 'Inversion of Third Conditional: Had + Subject + V3 (Past Participle)',
  },
  {
    id: 'pt-11',
    targetLevel: 'C2',
    prompt: 'His seemingly effortless prose belies the ___ revision each sentence underwent.',
    promptTh: 'เลือกคำศัพท์ระดับสูงที่เหมาะกับบริบทการเขียนที่ผ่านการขัดเกลาอย่างละเอียด',
    options: ['assiduous', 'perfunctory', 'ephemeral', 'cacophonous'],
    answer: 'assiduous',
    explanationTh: 'assiduous หมายถึง อุตสาหะ พิถีพิถัน และใส่ใจในรายละเอียดอย่างยิ่ง (perfunctory = ทำพอเป็นพิธี)',
  },
  {
    id: 'pt-12',
    targetLevel: 'C2',
    prompt: 'The treatise offers a nuanced critique, ___ the binary assumptions of earlier scholars.',
    promptTh: 'เลือกกริยาขยาย (Participle) ที่สื่อถึงการหลีกเลี่ยงหรือก้าวข้ามกรอบคิดเดิม',
    options: ['eschewing', 'espousing', 'reifying', 'conflating'],
    answer: 'eschewing',
    explanationTh: 'eschew หมายถึง หลีกเลี่ยงหรือปฏิเสธไม่ใช้ (กรอบคิดแบบแบ่งขั้ว) โดยตั้งใจ',
  },
];

export function calculateEstimatedLevel(correctIds: string[]): CEFRLevel {
  const levels: CEFRLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  const scoreByLevel: Record<CEFRLevel, number> = {
    A1: 0,
    A2: 0,
    B1: 0,
    B2: 0,
    C1: 0,
    C2: 0,
  };

  for (const q of PLACEMENT_QUESTIONS) {
    if (correctIds.includes(q.id)) {
      scoreByLevel[q.targetLevel] += 1;
    }
  }

  let estimated: CEFRLevel = 'A1';
  for (const lvl of levels) {
    if (scoreByLevel[lvl] >= 1) {
      estimated = lvl;
    } else {
      break;
    }
  }
  return estimated;
}
