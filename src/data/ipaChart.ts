export type IPACategory =
  | 'Short Vowel'
  | 'Long Vowel'
  | 'Diphthong'
  | 'Consonant';

export interface IPAWordExample {
  word: string;
  ipa: string;
  meaningTh: string;
}

export interface IPASound {
  symbol: string;
  category: IPACategory;
  thaiApprox: string;
  mouthTipTh: string;
  thaiChallenge?: boolean;
  examples: IPAWordExample[];
}

export interface MinimalPair {
  id: string;
  focus: string;
  contrastLabel: string;
  tipTh: string;
  wordA: { word: string; ipa: string; meaningTh: string };
  wordB: { word: string; ipa: string; meaningTh: string };
}

export const IPA_SOUNDS: IPASound[] = [
  // 7 Short Vowels
  {
    symbol: '/ɪ/',
    category: 'Short Vowel',
    thaiApprox: 'อิ (สั้นและผ่อนคลายกว่า อี)',
    mouthTipTh: 'ปากเปิดเล็กน้อย ลิ้นไม่เกร็ง เสียงสั้นห้วน ไม่ลากยาวเป็น "อี"',
    thaiChallenge: true,
    examples: [
      { word: 'ship', ipa: '/ʃɪp/', meaningTh: 'เรือ' },
      { word: 'live', ipa: '/lɪv/', meaningTh: 'อาศัยอยู่' },
      { word: 'think', ipa: '/θɪŋk/', meaningTh: 'คิด' },
    ],
  },
  {
    symbol: '/e/',
    category: 'Short Vowel',
    thaiApprox: 'เอะ (สั้น)',
    mouthTipTh: 'อ้าปากกว้างกว่า /ɪ/ เล็กน้อย ลิ้นอยู่ระดับกลางหน้า',
    examples: [
      { word: 'bed', ipa: '/bed/', meaningTh: 'เตียง' },
      { word: 'sense', ipa: '/sens/', meaningTh: 'ความรู้สึก' },
      { word: 'memory', ipa: '/ˈmem.ər.i/', meaningTh: 'ความจำ' },
    ],
  },
  {
    symbol: '/æ/',
    category: 'Short Vowel',
    thaiApprox: 'แอะ (สั้น เปิดปากกว้าง)',
    mouthTipTh: 'อ้าปากกว้างและลดกรามลง ลิ้นแบนต่ำ คนไทยมักออกเสียงแคบเกินไป',
    thaiChallenge: true,
    examples: [
      { word: 'sad', ipa: '/sæd/', meaningTh: 'เศร้า' },
      { word: 'habit', ipa: '/ˈhæb.ɪt/', meaningTh: 'นิสัย' },
      { word: 'adapt', ipa: '/əˈdæpt/', meaningTh: 'ปรับตัว' },
    ],
  },
  {
    symbol: '/ʌ/',
    category: 'Short Vowel',
    thaiApprox: 'อะ (สั้น กลางปาก)',
    mouthTipTh: 'ผ่อนคลายริมฝีปากและลิ้น พูดสั้นๆ ตรงกลางช่องปาก',
    examples: [
      { word: 'cut', ipa: '/kʌt/', meaningTh: 'ตัด' },
      { word: 'subtle', ipa: '/ˈsʌt.əl/', meaningTh: 'ละเอียดอ่อน' },
      { word: 'study', ipa: '/ˈstʌd.i/', meaningTh: 'ศึกษา' },
    ],
  },
  {
    symbol: '/ɒ/',
    category: 'Short Vowel',
    thaiApprox: 'เอาะ (สั้น ปากกลมเล็กน้อย)',
    mouthTipTh: 'อ้าปากกว้าง ลิ้นอยู่ด้านหลัง ริมฝีปากห่อเล็กน้อย',
    examples: [
      { word: 'stop', ipa: '/stɒp/', meaningTh: 'หยุด' },
      { word: 'logic', ipa: '/ˈlɒdʒ.ɪk/', meaningTh: 'ตรรกะ' },
      { word: 'knowledge', ipa: '/ˈnɒl.ɪdʒ/', meaningTh: 'ความรู้' },
    ],
  },
  {
    symbol: '/ʊ/',
    category: 'Short Vowel',
    thaiApprox: 'อุ (สั้น ผ่อนปาก)',
    mouthTipTh: 'ห่อปากเล็กน้อยแบบผ่อนคลาย ไม่ยื่นปากเกร็งเหมือน "อู"',
    thaiChallenge: true,
    examples: [
      { word: 'book', ipa: '/bʊk/', meaningTh: 'หนังสือ' },
      { word: 'good', ipa: '/ɡʊd/', meaningTh: 'ดี' },
      { word: 'look', ipa: '/lʊk/', meaningTh: 'มอง' },
    ],
  },
  {
    symbol: '/ə/',
    category: 'Short Vowel',
    thaiApprox: 'เออะ เบาๆ (Schwa — เสียงที่พบบ่อยที่สุดในภาษาอังกฤษ)',
    mouthTipTh: 'พยางค์ที่ไม่เน้น (Unstressed) ให้ปล่อยเสียงสั้นและเบาที่สุดในลำคอ',
    thaiChallenge: true,
    examples: [
      { word: 'about', ipa: '/əˈbaʊt/', meaningTh: 'เกี่ยวกับ' },
      { word: 'freedom', ipa: '/ˈfriː.dəm/', meaningTh: 'เสรีภาพ' },
      { word: 'reason', ipa: '/ˈriː.zən/', meaningTh: 'เหตุผล' },
    ],
  },

  // 5 Long Vowels
  {
    symbol: '/iː/',
    category: 'Long Vowel',
    thaiApprox: 'อี (ยาว ชัด)',
    mouthTipTh: 'ยิ้มมุมปากเล็กน้อย ยกลิ้นหน้าขึ้นสูงและลากเสียงยาว',
    examples: [
      { word: 'see', ipa: '/siː/', meaningTh: 'เห็น' },
      { word: 'free', ipa: '/friː/', meaningTh: 'อิสระ' },
      { word: 'peace', ipa: '/piːs/', meaningTh: 'ความสงบ' },
    ],
  },
  {
    symbol: '/ɑː/',
    category: 'Long Vowel',
    thaiApprox: 'อา (ยาว ลึก)',
    mouthTipTh: 'อ้าปากกว้าง ลดโคนลิ้นลงต่ำ เสียงก้องจากลำคอ',
    examples: [
      { word: 'calm', ipa: '/kɑːm/', meaningTh: 'สงบ' },
      { word: 'hard', ipa: '/hɑːd/', meaningTh: 'ยาก / แข็ง' },
      { word: 'argue', ipa: '/ˈɑːɡ.juː/', meaningTh: 'โต้แย้ง' },
    ],
  },
  {
    symbol: '/ɔː/',
    category: 'Long Vowel',
    thaiApprox: 'ออ (ยาว)',
    mouthTipTh: 'ห่อริมฝีปากเป็นวงรี ดึงลิ้นไปด้านหลังและลากเสียงยาว',
    examples: [
      { word: 'thought', ipa: '/θɔːt/', meaningTh: 'ความคิด' },
      { word: 'author', ipa: '/ˈɔː.θər/', meaningTh: 'ผู้ประพันธ์' },
      { word: 'law', ipa: '/lɔː/', meaningTh: 'กฎหมาย' },
    ],
  },
  {
    symbol: '/uː/',
    category: 'Long Vowel',
    thaiApprox: 'อู (ยาว ปากจู๋)',
    mouthTipTh: 'ห่อริมฝีปากกลมเล็ก ยกลิ้นหลังขึ้นสูงและลากเสียงยาว',
    examples: [
      { word: 'true', ipa: '/truː/', meaningTh: 'จริง' },
      { word: 'choose', ipa: '/tʃuːz/', meaningTh: 'เลือก' },
      { word: 'crucial', ipa: '/ˈkruː.ʃəl/', meaningTh: 'สำคัญยิ่ง' },
    ],
  },
  {
    symbol: '/ɜː/',
    category: 'Long Vowel',
    thaiApprox: 'เออ (ยาว ม้วนลิ้นเล็กน้อยในสำเนียง US)',
    mouthTipTh: 'ปากผ่อนคลาย กลางลิ้นยกขึ้น ถ้าเป็นสำเนียงอเมริกันให้ม้วนปลายลิ้นขึ้นเล็กน้อย',
    thaiChallenge: true,
    examples: [
      { word: 'learn', ipa: '/lɜːn/', meaningTh: 'เรียนรู้' },
      { word: 'word', ipa: '/wɜːd/', meaningTh: 'คำ' },
      { word: 'discern', ipa: '/dɪˈsɜːn/', meaningTh: 'แยกแยะ' },
    ],
  },

  // 8 Diphthongs
  {
    symbol: '/eɪ/',
    category: 'Diphthong',
    thaiApprox: 'เอ-อิ (เลื่อนเสียงจาก เอ ไป อิ)',
    mouthTipTh: 'อย่าออกเสียงเป็น "เอ" นิ่งๆ ให้เลื่อนลิ้นปิดขึ้นสู่ /ɪ/ ตอนท้าย',
    thaiChallenge: true,
    examples: [
      { word: 'make', ipa: '/meɪk/', meaningTh: 'ทำ / สร้าง' },
      { word: 'change', ipa: '/tʃeɪndʒ/', meaningTh: 'เปลี่ยน' },
      { word: 'explain', ipa: '/ɪkˈspleɪn/', meaningTh: 'อธิบาย' },
    ],
  },
  {
    symbol: '/aɪ/',
    category: 'Diphthong',
    thaiApprox: 'อา-อิ (ไอ)',
    mouthTipTh: 'เริ่มจากปากเปิด /a/ แล้วเลื่อนลิ้นขึ้นสู่ /ɪ/',
    examples: [
      { word: 'write', ipa: '/raɪt/', meaningTh: 'เขียน' },
      { word: 'mind', ipa: '/maɪnd/', meaningTh: 'จิตใจ' },
      { word: 'time', ipa: '/taɪm/', meaningTh: 'เวลา' },
    ],
  },
  {
    symbol: '/ɔɪ/',
    category: 'Diphthong',
    thaiApprox: 'ออ-อิ (ออย)',
    mouthTipTh: 'เริ่มจากปากห่อ /ɔ/ แล้วคลี่ออกสู่ /ɪ/',
    examples: [
      { word: 'choice', ipa: '/tʃɔɪs/', meaningTh: 'ทางเลือก' },
      { word: 'avoid', ipa: '/əˈvɔɪd/', meaningTh: 'หลีกเลี่ยง' },
      { word: 'voice', ipa: '/vɔɪs/', meaningTh: 'เสียง' },
    ],
  },
  {
    symbol: '/aʊ/',
    category: 'Diphthong',
    thaiApprox: 'อา-อุ (เอา)',
    mouthTipTh: 'เริ่มจากปากเปิดกว้าง แล้วห่อปากกลมตอนท้าย',
    examples: [
      { word: 'doubt', ipa: '/daʊt/', meaningTh: 'สงสัย' },
      { word: 'found', ipa: '/faʊnd/', meaningTh: 'ค้นพบ' },
      { word: 'allow', ipa: '/əˈlaʊ/', meaningTh: 'อนุญาต' },
    ],
  },
  {
    symbol: '/əʊ/',
    category: 'Diphthong',
    thaiApprox: 'เออะ-อุ / โอ-อุ',
    mouthTipTh: 'เริ่มจากกลางปากแล้วห่อปากกลมตอนจบ (ต่างจาก "โอ" นิ่งๆ ของไทย)',
    thaiChallenge: true,
    examples: [
      { word: 'know', ipa: '/nəʊ/', meaningTh: 'รู้' },
      { word: 'show', ipa: '/ʃəʊ/', meaningTh: 'แสดง' },
      { word: 'compose', ipa: '/kəmˈpəʊz/', meaningTh: 'เรียบเรียง' },
    ],
  },
  {
    symbol: '/ɪə/',
    category: 'Diphthong',
    thaiApprox: 'อิ-เออะ (เอีย)',
    mouthTipTh: 'เลื่อนเสียงจาก /ɪ/ ลงสู่เสียงเบา /ə/',
    examples: [
      { word: 'clear', ipa: '/klɪər/', meaningTh: 'ชัดเจน' },
      { word: 'idea', ipa: '/aɪˈdɪə/', meaningTh: 'ความคิด' },
      { word: 'experience', ipa: '/ɪkˈspɪə.ri.əns/', meaningTh: 'ประสบการณ์' },
    ],
  },
  {
    symbol: '/eə/',
    category: 'Diphthong',
    thaiApprox: 'เอะ-เออะ (แอ)',
    mouthTipTh: 'เริ่มจาก /e/ แล้วผ่อนลงสู่ /ə/',
    examples: [
      { word: 'care', ipa: '/keər/', meaningTh: 'ใส่ใจ' },
      { word: 'aware', ipa: '/əˈweər/', meaningTh: 'ตระหนัก' },
      { word: 'compare', ipa: '/kəmˈpeər/', meaningTh: 'เปรียบเทียบ' },
    ],
  },
  {
    symbol: '/ʊə/',
    category: 'Diphthong',
    thaiApprox: 'อุ-เออะ (อัว)',
    mouthTipTh: 'เริ่มจากปากห่อ /ʊ/ แล้วผ่อนลงสู่ /ə/',
    examples: [
      { word: 'pure', ipa: '/pjʊər/', meaningTh: 'บริสุทธิ์' },
      { word: 'endure', ipa: '/ɪnˈdʒʊər/', meaningTh: 'อดทน' },
      { word: 'obscure', ipa: '/əbˈskjʊər/', meaningTh: 'คลุมเครือ' },
    ],
  },

  // 24 Consonants
  {
    symbol: '/p/',
    category: 'Consonant',
    thaiApprox: 'พ (พ่นลมแรง — Voiceless)',
    mouthTipTh: 'ปิดริมฝีปากแล้วระเบิดลมออกมาแรงๆ เส้นเสียงไม่สั่น',
    examples: [
      { word: 'peace', ipa: '/piːs/', meaningTh: 'ความสงบ' },
      { word: 'purpose', ipa: '/ˈpɜː.pəs/', meaningTh: 'จุดมุ่งหมาย' },
      { word: 'stop', ipa: '/stɒp/', meaningTh: 'หยุด' },
    ],
  },
  {
    symbol: '/b/',
    category: 'Consonant',
    thaiApprox: 'บ (ก้อง — Voiced)',
    mouthTipTh: 'ปิดริมฝีปากแล้วปล่อยเสียงก้องจากลำคอ (เส้นเสียงสั่น)',
    examples: [
      { word: 'book', ipa: '/bʊk/', meaningTh: 'หนังสือ' },
      { word: 'believe', ipa: '/bɪˈliːv/', meaningTh: 'เชื่อ' },
      { word: 'habit', ipa: '/ˈhæb.ɪt/', meaningTh: 'นิสัย' },
    ],
  },
  {
    symbol: '/t/',
    category: 'Consonant',
    thaiApprox: 'ท (พ่นลม — Voiceless)',
    mouthTipTh: 'แตะปลายลิ้นที่ปุ่มเหงือกบนแล้วพ่นลมออก (โดยเฉพาะท้ายคำต้องออกเสียงให้ชัด)',
    examples: [
      { word: 'time', ipa: '/taɪm/', meaningTh: 'เวลา' },
      { word: 'true', ipa: '/truː/', meaningTh: 'จริง' },
      { word: 'write', ipa: '/raɪt/', meaningTh: 'เขียน' },
    ],
  },
  {
    symbol: '/d/',
    category: 'Consonant',
    thaiApprox: 'ด (ก้อง — Voiced)',
    mouthTipTh: 'แตะปลายลิ้นที่ปุ่มเหงือกบน เส้นเสียงสั่น',
    examples: [
      { word: 'day', ipa: '/deɪ/', meaningTh: 'วัน' },
      { word: 'doubt', ipa: '/daʊt/', meaningTh: 'สงสัย' },
      { word: 'mind', ipa: '/maɪnd/', meaningTh: 'จิตใจ' },
    ],
  },
  {
    symbol: '/k/',
    category: 'Consonant',
    thaiApprox: 'ค (พ่นลม — Voiceless)',
    mouthTipTh: 'โคนลิ้นแตะเพดานอ่อนแล้วพ่นลมออก',
    examples: [
      { word: 'calm', ipa: '/kɑːm/', meaningTh: 'สงบ' },
      { word: 'create', ipa: '/kriˈeɪt/', meaningTh: 'สร้าง' },
      { word: 'think', ipa: '/θɪŋk/', meaningTh: 'คิด' },
    ],
  },
  {
    symbol: '/ɡ/',
    category: 'Consonant',
    thaiApprox: 'ก (ก้องในคอ — Voiced)',
    mouthTipTh: 'โคนลิ้นแตะเพดานอ่อนและสั่นเส้นเสียงในลำคอ',
    examples: [
      { word: 'good', ipa: '/ɡʊd/', meaningTh: 'ดี' },
      { word: 'give', ipa: '/ɡɪv/', meaningTh: 'ให้' },
      { word: 'logic', ipa: '/ˈlɒdʒ.ɪk/', meaningTh: 'ตรรกะ' },
    ],
  },
  {
    symbol: '/f/',
    category: 'Consonant',
    thaiApprox: 'ฟ (ไม่สั่น — Voiceless)',
    mouthTipTh: 'ฟันบนแตะริมฝีปากล่างเบาๆ แล้วเป่าลมผ่าน (ห้ามลืมออกเสียงท้ายคำ)',
    examples: [
      { word: 'feel', ipa: '/fiːl/', meaningTh: 'รู้สึก' },
      { word: 'free', ipa: '/friː/', meaningTh: 'อิสระ' },
      { word: 'life', ipa: '/laɪf/', meaningTh: 'ชีวิต' },
    ],
  },
  {
    symbol: '/v/',
    category: 'Consonant',
    thaiApprox: 'ฟ+ว (ฟันบนแตะปากล่าง + เส้นเสียงสั่น)',
    mouthTipTh: 'วางปากเหมือน /f/ แต่ต้องสั่นเส้นเสียงด้วย อย่าออกเสียงเป็น ว แหวน',
    thaiChallenge: true,
    examples: [
      { word: 'value', ipa: '/ˈvæl.juː/', meaningTh: 'คุณค่า' },
      { word: 'live', ipa: '/lɪv/', meaningTh: 'มีชีวิต' },
      { word: 'reveal', ipa: '/rɪˈviːl/', meaningTh: 'เปิดเผย' },
    ],
  },
  {
    symbol: '/θ/',
    category: 'Consonant',
    thaiApprox: 'ธ/ซ (แลบลิ้นแตะฟันบน + เป่าลม ไม่สั่น)',
    mouthTipTh: 'ยื่นปลายลิ้นออกมาแตะขอบฟันบนเบาๆ แล้วเป่าลมผ่าน อย่าออกเสียงเป็น ท หรือ ซ',
    thaiChallenge: true,
    examples: [
      { word: 'think', ipa: '/θɪŋk/', meaningTh: 'คิด' },
      { word: 'truth', ipa: '/truːθ/', meaningTh: 'ความจริง' },
      { word: 'authentic', ipa: '/ɔːˈθen.tɪk/', meaningTh: 'แท้จริง' },
    ],
  },
  {
    symbol: '/ð/',
    category: 'Consonant',
    thaiApprox: 'ด+ธ (แลบลิ้นแตะฟันบน + เส้นเสียงสั่น)',
    mouthTipTh: 'วางลิ้นเหมือน /θ/ แต่สั่นเส้นเสียงในลำคอด้วย (ใช้กับ the, this, that)',
    thaiChallenge: true,
    examples: [
      { word: 'the', ipa: '/ðə/', meaningTh: '(คำนำหน้านาม)' },
      { word: 'thereby', ipa: '/ˌðeəˈbaɪ/', meaningTh: 'อันเป็นการ' },
      { word: 'other', ipa: '/ˈʌð.ər/', meaningTh: 'อื่น' },
    ],
  },
  {
    symbol: '/s/',
    category: 'Consonant',
    thaiApprox: 'ซ (เสียงเสียดแทรก ไม่สั่น)',
    mouthTipTh: 'ปลายลิ้นใกล้ปุ่มเหงือกบน ปล่อยลมผ่านเป็นเสียง "ซซซ" คมชัด',
    examples: [
      { word: 'sad', ipa: '/sæd/', meaningTh: 'เศร้า' },
      { word: 'sense', ipa: '/sens/', meaningTh: 'ความรู้สึก' },
      { word: 'peace', ipa: '/piːs/', meaningTh: 'ความสงบ' },
    ],
  },
  {
    symbol: '/z/',
    category: 'Consonant',
    thaiApprox: 'ซ+สั่น (เหมือนเสียงผึ้ง — Voiced)',
    mouthTipTh: 'วางลิ้นเหมือน /s/ แต่สั่นเส้นเสียงในลำคอ (สำคัญมากสำหรับคำลงท้าย -s/-es)',
    thaiChallenge: true,
    examples: [
      { word: 'reason', ipa: '/ˈriː.zən/', meaningTh: 'เหตุผล' },
      { word: 'use', ipa: '/juːz/', meaningTh: 'ใช้' },
      { word: 'realize', ipa: '/ˈrɪə.laɪz/', meaningTh: 'ตระหนักรู้' },
    ],
  },
  {
    symbol: '/ʃ/',
    category: 'Consonant',
    thaiApprox: 'ช (ห่อปาก เป่าลมยาว — Voiceless)',
    mouthTipTh: 'ยื่นริมฝีปากเล็กน้อยเหมือนทำเสียง "ชู่ว์" ให้ลมไหลต่อเนื่อง',
    thaiChallenge: true,
    examples: [
      { word: 'show', ipa: '/ʃəʊ/', meaningTh: 'แสดง' },
      { word: 'anxious', ipa: '/ˈæŋk.ʃəs/', meaningTh: 'วิตกกังวล' },
      { word: 'crucial', ipa: '/ˈkruː.ʃəl/', meaningTh: 'สำคัญยิ่ง' },
    ],
  },
  {
    symbol: '/ʒ/',
    category: 'Consonant',
    thaiApprox: 'ช+สั่น (ในคำอย่าง illusion, leisure)',
    mouthTipTh: 'รูปปากเหมือน /ʃ/ แต่สั่นเส้นเสียงในลำคอ',
    thaiChallenge: true,
    examples: [
      { word: 'illusion', ipa: '/ɪˈluː.ʒən/', meaningTh: 'ภาพลวงตา' },
      { word: 'leisure', ipa: '/ˈleʒ.ər/', meaningTh: 'ยามว่าง' },
      { word: 'measure', ipa: '/ˈmeʒ.ər/', meaningTh: 'วัด / มาตรการ' },
    ],
  },
  {
    symbol: '/tʃ/',
    category: 'Consonant',
    thaiApprox: 'ช (ตัดสั้นกระแทก — Voiceless)',
    mouthTipTh: 'แตะลิ้นบนเพดานแล้วปล่อยลมสั้นๆ กระแทก',
    examples: [
      { word: 'choose', ipa: '/tʃuːz/', meaningTh: 'เลือก' },
      { word: 'change', ipa: '/tʃeɪndʒ/', meaningTh: 'เปลี่ยน' },
      { word: 'challenge', ipa: '/ˈtʃæl.ɪndʒ/', meaningTh: 'ท้าทาย' },
    ],
  },
  {
    symbol: '/dʒ/',
    category: 'Consonant',
    thaiApprox: 'จ+ย (ตัดสั้นและก้อง — Voiced)',
    mouthTipTh: 'ตำแหน่งลิ้นเหมือน /tʃ/ แต่สั่นเส้นเสียง (เช่นใน judge, logic)',
    thaiChallenge: true,
    examples: [
      { word: 'judge', ipa: '/dʒʌdʒ/', meaningTh: 'ตัดสิน' },
      { word: 'logic', ipa: '/ˈlɒdʒ.ɪk/', meaningTh: 'ตรรกะ' },
      { word: 'knowledge', ipa: '/ˈnɒl.ɪdʒ/', meaningTh: 'ความรู้' },
    ],
  },
  {
    symbol: '/h/',
    category: 'Consonant',
    thaiApprox: 'ฮ (พ่นลมจากคอเบาๆ)',
    mouthTipTh: 'เปิดลำคอแล้วพ่นลมหายใจออกเบาๆ',
    examples: [
      { word: 'happy', ipa: '/ˈhæp.i/', meaningTh: 'มีความสุข' },
      { word: 'help', ipa: '/help/', meaningTh: 'ช่วย' },
      { word: 'hide', ipa: '/haɪd/', meaningTh: 'ซ่อน' },
    ],
  },
  {
    symbol: '/m/',
    category: 'Consonant',
    thaiApprox: 'ม (นาสิก ปิดปาก)',
    mouthTipTh: 'เม้มริมฝีปากสนิทแล้วส่งเสียงออกทางจมูก',
    examples: [
      { word: 'make', ipa: '/meɪk/', meaningTh: 'ทำ' },
      { word: 'mind', ipa: '/maɪnd/', meaningTh: 'จิตใจ' },
      { word: 'calm', ipa: '/kɑːm/', meaningTh: 'สงบ' },
    ],
  },
  {
    symbol: '/n/',
    category: 'Consonant',
    thaiApprox: 'น (นาสิก ปลายลิ้นแตะเหงือก)',
    mouthTipTh: 'แตะปลายลิ้นที่ปุ่มเหงือกบนแล้วปล่อยเสียงออกทางจมูก',
    examples: [
      { word: 'know', ipa: '/nəʊ/', meaningTh: 'รู้' },
      { word: 'notice', ipa: '/ˈnəʊ.tɪs/', meaningTh: 'สังเกต' },
      { word: 'learn', ipa: '/lɜːn/', meaningTh: 'เรียนรู้' },
    ],
  },
  {
    symbol: '/ŋ/',
    category: 'Consonant',
    thaiApprox: 'ง (นาสิก โคนลิ้นแตะเพดานอ่อน)',
    mouthTipTh: 'ยกโคนลิ้นแตะเพดานอ่อน (ใน -ng ไม่ต้องออกเสียง ก ตามหลัง ยกเว้นคำอย่าง angry)',
    examples: [
      { word: 'think', ipa: '/θɪŋk/', meaningTh: 'คิด' },
      { word: 'strong', ipa: '/strɒŋ/', meaningTh: 'แข็งแรง' },
      { word: 'meaning', ipa: '/ˈmiː.nɪŋ/', meaningTh: 'ความหมาย' },
    ],
  },
  {
    symbol: '/l/',
    category: 'Consonant',
    thaiApprox: 'ล (ปลายลิ้นแตะปุ่มเหงือกบน)',
    mouthTipTh: 'แตะปลายลิ้นที่ปุ่มเหงือกบนให้ชัด (แม้ตอนอยู่ท้ายคำ เช่น small, feel อย่ากลืนหาย)',
    thaiChallenge: true,
    examples: [
      { word: 'live', ipa: '/lɪv/', meaningTh: 'มีชีวิต' },
      { word: 'small', ipa: '/smɔːl/', meaningTh: 'เล็ก' },
      { word: 'control', ipa: '/kənˈtrəʊl/', meaningTh: 'ควบคุม' },
    ],
  },
  {
    symbol: '/r/',
    category: 'Consonant',
    thaiApprox: 'ร (ม้วนลิ้นไม่แตะเพดาน — ห้ามรัวลิ้น)',
    mouthTipTh: 'ห่อปลายลิ้นขึ้นเล็กน้อยโดย **ไม่แตะ** เพดานปาก และห่อริมฝีปากนิดๆ',
    thaiChallenge: true,
    examples: [
      { word: 'read', ipa: '/riːd/', meaningTh: 'อ่าน' },
      { word: 'reason', ipa: '/ˈriː.zən/', meaningTh: 'เหตุผล' },
      { word: 'write', ipa: '/raɪt/', meaningTh: 'เขียน' },
    ],
  },
  {
    symbol: '/w/',
    category: 'Consonant',
    thaiApprox: 'ว (ห่อปากกลมเล็กก่อนปล่อยเสียง)',
    mouthTipTh: 'ทำปากจู๋กลมเหมือนจะพูด "อู" แล้วค่อยคลายออกเป็นเสียงสระ',
    examples: [
      { word: 'want', ipa: '/wɒnt/', meaningTh: 'ต้องการ' },
      { word: 'willpower', ipa: '/ˈwɪl.paʊ.ər/', meaningTh: 'พลังใจ' },
      { word: 'dwell', ipa: '/dwel/', meaningTh: 'พำนัก' },
    ],
  },
  {
    symbol: '/j/',
    category: 'Consonant',
    thaiApprox: 'ย (ยกลิ้นกลางขึ้นใกล้เพดานแข็ง)',
    mouthTipTh: 'เสียงเหมือน ย ยักษ์ ในคำว่า yes, use (/juːz/)',
    examples: [
      { word: 'use', ipa: '/juːz/', meaningTh: 'ใช้' },
      { word: 'year', ipa: '/jɪər/', meaningTh: 'ปี' },
      { word: 'value', ipa: '/ˈvæl.juː/', meaningTh: 'คุณค่า' },
    ],
  },
];

export const MINIMAL_PAIRS: MinimalPair[] = [
  {
    id: 'mp-1',
    focus: 'Short /ɪ/ vs Long /iː/',
    contrastLabel: '/ɪ/ vs /iː/',
    tipTh: 'ship เสียงสั้นผ่อนปาก ส่วน sheep ลากเสียงยาวแล้วยิ้มมุมปาก',
    wordA: { word: 'ship', ipa: '/ʃɪp/', meaningTh: 'เรือ' },
    wordB: { word: 'sheep', ipa: '/ʃiːp/', meaningTh: 'แกะ' },
  },
  {
    id: 'mp-2',
    focus: 'Short /ɪ/ vs Long /iː/',
    contrastLabel: '/ɪ/ vs /iː/',
    tipTh: 'live (กริยา: อาศัยอยู่) เสียงสั้น ส่วน leave (จากไป) เสียงยาวและลงท้าย /v/',
    wordA: { word: 'live', ipa: '/lɪv/', meaningTh: 'อาศัยอยู่' },
    wordB: { word: 'leave', ipa: '/liːv/', meaningTh: 'จากไป' },
  },
  {
    id: 'mp-3',
    focus: 'Open /æ/ vs Mid /e/',
    contrastLabel: '/æ/ vs /e/',
    tipTh: 'bad ต้องอ้าปากกว้างกว่า bed อย่างชัดเจน',
    wordA: { word: 'bad', ipa: '/bæd/', meaningTh: 'แย่' },
    wordB: { word: 'bed', ipa: '/bed/', meaningTh: 'เตียง' },
  },
  {
    id: 'mp-4',
    focus: 'Short /ʊ/ vs Long /uː/',
    contrastLabel: '/ʊ/ vs /uː/',
    tipTh: 'full ปากผ่อนคลายเสียงสั้น ส่วน fool ทำปากจู๋ลากเสียงยาว',
    wordA: { word: 'full', ipa: '/fʊl/', meaningTh: 'เต็ม' },
    wordB: { word: 'fool', ipa: '/fuːl/', meaningTh: 'คนเขลา' },
  },
  {
    id: 'mp-5',
    focus: 'Dental /θ/ vs Alveolar /s/',
    contrastLabel: '/θ/ vs /s/',
    tipTh: 'think ต้องแลบลิ้นแตะฟันบน ส่วน sink ลิ้นอยู่หลังฟันในปาก',
    wordA: { word: 'think', ipa: '/θɪŋk/', meaningTh: 'คิด' },
    wordB: { word: 'sink', ipa: '/sɪŋk/', meaningTh: 'จม' },
  },
  {
    id: 'mp-6',
    focus: 'Labiodental /v/ vs Glide /w/',
    contrastLabel: '/v/ vs /w/',
    tipTh: 'vine ฟันบนแตะปากล่างแล้วสั่น ส่วน wine ห่อปากกลมไม่แตะฟัน',
    wordA: { word: 'vine', ipa: '/vaɪn/', meaningTh: 'เถาองุ่น' },
    wordB: { word: 'wine', ipa: '/waɪn/', meaningTh: 'ไวน์' },
  },
  {
    id: 'mp-7',
    focus: 'Approximant /r/ vs Lateral /l/',
    contrastLabel: '/r/ vs /l/',
    tipTh: 'right ม้วนลิ้นไม่แตะเพดาน ส่วน light ปลายลิ้นแตะปุ่มเหงือกบน',
    wordA: { word: 'right', ipa: '/raɪt/', meaningTh: 'ถูกต้อง' },
    wordB: { word: 'light', ipa: '/laɪt/', meaningTh: 'แสงสว่าง' },
  },
  {
    id: 'mp-8',
    focus: 'Voiceless /s/ vs Voiced /z/',
    contrastLabel: '/s/ vs /z/',
    tipTh: 'ice ท้ายคำเป็นเสียงลม /s/ ส่วน eyes ท้ายคำสั่นเส้นเสียง /z/ และสระยาวกว่านิดหน่อย',
    wordA: { word: 'ice', ipa: '/aɪs/', meaningTh: 'น้ำแข็ง' },
    wordB: { word: 'eyes', ipa: '/aɪz/', meaningTh: 'ดวงตา' },
  },
  {
    id: 'mp-9',
    focus: 'Final /t/ vs Final /d/',
    contrastLabel: '/t/ vs /d/',
    tipTh: 'heart พ่นลมท้ายคำ /t/ ส่วน hard เส้นเสียงก้อง /d/ ท้ายคำ',
    wordA: { word: 'heart', ipa: '/hɑːt/', meaningTh: 'หัวใจ' },
    wordB: { word: 'hard', ipa: '/hɑːd/', meaningTh: 'ยาก / แข็ง' },
  },
  {
    id: 'mp-10',
    focus: 'Palatal /ʃ/ vs Affricate /tʃ/',
    contrastLabel: '/ʃ/ vs /tʃ/',
    tipTh: 'share ลมไหลยาวต่อเนื่อง ส่วน chair ตัดลมกระแทกสั้น',
    wordA: { word: 'share', ipa: '/ʃeər/', meaningTh: 'แบ่งปัน' },
    wordB: { word: 'chair', ipa: '/tʃeər/', meaningTh: 'เก้าอี้' },
  },
];
