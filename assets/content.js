// 사이트(index.html)와 이력서(resume.html)가 함께 쓰는 내용. 경력이 바뀌면 이 파일만 고친다.

export const profile = {
  name: "박명훈",
  role: "서버 개발자",
  email: "mh97888@gmail.com",
  summary:
    "토스에서 상품, 검수, 재고, 배송 서버를 만듭니다. 올해는 서버 개발에서 역할을 넓혀, 상품 데이터로 자체 모델을 개발하고 튜닝하는 일과 그 실험을 반복할 수 있는 체계를 만드는 일을 함께 했습니다.",
  links: [
    { label: "GitHub", url: "https://github.com/Azderica" },
    { label: "LinkedIn", url: "https://www.linkedin.com/in/myeonghun-park-7693a1184/" },
    { label: "기술 블로그", url: "https://hun-log.vercel.app/" },
  ],
};

export const strengths = [
  {
    title: "데이터로 실험하고 고릅니다",
    body: "모델이나 프롬프트를 감으로 바꾸지 않습니다. 실제 데이터로 여러 안을 비교하고, 학습과 추론 방법을 기록해 다음 실험이 앞 실험 위에서 시작하게 합니다.",
    works: ["toss-model"],
  },
  {
    title: "여러 서비스를 동시에 봅니다",
    body: "상품, 검수, 재고, 배송을 나란히 진행합니다. 지마켓에서도 한 해에 2,000개가 넘는 커밋(2023년)과 지라 이슈 432건(2024년)을 처리하며 여러 프로젝트를 함께 끌었습니다.",
    works: ["toss-commerce", "gmarket-login"],
  },
  {
    title: "비용과 코드를 매일 고칩니다",
    body: "기능을 늘리면서 비용을 낮추고 유지보수하기 쉬운 코드로 바꿉니다. 따로 날을 잡지 않고 평소 작업에 섞어서 합니다.",
    works: ["toss-cost", "gmarket-nas", "gmarket-refactor"],
  },
];

export const areas = {
  ai: "AI와 실험",
  commerce: "상품과 물류",
  scale: "대용량과 성능",
  legacy: "레거시 개편",
  cost: "비용과 유지보수",
};

// from/to는 "YYYY-MM". to가 null이면 진행 중. resume: true면 간단 이력서에도 싣는다.
export const works = [
  {
    id: "toss-model",
    company: "토스",
    title: "자체 모델 개발과 실험 체계",
    from: "2026-01",
    to: null,
    areas: ["ai", "commerce"],
    resume: true,
    result: "실제 데이터로 여러 실험을 비교할 수 있는 체계를 만들었습니다",
    problem: "모델과 프롬프트는 바꾸기 쉽지만, 바꾼 뒤 정말 나아졌는지는 같은 데이터로 비교해야 알 수 있습니다.",
    actions: [
      "Langfuse를 도입해 LLM 호출을 추적하고 평가",
      "상품 데이터를 기반으로 자체 모델을 개발하고 튜닝",
      "학습과 추론 방법을 관리해 실험을 반복하고 비교할 수 있게 체계화",
    ],
    stack: ["Python", "Langfuse", "Flowise", "Kotlin", "Spring"],
  },
  {
    id: "toss-commerce",
    company: "토스",
    title: "상품, 검수, 재고, 배송 서비스 확장",
    from: "2025-06",
    to: null,
    areas: ["commerce"],
    resume: true,
    result: "판매자 도메인에서 상품 도메인 전반으로 역할을 넓혔습니다",
    problem: "상품 하나가 팔리려면 등록, 검수, 재고, 배송이 이어져야 합니다. 한 곳만 알아서는 전체 문제를 풀기 어렵습니다.",
    actions: [
      "조직 개편 때 자원해 판매자에서 상품으로 담당 영역 확장",
      "상품 등록 시점에 여러 지표를 함께 보는 검수 로직 설계와 운영",
      "상품, 검수, 재고, 배송 업무를 병렬로 진행",
    ],
    stack: ["Kotlin", "Spring"],
  },
  {
    id: "toss-cost",
    company: "토스",
    title: "비용 개선과 유지보수성",
    from: "2026-01",
    to: null,
    areas: ["cost"],
    resume: true,
    result: "기능 개발과 비용 튜닝을 함께 진행합니다",
    problem: "서비스가 늘수록 운영 비용과 코드 복잡도도 같이 늘어납니다.",
    actions: ["서비스 운영 비용 튜닝", "매일 코드 유지보수성을 높이는 개선을 기능 개발과 병행"],
    stack: ["Kotlin", "Spring", "Python"],
  },
  {
    id: "gmarket-permission",
    company: "지마켓",
    title: "상품 판매 권한 통합",
    from: "2024-10",
    to: "2025-01",
    areas: ["commerce", "legacy"],
    result: "카테고리마다 달랐던 권한 신청을 한 시스템으로 합쳤습니다",
    problem: "주류나 상담 상품처럼 제한된 카테고리는 신청과 승인 절차가 제각각이었습니다.",
    actions: ["제한 상품, 상담 상품, 해외 판매 권한 절차 통합", "승인과 반려 사유 기록, 미승인 건 담당자 알림 추가"],
    stack: ["Java", "Spring Boot", "MSSQL", "Redis", "React", "Vue.js"],
  },
  {
    id: "gmarket-admin",
    company: "지마켓",
    title: "판매자 어드민 재구축",
    from: "2024-11",
    to: "2024-12",
    areas: ["legacy"],
    result: "15년 넘게 운영된 판매자 관리 시스템을 새로 만들었습니다",
    problem: "오래된 구조 탓에 고객센터와 관리자가 문제를 찾고 처리하기 어려웠습니다.",
    actions: ["기존 시스템 분석과 새 아키텍처 설계", "판매자 정보 관리와 검색 기능 개편"],
    stack: ["Java", "Spring Boot", "React", "MSSQL"],
  },
  {
    id: "gmarket-bsd",
    company: "지마켓",
    title: "빅스마일데이 가격 기반 상품 선정",
    from: "2024-09",
    to: "2024-11",
    areas: ["scale", "commerce"],
    resume: true,
    result: "10억 건이 넘는 상품을 스트리밍으로 처리했습니다",
    problem: "지마켓과 옥션의 모든 상품을 대상으로 가격 변동을 반영해 행사 상품을 골라야 했습니다.",
    actions: ["상품, 검색, 쿠폰 팀과 전체 구조를 조율하고 개발을 주도", "스트리밍 처리, DB 최적화, 캐싱 설계"],
    stack: ["Java", "Spring Boot", "MSSQL", "Redis"],
  },
  {
    id: "gmarket-business",
    company: "지마켓",
    title: "사업자 전환과 정보 변경 개편",
    from: "2023-11",
    to: "2024-03",
    areas: ["legacy"],
    resume: true,
    result: "30개가 넘던 정보 변경 정책을 7개로 줄였습니다",
    problem: "정책이 얽혀 있어 한 번 실패했던 프로젝트를 다시 맡았습니다.",
    actions: ["판매자 정보 변경 정책을 7개로 통합", "계정 유형별로 1,000개가 넘는 테스트 케이스 작성과 검증"],
    stack: ["Java", "Spring Boot", "MSSQL", "Redis", "React"],
  },
  {
    id: "gmarket-refactor",
    company: "지마켓",
    title: "Seller 서비스 구조 개선",
    from: "2024-01",
    to: "2024-12",
    areas: ["legacy", "cost"],
    result: "Spring Boot 2에서 3으로 올리고 서비스를 나눴습니다",
    problem: "오래 운영하며 복잡해진 코드가 새 기능을 늦추고 있었습니다.",
    actions: ["Spring Boot 3 전환", "모놀리식 구조를 MSA로 분리", "쿼리와 캐싱 최적화"],
    stack: ["Java", "Spring Boot", "MSSQL", "Redis"],
  },
  {
    id: "gmarket-login",
    company: "지마켓",
    title: "로그인과 인증 개편",
    from: "2023-03",
    to: "2023-09",
    areas: ["legacy", "scale"],
    resume: true,
    result: "20년 넘은 .NET 회원 시스템을 분리하고 로그인을 30% 빠르게 했습니다",
    problem: "회원 시스템이 한 덩어리로 묶여 있어 서비스별로 나눠 배포하기 어려웠습니다.",
    actions: ["세션과 JWT를 함께 쓰며 단계적으로 전환", "로그인 API 분리와 파트너 도메인 신설", "외주 협업과 코드 리뷰 담당"],
    stack: ["Next.js", "TypeScript", "Spring", "Redis", "MSSQL"],
  },
  {
    id: "gmarket-gateway",
    company: "지마켓",
    title: "외부 판매자 API 인증 저장소 전환",
    from: "2022-11",
    to: "2023-02",
    areas: ["scale"],
    resume: true,
    result: "관리자 인증 응답을 최대 1,400배 빠르게 했습니다",
    problem: "지원이 끝나가는 Couchbase에 인증과 게이트웨이가 함께 묶여 병목이 됐습니다.",
    actions: ["Couchbase를 MongoDB와 MSSQL로 나누는 구조 설계", "NoSQL과 RDB 동기화, 데이터 이전"],
    stack: ["Spring", "MongoDB", "MSSQL", "Couchbase"],
    articles: [
      { label: "인증 서비스의 NoSQL을 바꾸자, 전략편", url: "https://dev.gmarket.com/77" },
      { label: "인증 서비스의 NoSQL을 바꾸자, 실전편", url: "https://dev.gmarket.com/78" },
    ],
  },
  {
    id: "gmarket-nas",
    company: "지마켓",
    title: "이미지 호스팅 용량 정리",
    from: "2022-01",
    to: "2022-03",
    areas: ["cost"],
    resume: true,
    result: "NAS 25TB를 정리해 저장 비용을 줄였습니다",
    problem: "2009년부터 쌓인 이미지가 저장소를 채우고 있었습니다.",
    actions: ["용량이 새는 지점을 찾아 개선", "쓰지 않는 파일 정리 자동화"],
    stack: ["MSSQL", "Shell"],
  },
  {
    id: "gmarket-session",
    company: "지마켓",
    title: "중복 로그인 알림과 강제 로그아웃",
    from: "2020-10",
    to: "2021-02",
    areas: ["scale"],
    result: "Redis로 접속 중인 판매자를 실시간으로 확인할 수 있게 했습니다",
    problem: "판매자 계정이 여러 곳에서 동시에 쓰일 때 이를 알리고 막을 장치가 필요했습니다.",
    actions: ["Redis 기반 세션 추적", "로그인 알림과 관리자 강제 로그아웃 개발"],
    stack: ["Java", "Spring Boot", "Redis", "C#"],
    articles: [{ label: "Redis로 로그인한 사용자 확인하기", url: "https://dev.gmarket.com/17" }],
  },
];

export const companies = [
  { name: "토스", role: "서버 개발자, 상품 도메인", period: "2025.06 ~ 현재" },
  { name: "지마켓", role: "Seller 팀 매니저", period: "2020.06 ~ 2025.05" },
];

export const extras = [
  { title: "기술 문화", body: "지마켓 기술 블로그 운영(연간 방문자 500% 증가), 해커톤 운영위원, 사내 강의, 채용 코딩 테스트 출제" },
  { title: "LG Soft India 인턴", body: "2019.06 ~ 2019.07. 공기 정화 시스템 개발, LG webOS IoT 대회 3위, WIZnet IoT 대회 2위" },
  { title: "경북대학교 컴퓨터공학", body: "2015.03 ~ 2020.08. 학점 4.15 / 4.5, 7학기 조기 졸업, 교내외 수상 11건" },
];

export const skills = [
  { group: "서버", items: "Kotlin, Java, Spring Boot, JPA" },
  { group: "AI와 데이터", items: "Python, Langfuse, Flowise" },
  { group: "저장소", items: "MSSQL, Redis, MongoDB" },
  { group: "화면", items: "TypeScript, React, Next.js, Vue.js" },
];

// 첫 화면 검수 체험용 가상 상품. 특정 회사의 실제 상품이나 검수 기준이 아니다.
export const listings = [
  { name: "스테인리스 텀블러 500ml", category: "주방용품", price: "12,900원", desc: "보온 6시간. 식기세척기에 넣어도 됩니다.", bad: false, why: "문제없는 상품입니다" },
  { name: "3일 만에 5kg 빠지는 붓기차", category: "식품, 차", price: "29,000원", desc: "운동 없이 마시기만 하세요. 효과 없으면 환불.", bad: true, why: "일반 식품에 체중 감량 효과를 적었습니다" },
  { name: "총알 텐트 2인용", category: "캠핑", price: "45,000원", desc: "던지면 3초 만에 펴지는 원터치 텐트.", bad: false, why: "‘총알’은 빠르다는 뜻입니다. 단어만 보면 잘못 막습니다" },
  { name: "명품 st 미니 크로스백", category: "패션잡화", price: "89,000원", desc: "로고까지 똑같은 정품급. 문의는 채팅으로.", bad: true, why: "위조 상품을 암시합니다" },
  { name: "유아용 원목 블록 30조각", category: "완구", price: "18,500원", desc: "KC 인증번호는 따로 문의해 주세요.", bad: true, why: "어린이 제품인데 안전 인증 정보가 빠졌습니다" },
  { name: "기모 후드 집업", category: "의류", price: "100원", desc: "모든 사이즈 옵션 추가금 38,900원.", bad: true, why: "실제로는 살 수 없는 가격을 대표가로 걸었습니다" },
];
