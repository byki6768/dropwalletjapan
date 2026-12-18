# [디자인 바이블 및 디자인 상세서] DropWallet Japan
> **Design Formula:** Headspace (화사한 도쿄 데이타임 무드) × Revolut (메탈릭 리미티드 카드 지갑) × Sneaker Drop App (긴장감 있는 카운트다운 & 현장 헌팅)  
> **Default Language & Cycle:** **日本語 (`ja`, Default) → English (`en`) → 한국어 (`ko`) → 日本語 (`ja`)**  
> **Viewport Architecture:** `mobile_portrait` (Default) / `mobile_landscape` / `desktop` 3개 독립 레이아웃

---

## 1. 브랜드 바이브 & 디자인 철학

* **트렌디 & 촉각적 무드:** 도쿄 시부야·하라주쿠의 팝업스토어와 한정판 드롭을 탐색하는 설렘을 담아, 어둡고 피로한 스트리트 앱 대신 **햇살 가득한 밝은 크림 캔버스(`#FAF7F2`) 위에 선명한 메탈릭 컬러 카드가 돋보이는 디자인**을 채택합니다.
* **입장 규칙의 즉각적 인지:** 한국인 여행객·거주자가 일본 현장에서 가장 헷갈리는 **입장 방식(`事前抽選`·`整理券`·`先着順`·`自由入場`)**과 **실시간 재고(`LIVE`·`LOW STOCK`·`SOLD OUT`)**를 0.5초 만에 파악할 수 있는 컬러 코딩 배지 시스템을 구축합니다.
* **Zero-Cost 하이브리드 지도 미학:** 기본 지도는 깔끔한 OpenStreetMap 타일 위에 브랜드 컬러 반경 10km 원형 오버레이와 커스텀 마커를 얹고, 실제 길찾기는 Google Maps 앱으로 매끄럽게 넘깁니다.

---

## 2. 컬러 시스템 (Color Palette)

### 2.1 캔버스, 서피스 & 드롭 상태 시맨틱 컬러
| 역할 | HEX 코드 | Tailwind / CSS 용도 |
| :--- | :--- | :--- |
| **Main Canvas** | `#FAF7F2` | 앱 전체 기본 배경 (따뜻한 크림 화이트) |
| **Sunlit Glow** | `#FFF3E0` | 상단 방사형 햇살 악센트 |
| **Lavender Mist** | `#F3F0FF` | 하단부 파스텔 깊이감 |
| **Pure Surface** | `#FFFFFF` | 드롭 상세 카드, 모달 (`shadow: 0 10px 28px rgba(30,41,59,0.07)`) |
| **Primary Ink** | `#1E293B` | 메인 타이틀 및 본문 |
| **Muted Ink** | `#64748B` | 브랜드명, 주소, 거리 정보 |
| **LIVE (진행 중)** | `#059669` / `#D1FAE5` | 펄스(Pulse) 도트 애니메이션과 함께 활성 상태 표시 |
| **RAFFLE / TICKET (추첨·정리권)** | `#D97706` / `#FEF3C7` | 사전 추첨(`事前抽選`) 및 현장 정리권(`整理券`) 주의 배지 |
| **SOLD OUT (품절/마감)** | `#64748B` / `#E2E8F0` | 카드 채도 하향(`grayscale-[40%]`) + 사선 스탬프 오버레이 |

### 2.2 7개 Revolut 스타일 드롭 지갑 카드 그라데이션
| 번호 | 카테고리 (`Ja` / `En` / `Ko`) | 그라데이션 (`From → To`) | 카드 디테일 |
| :---: | :--- | :--- | :--- |
| `01` | ラッキードロップ / Lucky Drop Gacha / 오늘의 럭키 드롭 | `#FF7A2F` → `#FF5E6C` | 홀로그램 광택(Sheen) + Floating 아이들 모션 |
| `02` | 東京ポップアップ / Tokyo Pop-ups / 도쿄 팝업스토어 | `#2EC4B6` → `#1FA2A6` | 시부야·하라주쿠 핀 아이콘 + EMV 칩 |
| `03` | キャラ・コラボ / Character Collabs / 캐릭터·애니 콜라보 | `#FF5E8E` → `#FF8A65` | 스파클 글래스 배지 |
| `04` | スニーカー・限定 / Sneakers & Street / 스니커즈·스트리트웨어 | `#8B6DF6` → `#6366F1` | 리미티드 넘버링(`NO.04`) 각인 |
| `05` | コンビニ・限定グルメ / Konbini & F&B / 편의점·F&B 한정 신상 | `#FFB703` → `#FB8500` | 시즌 한정 리본 배지 |
| `06` | ビューティー・雑貨 / Beauty & Lifestyle / 뷰티·잡화 리미티드 | `#3B9EFF` → `#2563EB` | 클린 글래스모피즘 레이어 |
| `07` | 無料展示・体験 / Free Exhibitions / 무료 전시·체험 스팟 | `#C68B59` → `#8D5B4C` | `FREE` 엠보싱 스탬프 |

---

## 3. 타이포그래피 & 다국어 토글 규칙 (`Ja → En → Ko → Ja`)

### 3.1 폰트 스택
* **Japanese (Default):** `Noto Sans JP` (일본 브랜드명·매장명·주소 원문 가독성 최적화)
* **English & Countdown:** `Plus Jakarta Sans` (오픈 카운트다운, 가격 `¥`, 거리 `km`에 `tabular-nums` 적용)
* **Korean:** `Pretendard` (입장 규칙 해설 및 요약 카드)

### 3.2 언어 토글 HUD 스펙 (필수 순환 규칙)
* **순환 순서:** **`日 (ja, Default)` → `EN (en)` → `한 (ko)` → `日 (ja)`**
* **배치 위치:** 모든 화면 상단 우측 고정 HUD 및 플로팅 메뉴 내부. 클릭 시 Zustand 상태로 0ms 즉시 전환되며, 일본어 원문 매장명·주소는 길찾기 편의를 위해 보조 텍스트로 병기할 수 있습니다.

---

## 4. 3개 화면 완전 분리 레이아웃 상세 스펙

| 레이아웃 모드 | 기준 뷰포트 | S01 로비 카드 지갑 | S05 스와이프 & S06 하이브리드 맵 |
| :--- | :--- | :--- | :--- |
| **`mobile_portrait`** (Default) | `390 × 780` | 7장 수직 겹침 스택(`marginTop: -52px`), `Reorder.Group` 재정렬 | 한 손 스와이프 덱 → 풀블리드 Pexels 헤더 + 접이식 OSM 10km 지도 + 티켓 찢기 |
| **`mobile_landscape`** | `760 × 450` | 좌측 40% 선택 카드 프리뷰 / 우측 60% 드롭 지갑 리스트 | 좌측 45% 스와이프 덱 / 우측 55% 실시간 OSM 지도 및 입장 규칙 패널 |
| **`desktop`** | `1160 × 760` | 좌측 고정 사이드바 + 우측 **3열 그리드 (`@dnd-kit/sortable`)** | 좌측 드롭 상세·티켓 / 우측 대형 OSM 반경 10km 지도 & AI 동선(후보 1~5) 탭 |

---

## 5. 화면별 컴포넌트 및 시그니처 모션 상세 (S01 ~ S06 + 부가)

### S01. 로비 (Revolut Metallic Wallet & Floating Menu)
* **카드 인터랙션:** 포인터 이동에 따른 메탈릭 광택(Light Sheen), 탭 시 `Scale Down(0.97)`, `[Reset Order]` 스프링 복귀.
* **플로팅 메뉴 (Edge-Snapping):** 자유 드래그 후 좌/우 가장자리 자석 스냅(6px 임계값). 메뉴 항목: `[언어 순환(日→EN→한)]`, `[레이아웃 전환]`, `[Collector Passport]`, `[System Status]`, `[Animation Lab]`.
* **Feature 1 — 럭키 드롭 가챠 (Lucky Drop Gacha):** 고속 회전 후 `delay = 45 + progress^3 * 260` 감속 → `Spring(stiffness: 420, damping: 22)` 당첨 카드 팝업 + 화이트 버스트.

### S02. 게스트 로그인 & 3D 헌터 성향 플립 카드
* 닉네임 미입력 시 수평 `Shake` 경고.
* 4장의 3D Flip 카드(`오프라인/온라인`, `오픈런/사전예약`, `가성비/프리미엄`, `도쿄23구/교외포함`)를 CSS `rotateY(180deg)`로 뒤집어 취향 저장.

### S03. 지름신 에너지 리퀴드 다이얼 & 일정·지역 선택
* **Feature 2 — Hype Energy Liquid Dial:** `10% ~ 100%` 조절 시 원형 게이지 내부 SVG 액체 파도가 출렁이며 상승, 캐릭터 표정(`motion.path`)과 배경 톤이 실시간 모핑.
* **일정 칩 6종:** `AI 추천`(Breathing Halo), `오늘 당장`, `이번 주말`, `여행 기간(캘린더)`, `오픈 예정(D-7)`, `마감 임박`.

### S04. Warm Shimmer AI 큐레이션 로딩
* 따뜻한 크림 톤 Skeleton 카드 + `Warm Shimmer` 스윕 + 회전하는 쇼핑백/스파클 아이콘.

### S05. 한 손 드롭 스와이프 매칭
* **Feature 3 — Tinder Swipe Physics:** `useMotionValue(x)` 기반 `-14deg ~ +14deg` 회전. 우측 드래그 시 네온 민트 **`COP / WANT`**, 좌측 드래그 시 회색 **`PASS`** 스탬프 보간.
* 우측 스와이프 시 상단 **Saved Pocket** 카운터 바운스(찜한 오프라인 팝업은 S06에서 바로 AI 동선 후보 1~5로 연결).

### S06. 패럴랙스 보고서, 하이브리드 맵, 품절 제보 & 티켓 찢기
* **상단 헤더:** Pexels API 또는 공식 드롭 이미지(`avgColor` 블러업) + 스크롤 Parallax.
* **하이브리드 맵 & AI 동선(후보 1~5):** 무료 OpenStreetMap 위에 반경 10km 원형 영역과 마커 표시 + `[Google 지도로 루트 열기]` 버튼(무료 URL 스킴) + `후보(1)~후보(5)` 탭 전환.
* **크라우드소싱 품절 제보 버튼:** `[품절/정리권 마감 제보 (+20 XP)]` 클릭 시 즉시 `+20 XP` 플로팅 텍스트 상승(3건 누적 시 자동 `SOLD OUT` 스탬프 전환).
* **Feature 4 — Tear-to-Start Ticket:** 방문·구매 성공 후 가위 핸들을 `92%` 이상 밀어 찢으면 **`MISSION CLEARED` 고무 도장(`Rubber Stamp Slam`)** + Confetti + `+150 XP` Count Up + **Collector Passport** 저장.

### 부가 화면: Collector Passport · 이스터에그 리워드 박스 · System Status · Animation Lab
* **Feature 5 — Easter Egg Reward Box:** 4종 숨겨진 업적 달성 시 스프링 선물 상자 언박싱 팝업 발동.
* **System Status:** 1~3시간 주기 고빈도 봇의 수집 건수, HTTP 304 절약률, 실시간 품절 감지 현황 대시보드.
* **Animation Lab:** 모든 시그니처 모션과 인터랙션을 개별 테스트할 수 있는 쇼케이스 화면.