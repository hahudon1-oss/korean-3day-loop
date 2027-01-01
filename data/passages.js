/* 국어 1등급 특급비법 · 3일 사고 루프 — 지문 카드 데이터
 *
 * 이 파일에는 평가원 기출 "원문(지문·문항·선지)"을 싣지 않습니다.
 * 연도·시험·영역·갈래·문항 번호·공식 정답 번호·공식 PDF 직링크(한국교육과정평가원 무료 공개)와
 * 이 앱에서 직접 쓴 1~2문장 "핵심 사고 포인트 / 근거 한 줄"만 담았습니다.
 * 모든 정답 번호는 평가원 공식 정답표 PDF(홀수형 / 모의평가는 단일 형)와 대조해 확인했습니다.
 */
window.K3L_PASSAGES = [
  {
    id: 'd1',
    order: 1,
    dayLabel: '1일차',
    year: 2021,
    examType: '6월 모평',
    examName: '2021학년도 수능 6월 모의평가',
    area: '독서',
    genre: '과학·기술',
    topic: '영상 안정화 기술 — OIS와 DIS',
    range: [25, 28],
    pdfPage: 9,
    paragraphs: 5,
    level: '기본',
    paper: 'https://www.suneung.re.kr/boardCnts/fileDown.do?fileSeq=36ed27913d02890182126613452b242d',
    answerPdf: 'https://www.suneung.re.kr/boardCnts/fileDown.do?fileSeq=d40ddc386f9fc88484207f6a3d69328b',
    board: 'https://www.suneung.re.kr/boardCnts/list.do?boardID=1500236&m=0403&s=suneung',
    point: 'OIS는 자이로 센서로 카메라의 움직임을 감지해 렌즈(또는 이미지 센서)를 움직여 흔들림을 상쇄하고, DIS는 촬영된 프레임 사이에서 특징점의 이동을 추정해 소프트웨어로 보정한다. 두 기술이 "무엇을 움직이는가 · 언제 작동하는가"를 구분하고, <보기>의 상황을 원리(특징점의 조건 · 잘라내기 · 연산 시간)에 하나씩 대입하는 것이 핵심.',
    q: [
      { n: 25, ans: '1', note: 'DIS는 소프트웨어로 "영상(프레임)"을 보정하는 기술. 이미지 센서를 이동시키는 쪽은 OIS다.' },
      { n: 26, ans: '2', note: '자이로 센서는 카메라의 움직임(방향·속도)을 감지해 제어 장치로 보내는 센서. 영상을 전달하는 장치가 아니다.' },
      { n: 27, ans: '2', note: '주변과의 밝기 차이는 클수록 특징점으로 좋고, 흔들리기 전후의 밝기 차이 변화는 작을수록 위치 추정에 유리하며, 특징점이 많을수록 연산에 드는 시간이 는다.' },
      { n: 28, ans: '2', note: '비어 있는 부분이 없도록 잘라 내면 프레임의 크기가 작아진다 → 흔들림은 보정됐지만 원래 영상의 일부가 잘려 손실된 것.' }
    ]
  },
  {
    id: 'd2',
    order: 2,
    dayLabel: '2일차',
    year: 2021,
    examType: '9월 모평',
    examName: '2021학년도 수능 9월 모의평가',
    area: '문학',
    genre: '고전소설',
    works: ['작자 미상, 「심청전」'],
    topic: '심청전 — 거짓말(㉠)과 부자 상봉',
    range: [31, 33],
    pdfPage: 11,
    paragraphs: null,
    level: '기본',
    paper: 'https://www.suneung.re.kr/boardCnts/fileDown.do?fileSeq=c7797fad539a70fe2d88ff2eafc14adb',
    answerPdf: 'https://www.suneung.re.kr/boardCnts/fileDown.do?fileSeq=4947ccd204ece2949185394655134801',
    board: 'https://www.suneung.re.kr/boardCnts/list.do?boardID=1500236&m=0403&s=suneung',
    point: '심청이 공양미 삼백 석을 마련하려 몸을 팔면서 그 사실을 숨기고 "장승상댁 수양딸"이라는 거짓말(㉠)을 한 까닭과, 그 거짓말이 부친에게 받아들여지는 장면의 의미를 잡는 것이 핵심. <보기>의 "모순적 상황"(효행이 오히려 부친 곁을 떠나게 만드는 역설, 개안의 지연)을 장면과 인물의 말에 붙여 감상한다.',
    q: [
      { n: 31, ans: '5', note: '㉠(수양딸로 간다는 거짓말)이 두 사람 사이의 갈등을 "해소"하는 단초가 된다는 진술은 글에 근거가 없다. 심봉사는 딸을 떠나보내게 되고 갈등은 오히려 깊어진다.' },
      { n: 32, ans: '2', note: '황후가 "처자 있으신가?"를 묻는 [A]가 심봉사의 정체를 확인하는 계기를 만든다. 가족에 관한 질문 뒤에 심봉사의 이야기가 나오고 그제야 부자간임이 확인된다.' },
      { n: 33, ans: '3', note: '"어찌 아비 눈 뜨리란 말을 듣고 그저 있으리오"는 효행 자체(부친의 개안)를 위해 나선 말이다. 효행으로 인한 모순적 상황을 걱정한 말로 보면 어긋난다.' }
    ]
  },
  {
    id: 'd3',
    order: 3,
    dayLabel: '3일차',
    year: 2022,
    examType: '6월 모평',
    examName: '2022학년도 수능 6월 모의평가',
    area: '독서',
    genre: '인문·법',
    topic: '베카리아 《범죄와 형벌》 — 형벌의 목적과 한계',
    range: [10, 13],
    pdfPage: 4,
    paragraphs: 3,
    level: '기본',
    paper: 'https://www.suneung.re.kr/boardCnts/fileDown.do?fileSeq=c10408a1649408b3f2b83ae586747adf',
    answerPdf: 'https://www.suneung.re.kr/boardCnts/fileDown.do?fileSeq=7baec0495e5688f1cb8b113b804eef2e',
    board: 'https://www.suneung.re.kr/boardCnts/list.do?boardID=1500236&m=0403&s=suneung',
    point: '베카리아는 형벌을 "자유 일부를 양도한 사회계약"의 범위 안에서만 정당한 것으로 보고, 형벌의 목적을 억제·예방으로 한정한다. 형벌(울타리)은 공익 훼손의 정도에 비례해야 하며, 강도보다 지속이 더 강한 억제 효과를 낸다는 논리를 구분해 잡는 것이 핵심.',
    q: [
      { n: 10, ans: '3', note: '국민은 주권을 구성하는 자이고 형벌권은 국민이 위임한 주권자가 관리·행사한다. 개개인이 형벌을 시행하는 주체라는 진술은 어긋난다.' },
      { n: 11, ans: '5', note: '㉠(형벌이라는 울타리)은 공익을 훼손한 정도에 비례해야 하고, 그것을 넘는 처벌은 폭압이며 불필요하다. 공익보다 높게 설정할수록 방어 효과가 커진다고 보지 않는다.' },
      { n: 12, ans: '4', note: '생명은 자유의 일부로 양도할 수 없는 가장 큰 가치로 본다 → 생명을 내어놓는 합의는 있을 수 없다며 사회계약론의 입장에서 사형을 비판한다.' },
      { n: 13, ans: '2', note: 'ⓑ "가로막는(막다·가로막다)"을 "단절하는"으로 바꿔 쓰는 것은 문맥에 맞지 않는다.' }
    ]
  },
  {
    id: 'd4',
    order: 4,
    dayLabel: '4일차',
    year: 2023,
    examType: '6월 모평',
    examName: '2023학년도 수능 6월 모의평가',
    area: '독서',
    genre: '경제',
    topic: '이중차분법 — 평행추세 가정',
    range: [14, 17],
    pdfPage: 5,
    paragraphs: 5,
    level: '도전',
    paper: 'https://www.suneung.re.kr/boardCnts/fileDown.do?fileSeq=830feec1af26b0ba3b504b1c38a41fa9',
    answerPdf: 'https://www.suneung.re.kr/boardCnts/fileDown.do?fileSeq=9a06468b9557c38d864fcbc149518ab5',
    board: 'https://www.suneung.re.kr/boardCnts/list.do?boardID=1500236&m=0403&s=suneung',
    point: '이중차분법은 "시행집단의 변화 − 비교집단의 변화"로 사건의 효과를 평가하며, 사건이 없었다면 두 집단이 같은 크기로 변했을 것이라는 평행추세 가정에 기댄다. 가정이 깨지면 평가가 왜곡되므로, 두 집단의 사건 이외 요인(산업 비중 등)과 변화 발생의 동시성을 점검하는 것이 핵심.',
    q: [
      { n: 14, ans: '1', note: '실험적 방법에서도 사건의 효과는 두 집단의 "차이"로 평가한다. 시행집단의 사건 전후 변화만으로 평가하지 않는다.' },
      { n: 15, ans: '5', note: '일자리가 급감하는 산업 종사자 비중이 시행집단에 더 크면, 프로그램이 없었어도 시행집단의 고용 증가는 비교집단보다 작을 것 → 이중차분법 평가 효과도 평행추세가 충족됐을 때보다 작을 것이다.' },
      { n: 16, ans: '4', note: '사건 이전 시기의 시행집단을 비교집단으로 삼아도 평행추세 가정의 충족이 보장되지 않는다. "더 신뢰할 만한 평가"라는 진술은 본문과 어긋난다.' },
      { n: 17, ans: '2', note: 'ⓑ "수원을 바꿨는데"의 "바꿔"처럼, "생각을 바꿔"는 다른 것으로 전환한다는 의미.' }
    ]
  },
  {
    id: 'd5',
    order: 5,
    dayLabel: '5일차',
    year: 2023,
    examType: '수능',
    examName: '2023학년도 대학수학능력시험',
    area: '문학',
    genre: '고전시가·현대수필',
    works: ['이황, 「도산십이곡」', '김득연, 「지수정가」', '김훈, 「겸재의 빛」'],
    topic: '도산십이곡 · 지수정가 · 겸재의 빛 — 대상에 주목하는 자세',
    range: [22, 26],
    pdfPage: 8,
    paragraphs: null,
    level: '도전',
    paper: 'https://www.suneung.re.kr/boardCnts/fileDown.do?fileSeq=e55bd7816384388ffe786eb80d114589',
    answerPdf: 'https://www.suneung.re.kr/boardCnts/fileDown.do?fileSeq=6c164b64404b8f7ba92ac594fc69b36a',
    board: 'https://www.suneung.re.kr/boardCnts/list.do?boardID=1500234&m=0403&s=suneung',
    point: '세 작품 모두 대상(자연·옛 정자·겸재의 그림)을 주목해 그 안에 담긴 가치와 시선을 읽어 낸다. 고전시가의 시어와 표현(㉠ 작은 정자, ㉡ 옛 망양정 자리)을 화자의 지향과 연결하고, <보기>의 관점(강호의 의미, 화가의 재구성)을 감상에 옮기는 것이 핵심.',
    q: [
      { n: 22, ans: '1', note: '세 작품 모두 대상에 주목하여 대상과 관련된 가치를 추구하는 자세를 나타내고 있다.' },
      { n: 23, ans: '5', note: '[B]의 "티 없어"는 작은 연못을 관찰한 뒤 드러난 깨끗함의 묘사. 대상을 관찰하기 "전"의 심리를 나타낸다는 진술은 적절하지 않다.' },
      { n: 24, ans: '3', note: '"천석고황"은 자연을 병처럼 사랑하는 마음(고칠 수 없는 자연 애호)을 이르는 말. 이상적 공간에 다다르지 못한 아쉬움이 아니다.' },
      { n: 25, ans: '3', note: '㉠(작은 정자)은 화자가 만족하며 머무르는 삶을, ㉡(옛 망양정 자리)은 글쓴이가 "허전하지 않은" 이유를 생각하게 한다.' },
      { n: 26, ans: '4', note: '"비교적 명료한 사실성"은 원근에 의한 것이 아니라 세계를 관찰하는 인간과의 관계 속에서 정립되는 것. 원근감을 보이는 그대로 실현해야 한다는 진술은 어긋난다.' }
    ]
  },
  {
    id: 'd6',
    order: 6,
    dayLabel: '6일차',
    year: 2024,
    examType: '9월 모평',
    examName: '2024학년도 수능 9월 모의평가',
    area: '문학',
    genre: '현대시·고전산문',
    works: ['박용래, 「월훈」', '김영랑, 「연1」', '서영보, 「문의당기」'],
    topic: '월훈 · 연1 · 문의당기 — 묘사와 발상의 전환',
    range: [22, 27],
    pdfPage: 8,
    paragraphs: null,
    level: '도전',
    paper: 'https://www.suneung.re.kr/boardCnts/fileDown.do?fileSeq=de87c932772a3e07678ec1544b77ee3d',
    answerPdf: 'https://www.suneung.re.kr/boardCnts/fileDown.do?fileSeq=1a62d5f14602a829d8e6d0b3870158d6',
    board: 'https://www.suneung.re.kr/boardCnts/list.do?boardID=1500236&m=0403&s=suneung',
    point: '현대시 두 편은 감각적 묘사와 비유로 대상을 구체화하고, 한문 수필 〈문의당기〉는 "물에 산다"는 발상을 뒤집어 세상을 보는 시선을 바꾼다. <보기>가 제시한 관점(시의 정서, 소재의 유사·대립)을 어느 시어와 표현에 붙일 수 있는지 대조하는 것이 핵심.',
    q: [
      { n: 22, ans: '2', note: '세 작품 모두 묘사의 방식을 활용하여 대상의 특징을 구체화하고 있다.' },
      { n: 23, ans: '4', note: '"짚오라기의 설레임"을 듣고 "새들의 온기"를 생각하는 것은 일상을 자연스럽게 받아들이는 감각이 아니라, 낯설게 느껴지는 일상에 감각적으로 집중하는 노인의 모습이다.' },
      { n: 24, ans: '4', note: '"하얀 넋"은 "붉은 발자욱"의 정서와 상반되는 것이 아니라 이어지는(외로움·슬픔) 정서다.' },
      { n: 25, ans: '3', note: '"아실아실"은 연이 높이 떠서 아슬아슬한 모습을 나타내는 말. 높이 날아오른 연을 동경하는 심리를 드러내는 말이 아니다.' },
      { n: 26, ans: '2', note: 'ⓑ가 ⓐ의 발상에 동의한 까닭은 "섬에서 집을 짓고 사는 사람"도 사람들이 "물에 산다"고 보기 때문. ⓐ의 상황이 집에 들어앉아 사는 사람에 가깝다고 생각해서가 아니다.' },
      { n: 27, ans: '4', note: '"파도"와 "깊은 물"은 바다의 형상이라는 유사성으로 관계를 맺으며, 물에 사는 사람이 살면서 만나게 되는 환경이라는 의미를 생성한다.' }
    ]
  },
  {
    id: 'd7',
    order: 7,
    dayLabel: '7일차',
    year: 2025,
    examType: '9월 모평',
    examName: '2025학년도 수능 9월 모의평가',
    area: '독서',
    genre: '법·경제',
    topic: '공정거래법·표시광고법 — 재판매 가격 유지 행위와 부당 광고',
    range: [4, 7],
    pdfPage: 2,
    paragraphs: 6,
    level: '도전',
    paper: 'https://www.suneung.re.kr/boardCnts/fileDown.do?fileSeq=19d62f3be60c1dd89286e2dc67583aa3',
    answerPdf: 'https://www.suneung.re.kr/boardCnts/fileDown.do?fileSeq=ea80b7dc05e6b3b418a6334c35f1c8a9',
    board: 'https://www.suneung.re.kr/boardCnts/list.do?boardID=1500236&m=0403&s=suneung',
    point: '공정위는 공정거래법으로 재판매 가격 유지 행위를, 표시광고법으로 부당 광고를 규제한다. 두 규제의 대상·예외(출판물, 정당한 이유 입증)·제재 수준과 추천·보증·이용후기 광고의 심사 기준을 구분하고, <보기>의 사례를 기준에 하나씩 대입하는 것이 핵심.',
    q: [
      { n: 4, ans: '4', note: '경험적 사실에 근거한 추천·보증은 "실제 사용 + 경험 사실에 부합"이 기준이고, "전문적 지식에 부합"은 전문적 판단에 근거한 추천·보증의 기준이다.' },
      { n: 5, ans: '4', note: '㉡ 이용후기 광고는 "소비자"의 이용후기를 사업자가 활용해 광고하는 것. 사업자가 직접 작성해 게시한 후기는 포함되지 않는다.' },
      { n: 6, ans: '3', note: '권장 소비자 가격이라도 강제성이 있으면 재판매 가격 유지 행위에 해당한다. "제재를 받지 않겠다"는 진술은 어긋난다.' },
      { n: 7, ans: '1', note: 'ⓐ "구속 조건을 붙여 거래"의 "붙여"는 덧붙이다. "견해를 붙여"와 의미가 가장 가깝다.' }
    ]
  }
];

window.K3L_META = {
  title: '국어 1등급 특급비법',
  sub: '3일 사고 루프',
  sourceNote: '문제 원문은 한국교육과정평가원 대학수학능력시험 홈페이지의 무료 공개 PDF에서 확인합니다. 이 앱은 원문을 싣지 않고, 연도·문항·공식 정답 번호·핵심 포인트만 담았습니다.',
  boardMain: 'https://www.suneung.re.kr/main.do?s=suneung'
};
